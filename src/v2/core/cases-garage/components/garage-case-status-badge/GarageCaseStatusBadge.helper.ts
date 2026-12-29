import { V2BadgeVariant } from "@/v2/shared/components/atoms/v2-badge";

/** Tên trạng thái KGara là chữ tự do nên chọn màu theo từ khóa; thứ tự nhóm có ý nghĩa. */
const KEYWORDS: ReadonlyArray<[V2BadgeVariant, readonly string[]]> = [
  [
    V2BadgeVariant.SUCCESS,
    ["kết thúc", "hoàn thành", "hoàn tất", "giao xe", "xong", "đã thanh toán"],
  ],
  [V2BadgeVariant.DESTRUCTIVE, ["hủy", "từ chối", "không duyệt"]],
  [
    V2BadgeVariant.WARNING,
    [
      "đang sửa",
      "đang làm",
      "tiếp nhận",
      "đang xử lý",
      "kiểm tra",
      "sửa chữa",
      "xử lý",
    ],
  ],
];

export function resolveCaseStatusVariant(label: string): V2BadgeVariant {
  const text = label.toLowerCase();
  const found = KEYWORDS.find(([, words]) =>
    words.some((word) => text.includes(word)),
  );
  return found?.[0] ?? V2BadgeVariant.SECONDARY;
}

const STATUS_TEXT_CLASS: Partial<Record<V2BadgeVariant, string>> = {
  [V2BadgeVariant.SUCCESS]: "text-success",
  [V2BadgeVariant.WARNING]: "text-warning",
  [V2BadgeVariant.DESTRUCTIVE]: "text-rose-700 dark:text-rose-400",
  [V2BadgeVariant.SECONDARY]: "text-foreground",
};

/** Màu chữ đồng bộ với badge trạng thái (dùng cho Số chứng từ và Biển số xe). */
export function resolveCaseStatusTextClass(
  statusName?: string | null,
): string | undefined {
  const label = statusName?.trim();
  if (!label) return undefined;
  return (
    STATUS_TEXT_CLASS[resolveCaseStatusVariant(label)] ?? "text-foreground"
  );
}

/** Tên trạng thái phiếu hủy do API trả (`CASE_STATUS_LABELS`): giá trị lọc, không phải nhãn UI. */
export const GARAGE_CASE_CANCELLED_STATUS_NAME = "Phiếu hủy";
