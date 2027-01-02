import * as React from "react";
import { HelpCircle } from "lucide-react";
import { SpreadsheetToolbarButton } from "@/v2/core/spreadsheet-core";
import { V2Badge, V2Modal, V2Text } from "@/v2/shared/components";
import type { SheetGridColumn } from "../../../domain/types/sheetGrid.types";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import "../../../reconciliation.locale";

export interface ReconciliationGuideProps {
  /** Sheet điền đang được hướng dẫn. */
  sheetLabel: string;
  /** Cột của sheet; chỉ cột có `hint` mới vào bảng. */
  columns: SheetGridColumn[];
  /** Các mục ghép chứng từ: chữ ở `guide.topics.<tên>.title` và `.body`. */
  topics: readonly string[];
}

/** Nút mở bảng hướng dẫn: cột nào điền gì, có ghi vào hệ thống không, và cách ghép nhiều chứng từ. */
export const ReconciliationGuide: React.FC<ReconciliationGuideProps> = ({
  sheetLabel,
  columns,
  topics,
}) => {
  const k = useReconciliationText();
  const [open, setOpen] = React.useState(false);
  const fields = columns.filter((c) => c.tone === "fill" && c.hint);
  return (
    <>
      <SpreadsheetToolbarButton
        label={k("guide.button")}
        icon={<HelpCircle className="h-3.5 w-3.5" />}
        onClick={() => setOpen(true)}
      />
      <V2Modal
        open={open}
        onOpenChange={setOpen}
        size="lg"
        title={k("guide.title", { sheet: sheetLabel })}
      >
        <div className="flex flex-col gap-4">
          <section className="flex flex-col gap-2">
            <V2Text weight="semibold">{k("guide.fields")}</V2Text>
            <ul className="flex flex-col gap-2">
              {fields.map((c) => (
                <li
                  key={c.key}
                  className="grid gap-x-3 gap-y-0.5 border-b border-border pb-2 sm:grid-cols-[9rem_1fr_auto]"
                >
                  <V2Text variant="body-sm" weight="semibold">
                    {c.header}
                  </V2Text>
                  <V2Text variant="body-sm">{c.hint}</V2Text>
                  {c.draftOnly && (
                    <V2Badge size="xs" variant="secondary">
                      {k("guide.draftOnly")}
                    </V2Badge>
                  )}
                </li>
              ))}
            </ul>
            <V2Text variant="body-sm" color="muted">
              {k("guide.optional")}
            </V2Text>
          </section>
          {topics.map((topic) => (
            <section key={topic} className="flex flex-col gap-1">
              <V2Text weight="semibold">
                {k(`guide.topics.${topic}.title`)}
              </V2Text>
              <V2Text variant="body-sm">
                {k(`guide.topics.${topic}.body`)}
              </V2Text>
            </section>
          ))}
        </div>
      </V2Modal>
    </>
  );
};
ReconciliationGuide.displayName = "ReconciliationGuide";
