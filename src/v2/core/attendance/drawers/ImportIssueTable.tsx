import { V2DrawerLinesTable } from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import type { AttendanceImportIssue } from "../domain/attendance.types";
import { useAttendanceText } from "../hooks/useAttendanceText";

const MAX_HEIGHT = "26rem";

/** Các dòng lỗi hoặc bị bỏ qua khi kiểm tra file. */
export function ImportIssueTable({
  label,
  issues,
}: {
  label: string;
  issues: AttendanceImportIssue[];
}) {
  const a = useAttendanceText();
  return (
    <V2DrawerLinesTable
      ariaLabel={label}
      maxHeight={MAX_HEIGHT}
      columns={[
        { id: "row", header: a("import.row"), width: 70 },
        { id: "column", header: a("import.column"), width: 110 },
        {
          id: "message",
          header: a("import.message"),
          grow: true,
          minWidth: 220,
          wrap: true,
        },
      ]}
      rows={issues}
      getRowKey={(row, index) => `${row.row}-${index}`}
      renderCell={(col, row) =>
        col.id === "row"
          ? row.row
          : col.id === "column"
            ? (row.column ?? "—")
            : row.message
      }
    />
  );
}
