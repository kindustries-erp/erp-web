import * as React from "react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2EmptyState } from "@/v2/shared/components/molecules/v2-empty-state";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  checklistStats,
  pairRows,
} from "../../../domain/rules/receptionChecklist.rule";
import {
  CheckResultType,
  type ChecklistDraft,
  type ReceptionCheckItem,
  type ReceptionCheckSection,
} from "../../../domain/types/vehicleReception.types";
import { ReceptionChecklistSection } from "./ReceptionChecklistSection";

export interface ReceptionChecklistProps {
  sections: ReceptionCheckSection[];
  draft: ChecklistDraft;
  onChange?: (draft: ChecklistDraft) => void;
  editable: boolean;
  /** Ô "Khác…" của khối chỉ có ở lần nhận */
  showSectionNotes?: boolean;
  onAddItemPhoto?: (item: ReceptionCheckItem) => void;
  /** 2: xếp khối thành 2 cột trên màn hình rộng (như mẫu Excel) */
  columns?: 1 | 2;
}

/** Checklist một lần kiểm, nhóm theo khối; tiến độ và số NG ở đầu. */
export const ReceptionChecklist: React.FC<ReceptionChecklistProps> = ({
  sections,
  draft,
  onChange,
  editable,
  showSectionNotes,
  onAddItemPhoto,
  columns = 1,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => `v2.vehicleReceptions.checklist.${key}`;
  const stats = checklistStats(sections, draft);
  const canEdit = editable && !!onChange;

  const renderSection = (section: ReceptionCheckSection, className = "") => (
    <ReceptionChecklistSection
      key={section.sectionCode}
      className={className || undefined}
      section={section}
      draft={draft}
      onChange={onChange}
      canEdit={canEdit}
      showSectionNote={showSectionNotes}
      onAddItemPhoto={onAddItemPhoto}
    />
  );
  /** Khối đánh dấu (đèn cảnh báo) trải ngang; các khối còn lại chia 2 cột cân nhau */
  const wide = sections.filter((s) => s.resultType === CheckResultType.CHECK);
  const narrow = sections.filter((s) => s.resultType !== CheckResultType.CHECK);

  if (!sections.length) return <V2EmptyState title={t(k("empty"))} />;

  return (
    <div className="flex flex-col gap-3" data-testid="reception-checklist">
      <div className="flex items-center gap-2">
        <V2Text as="span" className="text-sm text-muted-foreground">
          {t(k("progress"), { done: stats.done, total: stats.total })}
        </V2Text>
        {stats.problems > 0 && (
          <V2Badge variant="destructive" size="sm">
            {t(k("problems"), { count: stats.problems })}
          </V2Badge>
        )}
        {!editable && (
          <V2Badge variant="outline" size="sm">
            {t(k("readOnly"))}
          </V2Badge>
        )}
      </div>
      {columns === 2 ? (
        <>
          {wide.map((s) => renderSection(s))}
          {pairRows(narrow).map((row) => (
            <div
              key={row[0][0].sectionCode}
              className="grid grid-cols-1 gap-3 lg:grid-cols-2"
            >
              {row.map((cell) => (
                <div key={cell[0].sectionCode} className="flex flex-col gap-3">
                  {cell.map((s, n) =>
                    renderSection(s, n === cell.length - 1 ? "flex-1" : ""),
                  )}
                </div>
              ))}
            </div>
          ))}
        </>
      ) : (
        sections.map((s) => renderSection(s))
      )}
    </div>
  );
};
ReceptionChecklist.displayName = "ReceptionChecklist";
