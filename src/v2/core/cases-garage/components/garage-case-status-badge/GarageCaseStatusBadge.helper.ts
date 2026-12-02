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
