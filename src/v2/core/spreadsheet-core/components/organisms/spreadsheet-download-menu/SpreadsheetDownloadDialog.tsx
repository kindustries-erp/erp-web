import * as React from "react";
import { CsvSeparator, PdfOrientation } from "../../../utils/export";
import {
  V2Button,
  V2Modal,
  V2Progress,
  V2RadioCardGroup,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { SpreadsheetDownloadState } from "./SpreadsheetDownloadMenu.hook";
import {
  SpreadsheetDownloadKind as Kind,
  SpreadsheetDownloadScope as Scope,
} from "./SpreadsheetDownloadMenu.type";

export interface SpreadsheetDownloadDialogProps {
  state: SpreadsheetDownloadState;
  activeSheetName: string;
  note?: string;
}

const NAMES = { [Kind.EXCEL]: "Excel", [Kind.CSV]: "CSV", [Kind.PDF]: "PDF" };

/** Hộp chọn trước khi tải: dấu ngăn cột (CSV), phạm vi và khổ giấy (PDF). */
export const SpreadsheetDownloadDialog: React.FC<
  SpreadsheetDownloadDialogProps
> = ({ state, activeSheetName, note }) => {
  const { t } = useV2Translation();
  const text = (key: string, vars?: Record<string, unknown>) =>
    t(`v2.spreadsheet.download.${key}`, vars);
  const { kind, progress } = state;
  const isRunning = progress !== null;
  const group = <T extends string>(
    name: string,
    value: T,
    onValueChange: (value: T) => void,
    options: { value: T; label: string }[],
  ) => (
    <div className="space-y-1.5">
      <V2Text weight="semibold" className="text-sm">
        {text(name)}
      </V2Text>
      <V2RadioCardGroup
        name={`spreadsheet-download-${name}`}
        ariaLabel={text(name)}
        value={value}
        onValueChange={onValueChange}
        options={options.map((o) => ({ ...o, disabled: isRunning }))}
      />
    </div>
  );

  return (
    <V2Modal
      open={kind !== null}
      onOpenChange={(next) => !next && state.close()}
      size="sm"
      title={kind && text("title", { kind: NAMES[kind] })}
      footer={
        <>
          <V2Button variant="outline" size="sm" onClick={state.close}>
            {text("cancel")}
          </V2Button>
          <V2Button
            variant="primary"
            size="sm"
            isLoading={isRunning}
            onClick={() => void state.run()}
          >
            {kind && text("confirm", { kind: NAMES[kind] })}
          </V2Button>
        </>
      }
    >
      <div data-download-kind={kind} className="space-y-4">
        {kind === Kind.CSV &&
          group("separator", state.separator, state.setSeparator, [
            { value: CsvSeparator.SEMICOLON, label: text("semicolon") },
            { value: CsvSeparator.COMMA, label: text("comma") },
          ])}
        {kind === Kind.PDF && (
          <>
            {group("scope", state.scope, state.setScope, [
              {
                value: Scope.ACTIVE,
                label: text("activeSheet", { name: activeSheetName }),
              },
              { value: Scope.ALL, label: text("allSheets") },
            ])}
            {group("paper", state.orientation, state.setOrientation, [
              { value: PdfOrientation.LANDSCAPE, label: text("landscape") },
              { value: PdfOrientation.PORTRAIT, label: text("portrait") },
            ])}
          </>
        )}
        <V2Text color="muted" className="text-sm">
          {note ?? text(kind === Kind.EXCEL ? "excelHint" : "viewHint")}
        </V2Text>
        {kind === Kind.PDF && isRunning && (
          <V2Progress value={progress} label={text("drawing")} showValue />
        )}
      </div>
    </V2Modal>
  );
};
SpreadsheetDownloadDialog.displayName = "SpreadsheetDownloadDialog";
