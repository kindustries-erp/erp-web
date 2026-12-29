/** Khoản nợ của phiếu dịch vụ, đủ để biết việc nào đã có nút ở danh sách khoản. */
export interface GarageOtherVoucherDebt {
  direction: "RECEIVABLE" | "PAYABLE";
  partyType: string;
}

/** Phần còn lập được ở form "Khoản khác" của phiếu dịch vụ. */
export interface GarageOtherVoucherScope {
  canReceive: boolean;
  /** Nội dung chi đã có khoản để trả nên không chọn ở đây. */
  hiddenContents: readonly string[];
}

/** Nội dung trả cho từng loại khoản hoa hồng. */
const COMMISSION_CONTENT: Record<string, string> = {
  COMMISSION_BROKER: "6.1. HH môi giới",
  COMMISSION_ASSESSOR: "6.2. HH giám định viên",
};

/** Nội dung trừ vào khoản phải trả thợ ngoài, nhà cung cấp. */
const SUPPLIER_CONTENTS: readonly string[] = [
  "7. Ứng trước",
  "8. Cấn trừ",
  "9. Phụ tùng / vật tư",
  "11. Chi phí vận hành",
  "13. Khác",
];

/**
 * Tiền của khoản nào đã có khoản đó thì thu, chi ở nút của khoản, để không sót bước sao kê và hóa đơn. Chưa có
 * khoản phải thu (xe chưa hoàn thành) thì vẫn thu tạm ứng ở đây.
 */
export function garageOtherVoucherScope(
  debts: readonly GarageOtherVoucherDebt[],
): GarageOtherVoucherScope {
  const payable = debts.filter((debt) => debt.direction === "PAYABLE");
  const commissions = payable.flatMap(
    ({ partyType }) => COMMISSION_CONTENT[partyType] ?? [],
  );
  return {
    canReceive: !debts.some((debt) => debt.direction === "RECEIVABLE"),
    hiddenContents: [
      ...new Set(commissions),
      ...(payable.length > commissions.length ? SUPPLIER_CONTENTS : []),
    ],
  };
}
