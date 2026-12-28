import {
  switchGarageVoucherPayer,
  type GarageCaseVoucherDraft,
} from "./garageCaseVoucherDraft.helper";
import type { GarageVoucherCaseSplitItem } from "./garageVoucherCaseSplit.rule";

/** Loại khoản nợ chọn được, khớp `VOUCHER_DEBT_PARTY_TYPES` ở erp-api. */
export type GarageVoucherDebtPartyType =
  | "CUSTOMER"
  | "INSURER"
  | "SUPPLIER"
  | "COMMISSION_BROKER"
  | "COMMISSION_ASSESSOR";

/** Một khoản phải thu, phải trả của phiếu dịch vụ (`GET vouchers/case-debt-lines`). */
export interface GarageVoucherDebtLine {
  debtId: string;
  direction: "RECEIVABLE" | "PAYABLE";
  partyType: GarageVoucherDebtPartyType;
  /** '' là vật tư kho, khách, bảo hiểm; NCC là mã đối tác. */
  partyKey: string;
  partyCode: string | null;
  partyName: string | null;
  originalAmount: number;
  settledAmount: number;
  /** Còn nợ trước khi có phiếu đang sửa. */
  balance: number;
  /** Phần phiếu đang sửa đã trừ. */
  voucherAmount: number;
}

/** Khoản người dùng đã chọn. */
export interface GarageVoucherDebtPick {
  partyType: GarageVoucherDebtPartyType;
  partyKey: string;
  amount: number | null;
}

/** Vì sao một khoản không chọn được. */
export enum GarageVoucherDebtLock {
  /** Chỉ hoa hồng: khoản khác hết nợ vẫn thu, chi dư được. */
  SETTLED = "settled",
  /** Khoản hoa hồng khi phiếu đang chọn khoản khác. */
  COMMISSION_ALONE = "commissionAlone",
  /** Khoản khác khi phiếu đang chi hoa hồng. */
  COMMISSION_ACTIVE = "commissionActive",
}

const BROKER_CONTENT = "6.1. HH môi giới";
const ASSESSOR_CONTENT = "6.2. HH giám định viên";
const COMMISSION_CONTENT: Partial<Record<GarageVoucherDebtPartyType, string>> =
  {
    COMMISSION_BROKER: BROKER_CONTENT,
    COMMISSION_ASSESSOR: ASSESSOR_CONTENT,
  };
/** Nội dung chi không trừ công nợ, khớp `isDebtOffsetPayment` ở erp-api (gồm tên cũ còn trong dữ liệu). */
const NON_DEBT_CONTENTS = [
  "4. HHBH",
  "5. HH Bán hàng",
  "5. HHNV",
  "6. HH Xưởng",
  "6. HH Thưởng",
  "6.3. HH chung",
  "8. Vật tư tiêu hao",
  "10. Vật tư tiêu hao",
  "12. Chi ngoài phiếu dịch vụ",
];

const toDong = (value: number | null | undefined): number =>
  Number.isFinite(value) ? Math.round(value as number) : 0;

type DebtKeyed = Pick<GarageVoucherDebtPick, "partyType" | "partyKey">;
export const debtPickKey = (x: DebtKeyed) => `${x.partyType}|${x.partyKey}`;
const isCommission = (x: DebtKeyed) => !!COMMISSION_CONTENT[x.partyType];

export const sumDebtPicks = (picks: GarageVoucherDebtPick[] = []): number =>
  picks.reduce((sum, p) => sum + toDong(p.amount), 0);

type VoucherKind = Pick<
  GarageCaseVoucherDraft,
  "voucherType" | "paymentContent"
>;

/** Nội dung chi không trừ công nợ (hoa hồng 6.1, 6.2 có khoản nợ riêng nên không tính ở đây). */
export const isNonDebtContent = ({
  voucherType,
  paymentContent,
}: VoucherKind) =>
  voucherType === "PAYMENT" &&
  NON_DEBT_CONTENTS.some((c) => paymentContent.trim().startsWith(c));

/**
 * Các khoản hiện trong bảng. Rỗng nghĩa là phiếu dịch vụ này chỉ nhập một số tiền: chưa có công nợ,
 * nội dung không trừ nợ, hoặc nội dung chi không khớp loại khoản nào.
 */
export function selectableDebtLines(
  kind: VoucherKind,
  lines: GarageVoucherDebtLine[],
): GarageVoucherDebtLine[] {
  if (isNonDebtContent(kind)) return [];
  const direction = kind.voucherType === "RECEIPT" ? "RECEIVABLE" : "PAYABLE";
  const own = lines.filter((l) => l.direction === direction);
  const content = kind.paymentContent.trim();
  if (direction === "RECEIVABLE" || !content) return own;
  const fits = (l: GarageVoucherDebtLine) =>
    (COMMISSION_CONTENT[l.partyType] ?? null) ===
    (content === BROKER_CONTENT || content === ASSESSOR_CONTENT
      ? content
      : null);
  return own.some(fits) ? own : [];
}

/** Vì sao khoản bị khóa; `null` là chọn được. `picks` là mọi khoản đã chọn trong phiếu thu chi. */
export function debtLineLock(
  line: GarageVoucherDebtLine,
  picks: GarageVoucherDebtPick[],
  picked: boolean,
): GarageVoucherDebtLock | null {
  if (picked) return null;
  if (isCommission(line) && toDong(line.balance) <= 0)
    return GarageVoucherDebtLock.SETTLED;
  const clash = picks.find(
    (p) =>
      p.partyType !== line.partyType && (isCommission(p) || isCommission(line)),
  );
  if (!clash) return null;
  return isCommission(clash)
    ? GarageVoucherDebtLock.COMMISSION_ACTIVE
    : GarageVoucherDebtLock.COMMISSION_ALONE;
}

/** Cách hệ thống tự chia một số tiền cho các khoản: bên trả trước, mỗi khoản tối đa số còn nợ. */
export function planDebtPicks(
  draft: GarageCaseVoucherDraft,
  lines: GarageVoucherDebtLine[],
  amount: number | null,
): GarageVoucherDebtPick[] {
  const rows = selectableDebtLines(draft, lines);
  const content = draft.paymentContent.trim();
  const primary = draft.payerType === "BH" ? "INSURER" : "CUSTOMER";
  const pool = rows
    .filter((l) =>
      draft.voucherType === "RECEIPT"
        ? true
        : content === BROKER_CONTENT || content === ASSESSOR_CONTENT
          ? COMMISSION_CONTENT[l.partyType] === content
          : l.partyType === "SUPPLIER",
    )
    .sort(
      (a, b) =>
        Number(b.partyType === primary) - Number(a.partyType === primary),
    );
  let rest = toDong(amount);
  const picks: GarageVoucherDebtPick[] = [];
  for (const line of pool) {
    const take = Math.min(rest, Math.max(0, toDong(line.balance)));
    if (take <= 0) continue;
    picks.push({
      partyType: line.partyType,
      partyKey: line.partyKey,
      amount: take,
    });
    rest -= take;
  }
  return picks;
}

/** Khoản hiện là đang chọn: người dùng đã chọn, hoặc cách phiếu cũ đang chia. */
export function shownDebtPicks(
  item: GarageVoucherCaseSplitItem,
  draft: GarageCaseVoucherDraft,
  lines: GarageVoucherDebtLine[],
): GarageVoucherDebtPick[] {
  if (item.picks) return item.picks;
  const current = lines
    .filter((l) => l.voucherAmount > 0)
    .map((l) => ({
      partyType: l.partyType,
      partyKey: l.partyKey,
      amount: l.voucherAmount,
    }));
  return current.length && sumDebtPicks(current) === toDong(item.amount)
    ? current
    : planDebtPicks(draft, lines, item.amount);
}

/** Phần nhập quá số còn nợ của khoản (0 là không quá). */
export const debtPickExcess = (
  pick: GarageVoucherDebtPick,
  lines: GarageVoucherDebtLine[],
): number => {
  const line = lines.find((l) => debtPickKey(l) === debtPickKey(pick));
  if (!line) return 0;
  return Math.max(0, toDong(pick.amount) - Math.max(0, toDong(line.balance)));
};

/** Quá số còn nợ mà không được phép: chỉ hoa hồng, khoản khác thành Thu dư, Chi dư. */
export const isDebtPickBlocked = (
  pick: GarageVoucherDebtPick,
  lines: GarageVoucherDebtLine[],
): boolean => isCommission(pick) && debtPickExcess(pick, lines) > 0;

/**
 * Nháp sau khi đổi các khoản đã chọn: chỉ khách hoặc chỉ bảo hiểm thì đặt bên trả và nội dung theo khoản
 * đó, chọn cả hai thì giữ bên trả; hoa hồng thì đặt nội dung 6.1 hoặc 6.2.
 */
export function draftAfterDebtPicks(
  draft: GarageCaseVoucherDraft,
  picks: GarageVoucherDebtPick[],
): GarageCaseVoucherDraft {
  const types = new Set(picks.map((p) => p.partyType));
  if (types.size === 0) return draft;
  if (draft.voucherType === "RECEIPT") {
    if (types.size > 1) return draft;
    const payer = types.has("INSURER") ? "BH" : "KH";
    return payer === draft.payerType
      ? draft
      : switchGarageVoucherPayer(draft, payer);
  }
  const content = COMMISSION_CONTENT[picks[0].partyType];
  if (content) return { ...draft, paymentContent: content };
  // Đang để nội dung hoa hồng mà chọn NCC: để trống cho người dùng chọn lại.
  return Object.values(COMMISSION_CONTENT).includes(draft.paymentContent)
    ? { ...draft, paymentContent: "" }
    : draft;
}

/** Khoản còn hợp với nội dung vừa đổi; khoản không hợp bị bỏ chọn. */
export function keepPicksForContent(
  kind: VoucherKind,
  picks: GarageVoucherDebtPick[],
): GarageVoucherDebtPick[] {
  if (kind.voucherType === "RECEIPT") return picks;
  if (isNonDebtContent(kind)) return [];
  const content = kind.paymentContent.trim();
  const wanted =
    content === BROKER_CONTENT || content === ASSESSOR_CONTENT ? content : null;
  return picks.filter(
    (p) => (COMMISSION_CONTENT[p.partyType] ?? null) === wanted,
  );
}
