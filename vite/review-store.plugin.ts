import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { join, resolve } from "node:path";
import type { Plugin } from "vite";

/**
 * Lưu kết quả người dùng chốt trên trang đối soát (`e2e/.artifacts/doi-soat-*`) vào `ket-qua.json` cạnh
 * trang. Chỉ có ở web dev. Trang do `erp-api/scripts/reconcile-garage-debts.ts` dựng, quy trình ở skill
 * `erp-garage-debt-reconciliation` của erp-api.
 */
const ROUTE = /^\/e2e\/\.artifacts\/(doi-soat-[\w-]+)\/ket-qua\.json$/;
const KEY = /^[a-z]{2,10}:[\w:-]{1,150}$/;
const VERDICTS = ["", "OK", "WRONG", "ASK", "SEEN"];
const MAX_BYTES = 1_000_000;
const MAX_NOTE = 2_000;

export interface ReviewRow {
  /** OK đúng, WRONG sai, ASK hỏi lại, SEEN đã xem (chuyển từ ô tick cũ), "" chưa chốt. */
  verdict: string;
  note: string;
  /** Giờ máy chủ nhận. */
  at: string;
}

type Rows = Record<string, ReviewRow>;

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((done, fail) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      // Vẫn đọc hết phần còn lại để trình duyệt nhận được mã 413
      if (size <= MAX_BYTES) chunks.push(chunk);
    });
    req.on("end", () =>
      size > MAX_BYTES
        ? fail(new HttpError(413, "Dữ liệu quá lớn"))
        : done(Buffer.concat(chunks).toString("utf8")),
    );
    req.on("error", fail);
  });
}

function parsePatch(body: string, at: string): Rows {
  let rows: unknown;
  try {
    rows = (JSON.parse(body) as { rows?: unknown } | null)?.rows;
  } catch {
    throw new HttpError(400, "Dữ liệu không phải JSON");
  }
  if (!rows || typeof rows !== "object" || Array.isArray(rows)) {
    throw new HttpError(400, "Thiếu rows");
  }
  const patch: Rows = {};
  for (const [key, value] of Object.entries(rows)) {
    const { verdict, note } = (value ?? {}) as Partial<ReviewRow>;
    if (
      !KEY.test(key) ||
      typeof verdict !== "string" ||
      !VERDICTS.includes(verdict) ||
      typeof note !== "string" ||
      note.length > MAX_NOTE
    ) {
      throw new HttpError(400, `Dòng không hợp lệ: ${key.slice(0, 80)}`);
    }
    patch[key] = { verdict, note, at };
  }
  return patch;
}

function readRows(file: string): Rows {
  if (!existsSync(file)) return {};
  // File hỏng thì báo lỗi, không coi là trống: coi là trống sẽ ghi đè mất kết quả cũ
  return (JSON.parse(readFileSync(file, "utf8")) as { rows: Rows }).rows;
}

function assertSameOrigin(req: IncomingMessage): void {
  let host = "";
  try {
    host = new URL(req.headers.origin ?? "").host;
  } catch {
    /* thiếu hoặc sai Origin: từ chối ở dưới */
  }
  if (!host || host !== req.headers.host) {
    throw new HttpError(403, "Chỉ nhận từ chính trang đối soát");
  }
  if (!req.headers["content-type"]?.startsWith("application/json")) {
    throw new HttpError(415, "Chỉ nhận JSON");
  }
}

export function createReviewHandler(root: string) {
  return async (
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ): Promise<void> => {
    const name = ROUTE.exec((req.url ?? "").split("?")[0])?.[1];
    if (!name) return next();
    const send = (status: number, data: unknown) => {
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify(data));
    };
    try {
      const dir = resolve(root, name);
      if (!existsSync(join(dir, "index.html"))) {
        throw new HttpError(404, "Không có trang này");
      }
      const file = join(dir, "ket-qua.json");
      if (req.method === "GET") return send(200, { rows: readRows(file) });
      if (req.method !== "POST") throw new HttpError(405, "Không hỗ trợ");
      assertSameOrigin(req);
      const body = await readBody(req);
      const at = new Date().toISOString();
      const patch = parsePatch(body, at);
      // Đọc, ghép, ghi liền một mạch (không await) nên hai lượt lưu không chen vào nhau
      const rows = { ...readRows(file), ...patch };
      writeFileSync(`${file}.tmp`, JSON.stringify({ rows }, null, 2));
      renameSync(`${file}.tmp`, file);
      return send(200, { at });
    } catch (error) {
      if (error instanceof HttpError) {
        return send(error.status, { message: error.message });
      }
      console.error("[review-store]", error);
      return send(500, { message: "Không đọc hoặc ghi được file kết quả" });
    }
  };
}

export function reviewStorePlugin(): Plugin {
  return {
    name: "review-store",
    apply: "serve",
    configureServer(server) {
      const root = resolve(server.config.root, "e2e/.artifacts");
      const handle = createReviewHandler(root);
      server.middlewares.use((req, res, next) => void handle(req, res, next));
    },
  };
}
