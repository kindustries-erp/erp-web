import * as React from "react";
import { FileSpreadsheet } from "lucide-react";
import { V2Badge, V2Input } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface WorkbookTitleGroupProps {
  title: string;
  isDirty: boolean;
  onTitleChange: (val: string) => void;
}

/** Tên bảng tính và trạng thái lưu, đầu dòng 1 của khối lệnh. */
export const WorkbookTitleGroup: React.FC<WorkbookTitleGroupProps> = ({
  title,
  isDirty,
  onTitleChange,
}) => {
  const { t } = useV2Translation();
  return (
    <>
      <FileSpreadsheet className="h-4 w-4 shrink-0 text-primary" />
      <V2Input
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        aria-label={t("v2.spreadsheetPersonal.page.title", "Bảng tính cá nhân")}
        containerClassName="w-44 xl:w-56"
        className="h-8 text-sm font-semibold"
      />
      <V2Badge
        variant={isDirty ? "warning" : "secondary"}
        className="shrink-0 whitespace-nowrap"
      >
        {isDirty
          ? t("v2.spreadsheet.action.unsaved", "Chưa lưu")
          : t("v2.spreadsheet.action.saved", "Đã lưu")}
      </V2Badge>
    </>
  );
};
