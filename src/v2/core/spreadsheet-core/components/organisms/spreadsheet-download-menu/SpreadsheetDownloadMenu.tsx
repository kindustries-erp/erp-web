import * as React from "react";
import { ChevronDown, Download } from "lucide-react";
import { V2Button, V2Dropdown } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { SpreadsheetToolbarButton } from "../../molecules/spreadsheet-toolbar";
import { SpreadsheetDownloadDialog } from "./SpreadsheetDownloadDialog";
import { useSpreadsheetDownloadMenu } from "./SpreadsheetDownloadMenu.hook";
import {
  SpreadsheetDownloadKind,
  type SpreadsheetDownloadMenuProps,
} from "./SpreadsheetDownloadMenu.type";

/** Nút "Tải xuống" dùng chung cho Bảng tính cá nhân và trang đối soát: Excel, CSV, PDF. */
export const SpreadsheetDownloadMenu: React.FC<
  SpreadsheetDownloadMenuProps
> = ({
  activeSheetName,
  note,
  size = "xs",
  className,
  iconOnly,
  ...source
}) => {
  const { t } = useV2Translation();
  const state = useSpreadsheetDownloadMenu(source);
  return (
    <>
      <V2Dropdown
        align="end"
        trigger={
          iconOnly ? (
            <SpreadsheetToolbarButton
              label={t("v2.spreadsheet.download.menu")}
              icon={<Download className="h-3.5 w-3.5" />}
            />
          ) : (
            <V2Button
              variant="outline"
              size={size}
              leftIcon={<Download className="h-3.5 w-3.5" />}
              className={cn("gap-1", className)}
            >
              {t("v2.spreadsheet.download.menu")}
              <ChevronDown className="h-3.5 w-3.5" />
            </V2Button>
          )
        }
        items={Object.values(SpreadsheetDownloadKind).map((kind) => ({
          key: kind,
          label: t(`v2.spreadsheet.download.${kind}`),
          onClick: () => state.open(kind),
        }))}
      />
      <SpreadsheetDownloadDialog
        state={state}
        activeSheetName={activeSheetName}
        note={note}
      />
    </>
  );
};
SpreadsheetDownloadMenu.displayName = "SpreadsheetDownloadMenu";
