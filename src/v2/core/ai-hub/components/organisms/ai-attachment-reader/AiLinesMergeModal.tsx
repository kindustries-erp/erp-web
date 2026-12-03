import { V2Button } from "@/v2/shared/components/atoms";
import { V2Modal } from "@/v2/shared/components/molecules";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { AiLinesApplyMode } from "../../../aiHub.type";

export interface AiLinesMergeModalProps {
  open: boolean;
  onChoose: (mode: AiLinesApplyMode) => void;
  onCancel: () => void;
}

/** Hỏi đưa dòng AI vào bảng đang có dòng: thêm vào cuối hay thay toàn bộ. */
export function AiLinesMergeModal({
  open,
  onChoose,
  onCancel,
}: AiLinesMergeModalProps) {
  const { t } = useV2Translation();
  return (
    <V2Modal
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      size="sm"
      className="z-[700]"
      overlayClassName="z-[699]"
      title={t("v2.aiHub.attachment.mergeTitle", "Bảng đã có dòng hàng")}
      description={t(
        "v2.aiHub.attachment.mergeMessage",
        "Thêm các dòng AI đọc được vào cuối bảng, hay thay toàn bộ dòng đang có?",
      )}
      footer={
        <div className="flex w-full flex-wrap justify-end gap-2">
          <V2Button variant="outline" onClick={onCancel}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button variant="outline" onClick={() => onChoose("replace")}>
            {t("v2.aiHub.attachment.replace", "Thay toàn bộ")}
          </V2Button>
          <V2Button variant="primary" onClick={() => onChoose("append")}>
            {t("v2.aiHub.attachment.append", "Thêm vào cuối")}
          </V2Button>
        </div>
      }
    />
  );
}
