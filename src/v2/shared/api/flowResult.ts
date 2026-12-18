import { v2HttpClient } from "./v2HttpClient";

/**
 * Hợp đồng chung của mọi lệnh ghi trong flow V2 (cấn trừ, liên kết, hạch toán, công nợ, nhập hàng).
 * Khớp `core/flows/base/contracts/flow.contract.ts` của erp-api.
 */

/** Tham chiếu chứng từ. `code` là mã hiển thị, null khi server không tra được. */
export interface DocumentRef {
  type: string;
  id: string;
  code: string | null;
}

/** Số dư của một chứng từ sau lệnh: tiền hoặc số lượng. */
export interface FlowBalance {
  ref: DocumentRef;
  total: number;
  /** Đã dùng trước lệnh này. */
  used: number;
  /** Phần lệnh này thêm vào; âm khi trả lại. */
  adding: number;
  /** `total - used - adding`; âm nghĩa là vượt. */
  remaining: number;
}

export type FlowIssueSeverity = "error" | "warning";

/** Một lỗi hoặc cảnh báo của lệnh. Có `error` thì server không ghi gì. */
export interface FlowIssue {
  code: string;
  severity: FlowIssueSeverity;
  message: string;
  ref: DocumentRef | null;
  /** Số dòng trong file hoặc trong lệnh, đếm từ 1. */
  rowNumber: number | null;
}

export interface FlowResult<T> {
  operation: string;
  /** true: đã chạy thử, chưa ghi gì. */
  dryRun: boolean;
  /** true: lệnh này đã ghi từ lần gửi trước, đây là kết quả cũ. */
  replayed: boolean;
  data: T;
  balances: FlowBalance[];
  issues: FlowIssue[];
}

/** Phần chung của body mọi lệnh ghi flow. */
export interface FlowCommandBody {
  dryRun?: boolean;
  note?: string;
}

export interface FlowRequest {
  url: string;
  method?: "POST" | "PATCH" | "DELETE";
  /** Nội dung lệnh, kể cả `dryRun` và `note`. */
  body?: object;
  /** Ghi đè timeout mặc định của client (ms) cho lệnh chạy lâu. */
  timeoutMs?: number;
}

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;
const RETRYABLE_STATUS = new Set([502, 503, 504]);
/** Giữ khóa của lệnh chưa rõ kết quả trong bao lâu; quá hạn thì coi là lệnh mới. */
const KEY_TTL_MS = 10 * 60 * 1000;

interface PendingKey {
  key: string;
  expiresAt: number;
}

/** Khóa của các lệnh đang gửi hoặc chưa rõ server đã ghi hay chưa, theo nội dung lệnh. */
const pendingKeys = new Map<string, PendingKey>();

/** `randomUUID` chỉ có trong secure context; mở web qua http IP nội bộ thì ghép từ thời gian và số ngẫu nhiên. */
const newKey = (): string =>
  globalThis.crypto?.randomUUID?.() ??
  `flow-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;

const keyFor = (fingerprint: string): string => {
  const now = Date.now();
  for (const [id, pending] of pendingKeys) {
    if (pending.expiresAt <= now) pendingKeys.delete(id);
  }
  const key = pendingKeys.get(fingerprint)?.key ?? newKey();
  pendingKeys.set(fingerprint, { key, expiresAt: now + KEY_TTL_MS });
  return key;
};

const statusOf = (error: unknown): number | undefined =>
  (error as { response?: { status?: number } })?.response?.status;

/** Server chắc chắn đã từ chối và rollback (4xx). Mất mạng, hết giờ, 5xx thì chưa biết đã ghi hay chưa. */
const isRejected = (error: unknown): boolean => {
  const status = statusOf(error);
  return status !== undefined && status < 500;
};

/** Hết giờ chờ thì không tự gửi lại: server có thể vẫn đang chạy, để người dùng quyết định. */
const isRetryable = (error: unknown): boolean => {
  const status = statusOf(error);
  if (status !== undefined) return RETRYABLE_STATUS.has(status);
  return (error as { code?: string })?.code === "ERR_NETWORK";
};

const delay = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Gửi một lệnh ghi của flow và trả `FlowResult`.
 * - Tự sinh `Idempotency-Key`. Mất mạng hoặc 502/503/504 thì tự gửi lại với đúng khóa đó.
 * - Nếu vẫn chưa rõ kết quả, người dùng bấm lại đúng lệnh (cùng route, cùng nội dung) sẽ dùng lại khóa
 *   cũ nên server không ghi hai lần. Lệnh thành công hoặc bị từ chối thì lần sau là khóa mới.
 * - Lỗi giữ nguyên dạng của `v2HttpClient`: đọc câu lỗi bằng `extractV2ApiError`, danh sách lỗi bằng
 *   `readFlowIssues`. Chạy thử (`dryRun`) không ném lỗi nghiệp vụ, lỗi nằm trong `issues` của kết quả.
 */
export async function flowRequest<T>({
  url,
  method = "POST",
  body = {},
  timeoutMs,
}: FlowRequest): Promise<FlowResult<T>> {
  const fingerprint = `${method} ${url} ${JSON.stringify(body)}`;
  const key = keyFor(fingerprint);
  const release = () => {
    if (pendingKeys.get(fingerprint)?.key === key) {
      pendingKeys.delete(fingerprint);
    }
  };
  for (let attempt = 1; ; attempt += 1) {
    try {
      const { data } = await v2HttpClient.request<FlowResult<T>>({
        url,
        method,
        data: body,
        headers: { "Idempotency-Key": key },
        ...(timeoutMs ? { timeout: timeoutMs } : {}),
      });
      release();
      return data;
    } catch (error) {
      if (isRejected(error)) release();
      if (!isRetryable(error) || attempt > MAX_RETRIES) throw error;
      await delay(RETRY_DELAY_MS * attempt);
    }
  }
}

/** Danh sách lỗi của lệnh bị từ chối (400 `{ message, issues }`); lỗi dạng khác trả mảng rỗng. */
export const readFlowIssues = (error: unknown): FlowIssue[] => {
  const data = (error as { response?: { data?: { issues?: unknown } } })
    ?.response?.data;
  return Array.isArray(data?.issues) ? (data.issues as FlowIssue[]) : [];
};

/** Kết quả có lỗi chặn ghi không (dùng cho bước xem trước). */
export const hasFlowErrors = (issues: FlowIssue[]): boolean =>
  issues.some((item) => item.severity === "error");
