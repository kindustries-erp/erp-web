import { Plus } from "lucide-react";
import { V2Button, V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

/** Nút "Thêm dòng" kèm gợi ý phím tắt của bảng nhập dòng. */
export function GarageCaseEntryAddLine({ onAdd }: { onAdd: () => void }) {
  const { t } = useV2Translation();
  return (
    <V2Stack gap="xs" className="min-w-0 flex-row items-center font-normal">
      <V2Button
        size="sm"
        variant="outline"
        className="shrink-0"
        leftIcon={<Plus className="size-3.5" />}
        onClick={onAdd}
      >
        {t("v2.garageCaseEntry.addLine", "Thêm dòng")}
      </V2Button>
      <V2Text
        variant="caption"
        className="min-w-0 truncate text-muted-foreground"
      >
        {t(
          "v2.garageCaseEntry.addLineHint",
          "Gõ mã hoặc tên để tìm hàng; Enter ở dòng cuối để thêm dòng; phím mũi tên để chuyển ô",
        )}
      </V2Text>
    </V2Stack>
  );
}

/** Dòng báo lỗi dưới bảng: liệt kê số thứ tự các dòng sai. */
export function GarageCaseEntryLinesErrors({
  rowNumbers,
  message,
}: {
  rowNumbers: number[];
  message?: string;
}) {
  const { t } = useV2Translation();
  if (rowNumbers.length === 0) return null;
  return (
    <V2Text variant="caption" className="text-destructive">
      {message ??
        t(
          "v2.garageCaseEntry.invalidLine",
          "Cần mã hoặc tên; số không âm; thuế suất tối đa 100%",
        )}{" "}
      ({rowNumbers.join(", ")})
    </V2Text>
  );
}
