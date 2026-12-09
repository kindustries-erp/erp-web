import * as React from "react";
import {
  ChevronDown,
  Download,
  FilePlus2,
  FolderOpen,
  Save,
  Upload,
} from "lucide-react";
import { V2Button, V2Dropdown, V2Icon } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface WorkbookFileMenuProps {
  isSaving: boolean;
  isExporting: boolean;
  onNew: () => void;
  onOpenDrawer: () => void;
  onImportFile: (file: File) => void;
  onExportExcel: () => void;
  onSave: () => void;
}

/** Menu "Tệp" (tạo mới, mở, nhập, xuất) và nút Lưu, cuối dòng 1 của khối lệnh. */
export const WorkbookFileMenu: React.FC<WorkbookFileMenuProps> = (props) => {
  const { t } = useV2Translation();
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const icon = (Icon: typeof Save) => <V2Icon icon={Icon} size={15} />;

  return (
    <>
      {/* Ngoại lệ M3: input file ẩn, chỉ mở hộp chọn file qua mục "Nhập Excel/CSV" (theo V2FileUpload). */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) props.onImportFile(file);
          e.target.value = "";
        }}
      />
      <V2Dropdown
        align="end"
        trigger={
          <V2Button
            variant="outline"
            size="xs"
            isLoading={props.isExporting}
            className="h-8 gap-1"
          >
            {t("v2.spreadsheet.action.fileMenu", "Tệp")}
            <ChevronDown className="h-3.5 w-3.5" />
          </V2Button>
        }
        items={[
          {
            key: "new",
            label: t("v2.spreadsheet.action.new", "Tạo mới"),
            icon: icon(FilePlus2),
            onClick: props.onNew,
          },
          {
            key: "open",
            label: t("v2.spreadsheet.action.openSaved", "Danh sách đã lưu"),
            icon: icon(FolderOpen),
            onClick: props.onOpenDrawer,
          },
          {
            key: "import",
            label: t("v2.spreadsheet.action.importXlsx", "Nhập Excel/CSV"),
            icon: icon(Upload),
            onClick: () => fileInputRef.current?.click(),
          },
          {
            key: "export",
            label: t("v2.spreadsheet.action.exportXlsx", "Xuất Excel"),
            icon: icon(Download),
            onClick: props.onExportExcel,
          },
        ]}
      />
      <V2Button
        variant="primary"
        size="xs"
        isLoading={props.isSaving}
        onClick={props.onSave}
        leftIcon={<Save className="h-3.5 w-3.5" />}
        className="h-8"
      >
        {t("v2.spreadsheet.action.save", "Lưu")}
      </V2Button>
    </>
  );
};
