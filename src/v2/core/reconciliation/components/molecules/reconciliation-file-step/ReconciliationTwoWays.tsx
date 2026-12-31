import type * as React from "react";
import { Table2 } from "lucide-react";
import { V2Button, V2InfoHint, V2Text } from "@/v2/shared/components";
import { useReconciliationText } from "../../../hooks/useReconciliationText";

export interface ReconciliationTwoWaysProps {
  /** Ô chọn kỳ, dùng chung cho cả hai cách. */
  range: React.ReactNode;
  /** Chưa chọn đủ kỳ: khóa nút và nhắc chọn. */
  missingRange: boolean;
  onOpenWeb: () => void;
  exportButton: React.ReactNode;
  upload: React.ReactNode;
}

const BOX = "flex flex-col gap-2 rounded-lg border border-border p-3";

/** Hai cách đối soát: điền thẳng trên trang web, hoặc tải file Excel về điền rồi tải lên. */
export const ReconciliationTwoWays: React.FC<ReconciliationTwoWaysProps> = (
  props,
) => {
  const k = useReconciliationText();
  return (
    <div className="flex flex-col gap-3">
      {props.range}
      {props.missingRange && (
        <V2Text variant="caption" color="muted">
          {k("export.rangeMissing")}
        </V2Text>
      )}
      <section className={BOX}>
        <V2Text weight="medium">{k("ways.webTitle")}</V2Text>
        <V2Text color="muted">{k("ways.webHint")}</V2Text>
        <V2Button
          className="min-h-11 self-start md:min-h-9"
          disabled={props.missingRange}
          onClick={props.onOpenWeb}
          leftIcon={<Table2 className="h-4 w-4" />}
        >
          {k("ways.webAction")}
        </V2Button>
      </section>
      <section className={BOX}>
        <div className="flex items-center gap-1">
          <V2Text weight="medium">{k("ways.fileTitle")}</V2Text>
          <V2InfoHint
            content={k("export.hint")}
            title={k("ways.fileTitle")}
            ariaLabel={k("ways.fileGuide")}
          />
        </div>
        <V2Text color="muted">{k("ways.fileHint")}</V2Text>
        <div>{props.exportButton}</div>
        {props.upload}
      </section>
    </div>
  );
};
ReconciliationTwoWays.displayName = "ReconciliationTwoWays";
