import * as React from "react";
import { CheckCheck } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Textarea } from "@/v2/shared/components/atoms/v2-textarea";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import {
  fillSectionPositive,
  positiveResult,
} from "../../../domain/rules/receptionChecklist.rule";
import {
  CheckResult,
  CheckResultType,
  type CheckDraftValue,
  type ChecklistDraft,
  type ReceptionCheckItem,
  type ReceptionCheckSection,
} from "../../../domain/types/vehicleReception.types";
import { ReceptionChecklistItem } from "./ReceptionChecklistItem";

export interface ReceptionChecklistSectionProps {
  section: ReceptionCheckSection;
  draft: ChecklistDraft;
  onChange?: (draft: ChecklistDraft) => void;
  canEdit: boolean;
  showSectionNote?: boolean;
  onAddItemPhoto?: (item: ReceptionCheckItem) => void;
  className?: string;
}

const EMPTY: CheckDraftValue = { result: null, note: "" };

/**
 * Một khối kiểm tra. Khối OK/NG, Có/Không có nút điền nhanh "Tất cả OK";
 * khối đánh dấu (đèn cảnh báo) hiện dạng chip bật/tắt cho gọn.
 */
export const ReceptionChecklistSection: React.FC<
  ReceptionChecklistSectionProps
> = ({
  section,
  draft,
  onChange,
  canEdit,
  showSectionNote,
  onAddItemPhoto,
  className,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => `v2.vehicleReceptions.checklist.${key}`;
  const good = positiveResult(section.resultType);
  const setItem = (code: string, value: CheckDraftValue) =>
    onChange?.({ ...draft, items: { ...draft.items, [code]: value } });
  const pending = section.items.some((i) => !draft.items[i.itemCode]?.result);

  return (
    <DrawerSection
      title={section.sectionName}
      className={className}
      titleExtra={
        canEdit && good && pending ? (
          <V2Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 gap-1 px-2 text-xs"
            onClick={() => onChange?.(fillSectionPositive(draft, section))}
          >
            <CheckCheck className="h-3.5 w-3.5" />
            {t(k(`fillAll.${good}`))}
          </V2Button>
        ) : undefined
      }
    >
      {section.resultType === CheckResultType.CHECK ? (
        <div
          className="flex flex-wrap gap-1.5"
          data-testid={`check-chips-${section.sectionCode}`}
        >
          {section.items.map((item) => {
            const value = draft.items[item.itemCode] ?? EMPTY;
            const on = value.result === CheckResult.CHECKED;
            return (
              <V2Button
                key={item.itemCode}
                type="button"
                variant="outline"
                size="sm"
                role="checkbox"
                aria-checked={on}
                disabled={!canEdit}
                className={cn(
                  "min-h-[40px] rounded-full px-3 text-xs sm:min-h-8",
                  on &&
                    "border-warning bg-warning text-warning-foreground hover:bg-warning hover:text-warning-foreground",
                )}
                onClick={() =>
                  setItem(item.itemCode, {
                    ...value,
                    result: on ? null : CheckResult.CHECKED,
                  })
                }
              >
                {item.itemName}
              </V2Button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col">
          {section.items.map((item) => (
            <ReceptionChecklistItem
              key={item.itemCode}
              item={item}
              resultType={section.resultType}
              value={draft.items[item.itemCode] ?? EMPTY}
              editable={canEdit}
              onAddPhoto={onAddItemPhoto}
              onChange={(value) => setItem(item.itemCode, value)}
            />
          ))}
        </div>
      )}
      {showSectionNote &&
        (canEdit || draft.sectionNotes[section.sectionCode]) && (
          <V2Textarea
            aria-label={`${t(k("otherNote"))} ${section.sectionName}`}
            placeholder={t(k("otherNote"))}
            rows={1}
            maxLength={1000}
            disabled={!canEdit}
            className="mt-2"
            value={draft.sectionNotes[section.sectionCode] ?? ""}
            onChange={(e) =>
              onChange?.({
                ...draft,
                sectionNotes: {
                  ...draft.sectionNotes,
                  [section.sectionCode]: e.target.value,
                },
              })
            }
          />
        )}
    </DrawerSection>
  );
};
ReceptionChecklistSection.displayName = "ReceptionChecklistSection";
