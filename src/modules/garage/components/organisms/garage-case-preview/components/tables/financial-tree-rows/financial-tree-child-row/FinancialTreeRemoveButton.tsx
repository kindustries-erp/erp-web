import React from "react";
import { useTranslation } from "react-i18next";
import { Trash2 } from "lucide-react";
import { Button } from "@/shared/components/ui/Button";
import { cn } from "@/shared/utils";

interface FinancialTreeRemoveButtonProps {
  /** Chứng từ bị gỡ, đọc cho trình đọc màn hình. */
  name: string;
  canRemove: boolean;
  disabledReason?: string;
  onRemove: () => void;
}

/** Nút gỡ khoản thu chi hoặc hóa đơn khỏi phiếu dịch vụ. */
export function FinancialTreeRemoveButton({
  name,
  canRemove,
  disabledReason,
  onRemove,
}: FinancialTreeRemoveButtonProps) {
  const { t } = useTranslation(["garage", "common"]);
  const remove = t("common.delete", "Xóa");
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={onRemove}
      disabled={!canRemove}
      aria-label={`${remove} ${name}`}
      className={cn(
        "h-6 w-6 shrink-0 text-muted-foreground transition-opacity",
        canRemove
          ? "hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 opacity-70 group-hover:opacity-100"
          : "opacity-30 cursor-not-allowed hover:bg-transparent text-muted-foreground/50",
      )}
      title={
        canRemove
          ? remove
          : disabledReason ||
            t(
              "cases.financials.disabledNoEditMode",
              "Cần bật Chế độ chỉnh sửa để thao tác.",
            )
      }
    >
      <Trash2 className="w-3.5 h-3.5" />
    </Button>
  );
}
