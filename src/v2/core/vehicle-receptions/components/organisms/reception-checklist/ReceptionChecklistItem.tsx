import * as React from "react";
import { Camera } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { isProblemResult } from "../../../domain/rules/receptionStatus.rule";
import {
  CheckResult,
  type CheckDraftValue,
  type CheckResultType,
  type ReceptionCheckItem,
} from "../../../domain/types/vehicleReception.types";
import { CheckResultToggle } from "../../molecules/check-result-toggle";

export interface ReceptionChecklistItemProps {
  item: ReceptionCheckItem;
  resultType: CheckResultType;
  value: CheckDraftValue;
  editable: boolean;
  onChange: (value: CheckDraftValue) => void;
  onAddPhoto?: (item: ReceptionCheckItem) => void;
}

/** Một hạng mục: tên, nút kết quả; ô ghi chú hiện khi NG/Không hoặc đã có ghi chú. */
export const ReceptionChecklistItem: React.FC<ReceptionChecklistItemProps> = ({
  item,
  resultType,
  value,
  editable,
  onChange,
  onAddPhoto,
}) => {
  const { t } = useV2Translation();
  const problem = isProblemResult(value.result);
  const showNote =
    !!value.note || (editable && (problem || value.result === CheckResult.NO));
  const needPhoto = problem && item.requirePhotoWhenNg;

  return (
    <div
      data-testid={`check-item-${item.itemCode}`}
      className={cn(
        "flex flex-col gap-2 border-b border-border/60 py-2 last:border-b-0",
        problem && "bg-down-bg",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <V2Text as="span" className="min-w-0 flex-1 text-sm">
          {item.itemName}
        </V2Text>
        <CheckResultToggle
          label={item.itemName}
          resultType={resultType}
          value={value.result}
          disabled={!editable}
          onChange={(result) => onChange({ ...value, result })}
        />
      </div>
      {(showNote || needPhoto) && (
        <div className="flex items-center gap-2">
          {showNote && (
            <V2Input
              aria-label={`${t("v2.vehicleReceptions.checklist.note")} ${item.itemName}`}
              placeholder={t("v2.vehicleReceptions.checklist.note")}
              value={value.note}
              disabled={!editable}
              maxLength={1000}
              onChange={(e) => onChange({ ...value, note: e.target.value })}
              containerClassName="flex-1"
            />
          )}
          {needPhoto && onAddPhoto && (
            <V2Button
              type="button"
              variant={item.photoIds.length ? "outline" : "destructive"}
              size="sm"
              className="min-h-[44px] shrink-0 gap-1 sm:min-h-8"
              onClick={() => onAddPhoto(item)}
            >
              <Camera className="h-4 w-4" />
              {item.photoIds.length
                ? t("v2.vehicleReceptions.checklist.photoCount", {
                    count: item.photoIds.length,
                  })
                : t("v2.vehicleReceptions.checklist.photoRequired")}
            </V2Button>
          )}
        </div>
      )}
    </div>
  );
};
ReceptionChecklistItem.displayName = "ReceptionChecklistItem";
