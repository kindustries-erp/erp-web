import {
  CheckResult,
  CheckResultType,
  type ReceptionCheckSection,
} from "../types/vehicleReception.types";

/**
 * Vị trí các khối trên bản in, theo mẫu Excel "Phiếu tiếp nhận và bàn giao xe".
 * Khối mới thêm trong cấu hình (mã khác) in ở phần "khối khác" cuối trang.
 */
export const PRINT_SLOTS = {
  interior: "INTERIOR",
  warningLights: "WARNING_LIGHTS",
  belongings: "BELONGINGS",
  exteriorLeft: "EXTERIOR_LEFT_FRONT",
  exteriorRight: "EXTERIOR_RIGHT_REAR",
  engineBay: "ENGINE_BAY",
  priority: "PRIORITY",
  otherInfo: "OTHER_INFO",
} as const;

export type PrintSlot = keyof typeof PRINT_SLOTS;

export interface PrintSections {
  slots: Partial<Record<PrintSlot, ReceptionCheckSection>>;
  extra: ReceptionCheckSection[];
}

const SLOT_BY_CODE = new Map<string, PrintSlot>(
  (Object.entries(PRINT_SLOTS) as [PrintSlot, string][]).map(([s, c]) => [
    c,
    s,
  ]),
);

/** Tách khối theo vị trí cố định của mẫu in; khối không có vị trí vào `extra`. */
export const splitPrintSections = (
  sections: ReceptionCheckSection[],
): PrintSections => {
  const out: PrintSections = { slots: {}, extra: [] };
  for (const s of sections) {
    const slot = SLOT_BY_CODE.get(s.sectionCode);
    if (slot) out.slots[slot] = s;
    else out.extra.push(s);
  }
  return out;
};

/** Các cột đánh dấu của khối khi in: OK/NG, Có/K, hoặc một ô đánh dấu. */
export const printColumns = (type: CheckResultType): CheckResult[] =>
  type === CheckResultType.OK_NG
    ? [CheckResult.OK, CheckResult.NG]
    : type === CheckResultType.YES_NO
      ? [CheckResult.YES, CheckResult.NO]
      : [CheckResult.CHECKED];

/** Có kết quả nào được ghi ở lần kiểm này chưa (để quyết định in trang giao xe). */
export const hasAnyResult = (sections: ReceptionCheckSection[]) =>
  sections.some((s) => s.items.some((i) => !!i.result));

/** Ngày giờ theo dòng ký của mẫu: ngày, tháng, năm, giờ (rỗng nếu chưa có). */
export const printDateParts = (iso: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    d: pad(d.getDate()),
    m: pad(d.getMonth() + 1),
    y: String(d.getFullYear()),
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
};
