import type * as React from "react";
import { Info } from "lucide-react";
import { createPortal } from "react-dom";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2InfoHint } from "@/v2/shared/components/molecules/v2-info-hint";
import { useV2ToolbarPortal } from "@/v2/shared/components/molecules/v2-tab-panel";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  StatementFilterBar,
  type StatementFilterBarProps,
} from "../statement-filter-bar";

export interface StatementToolbarProps extends StatementFilterBarProps {
  /** Mã mẫu báo cáo API trả về, ví dụ `B02-DNN`. */
  formCode?: string;
  /** Bảng đã cân: hiện nhãn "Cân". Bảng lệch do `ReportStatus` cảnh báo phía trên bảng. */
  balanced?: boolean;
  /** Ghi chú giới hạn số liệu, đọc qua nút ⓘ. */
  notes?: string[];
}

/**
 * Mã mẫu, ghi chú và bộ lọc của một báo cáo. Trong `V2ModulePage` thì nằm trên hàng tiêu đề trang
 * (slot của tab) để nhường chiều cao cho bảng; ngoài khung đó thì hiện tại chỗ.
 */
export const StatementToolbar: React.FC<StatementToolbarProps> = ({
  formCode,
  balanced = false,
  notes = [],
  ...filterProps
}) => {
  const { t } = useV2Translation();
  const slot = useV2ToolbarPortal();
  const s = (key: string) => t(`v2.financialStatements.${key}`);

  const content = (
    <div className="flex w-full flex-wrap items-center gap-2 sm:justify-end">
      <div className="flex items-center gap-1">
        {/* Màn hẹp (dưới xl) nhường chỗ cho tiêu đề trang: hai nhãn này đọc trong nút ⓘ. */}
        <div className="flex items-center gap-1 sm:max-xl:hidden">
          {formCode && (
            <V2Text weight="semibold" className="whitespace-nowrap">
              {formCode}
            </V2Text>
          )}
          {balanced && (
            <V2Badge variant="success" size="sm" title={s("balanced")}>
              {s("balancedShort")}
            </V2Badge>
          )}
        </div>
        {notes.length > 0 && (
          <V2InfoHint
            icon={Info}
            size={16}
            ariaLabel={s("notesLabel")}
            title={s("notesLabel")}
            data-testid="statement-notes"
            content={
              <div className="flex max-w-xs flex-col gap-1.5 text-left">
                {formCode && <V2Text weight="semibold">{formCode}</V2Text>}
                <ul className="flex list-disc flex-col gap-1.5 pl-4">
                  {balanced && <li>{s("balanced")}</li>}
                  {notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>
            }
          />
        )}
      </div>
      <StatementFilterBar {...filterProps} />
    </div>
  );
  return slot ? createPortal(content, slot) : content;
};
StatementToolbar.displayName = "StatementToolbar";
