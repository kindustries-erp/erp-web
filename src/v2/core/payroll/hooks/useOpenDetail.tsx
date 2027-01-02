import * as React from "react";
import { Eye } from "lucide-react";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import { usePayrollText } from "./usePayrollText";

/**
 * Mở chi tiết một dòng: máy tính bấm vào dòng, điện thoại chọn trong menu của thẻ
 * (`onRowClick` của bảng chuẩn chỉ chạy trên máy tính).
 */
export function useOpenDetail<T>(
  onOpen: (row: T) => void,
  canOpen: (row: T) => boolean = () => true,
): {
  onRowClick: (row: T) => void;
  rowActions: (row: T) => V2RowActionGroup[];
} {
  const p = usePayrollText();
  const latest = React.useRef({ onOpen, canOpen });
  latest.current = { onOpen, canOpen };
  return React.useMemo(
    () => ({
      onRowClick: (row) => {
        if (latest.current.canOpen(row)) latest.current.onOpen(row);
      },
      rowActions: (row) =>
        latest.current.canOpen(row)
          ? [
              {
                items: [
                  {
                    label: p("viewDetail"),
                    icon: <Eye className="h-4 w-4" />,
                    onClick: () => latest.current.onOpen(row),
                  },
                ],
              },
            ]
          : [],
    }),
    [p],
  );
}
