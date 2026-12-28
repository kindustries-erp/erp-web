import type { FlowResult } from "@/v2/shared/api/flowResult";
import type {
  GarageCashflowCaseOption,
  GarageCashflowCreatePayload,
  GarageCashflowRow,
} from "../../api";

export enum GarageCashflowDrawerMode {
  VIEW = "view",
  EDIT = "edit",
  CREATE = "create",
}

/** Tab con khi xem phiếu; tạo/sửa là một form có thanh mục lục, không có tab. */
export enum GarageCashflowDrawerTab {
  /** Phiếu dịch vụ và phần đã trừ công nợ; mở sẵn khi xem phiếu. */
  ALLOCATIONS = "allocations",
  STATEMENT = "statement",
  ATTACHMENTS = "attachments",
}

/** Phiếu DV chọn sẵn khi mở phiếu mới (số tiền điền sẵn, không đi theo số tiền phiếu sau đó). */
export interface GarageCashflowSplitPreset {
  option: GarageCashflowCaseOption;
  amount: number | null;
}

/** Dòng tiền (sao kê hoặc sổ quỹ) mà phiếu thu được lập từ đó. Số tiền là `preset.amount`. */
export interface GarageCashflowStatementSource {
  code: string | null;
  date: string;
  isCash: boolean;
  /** Tài khoản công ty đã nhận tiền. */
  bankAccountId: string | null;
  senderName: string | null;
  description: string | null;
  /** Nội dung chưa đủ để chắc là tiền của phiếu đang xem: dấu hiệu yếu hoặc ghi biển số khác. */
  caution: "weak" | "otherPlate" | null;
  payerType: "KH" | "BH";
  partnerName: string;
  /** Số từng bên còn nợ trên phiếu dịch vụ đang xem; chia không được quá số của bên trả đang chọn. */
  debt: { caseId: string; KH: number; BH: number };
  /** Ghi phiếu và gắn dòng tiền trong một lệnh, thay lệnh tạo phiếu thường. */
  create: (
    payload: GarageCashflowCreatePayload,
  ) => Promise<FlowResult<GarageCashflowRow>>;
}

/**
 * Điền sẵn khi mở phiếu mới từ màn khác: biển số để gợi ý phiếu DV, `amount` là số tiền điền sẵn.
 * `case` là một phiếu DV chọn sẵn (công nợ); `cases` là nhiều phiếu DV chọn sẵn, mỗi phiếu một dòng
 * cấn trừ kèm số tiền riêng (chọn nhiều ở bảng phiếu dịch vụ). Có `cases` thì bỏ qua `case`.
 * `statement`: lập phiếu thu từ dòng tiền, số tiền, ngày và hình thức theo dòng đó nên không sửa được.
 */
export interface GarageCashflowDrawerPreset {
  licensePlate?: string;
  case?: GarageCashflowCaseOption;
  cases?: GarageCashflowSplitPreset[];
  amount?: number | null;
  statement?: GarageCashflowStatementSource;
}

/**
 * Drawer mở theo chế độ; `recordId` khi xem/sửa phiếu có sẵn, `voucherType` là loại phiếu khi tạo mới,
 * `expected` mở sẵn phiếu dự thu/dự chi, `preset` điền sẵn khi tạo mới.
 */
export interface GarageCashflowDrawerState {
  mode: GarageCashflowDrawerMode;
  recordId?: string;
  initialTab?: GarageCashflowDrawerTab;
  voucherType?: "RECEIPT" | "PAYMENT";
  expected?: boolean;
  preset?: GarageCashflowDrawerPreset;
}

export interface GarageCashflowDrawerProps {
  state: GarageCashflowDrawerState | null;
  onClose: () => void;
  onModeChange: (state: GarageCashflowDrawerState) => void;
  canUpdate: boolean;
}
