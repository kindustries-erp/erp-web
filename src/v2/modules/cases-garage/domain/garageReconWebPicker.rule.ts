import { normalizeSearchText } from "@/v2/shared/utils/v2SearchNormalize";
import type {
  GarageReconComputed,
  GarageReconRecord,
} from "./garageReconWeb.type";
import { isReceivable } from "./garageReconWebCalc.rule";

export type GarageReconDocumentKey = "statementCode" | "invoiceCode";

/** Một chứng từ chọn được cho hàng đang điền. */
export interface GarageReconCandidate {
  code: string;
  party: string;
  content: string;
  date: string;
  amount: number;
  left: number;
  sameParty: boolean;
  /** Mã các phiếu đang dùng, trống là chưa phiếu nào. */
  usedBy: string;
  /** Hết tiền: chỉ hiện khi người dùng muốn xem. */
  usedUp: boolean;
}

const MIN_LEFT = 1;
const text = (value: unknown) => String(value ?? "");
const nameMatches = (a: string, b: string) => {
  const [x, y] = [normalizeSearchText(a), normalizeSearchText(b)];
  return !!x && !!y && (x.includes(y) || y.includes(x));
};

/**
 * Chứng từ đúng chiều (thu: tiền vào, hóa đơn đầu ra; chi: tiền ra, hóa đơn đầu vào). Chứng từ hết
 * tiền đánh dấu `usedUp`. Cùng đối tượng đứng trước, rồi tới số tiền gần với phần còn thiếu của hàng, rồi mới nhất.
 */
export function listDocumentCandidates(
  computed: GarageReconComputed,
  record: GarageReconRecord,
  key: GarageReconDocumentKey,
): GarageReconCandidate[] {
  const isIn = isReceivable(record.cells.category);
  const isBank = key === "statementCode";
  const side = isIn ? "inflow" : "outflow";
  const source = isBank ? computed.bank : computed[isIn ? "out" : "in"];
  const selected = text(record.cells[key]);
  const saved = text(record.base[key]);
  const need = Number(
    (isBank && record.cells.cash) || record.cells.amount || 0,
  );
  const seen = new Set<string>();
  return (source ?? [])
    .flatMap(({ cells: c }) => {
      const code = text(c.code);
      const left = Number(c.left ?? 0);
      const usable =
        code === selected ||
        // Mã đang gắn trong hệ thống: để chọn lại khi đổi ý.
        code === saved ||
        // Hóa đơn đã hủy, chuyển nội bộ có số được tính bằng 0.
        (Number(c.counted ?? c.left ?? 0) > MIN_LEFT &&
          (!isBank || Number(c[side] ?? 0) > 0));
      if (!code || !usable || seen.has(code)) return [];
      seen.add(code);
      return [
        {
          code,
          party: text(c.party),
          content: text(c.content),
          date: text(c.date),
          amount: Number(c.counted ?? 0),
          left,
          usedBy: text(c.usedCodes),
          usedUp: left <= MIN_LEFT && code !== selected && code !== saved,
          sameParty: nameMatches(
            `${text(c.party)} ${text(c.content)}`,
            text(record.cells.party),
          ),
        },
      ];
    })
    .sort(
      (a, b) =>
        Number(b.sameParty) - Number(a.sameParty) ||
        Math.abs(a.left - need) - Math.abs(b.left - need) ||
        b.date.localeCompare(a.date),
    );
}
