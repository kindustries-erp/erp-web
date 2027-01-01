import { Download, FileSpreadsheet, Lock, Unlock } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms";
import { usePayrollText } from "../../../hooks/usePayrollText";

export interface PayrollSheetActionsProps {
  locked: boolean;
  /** Còn việc chưa xong nên chưa chốt được. */
  blocked: boolean;
  canUpdate: boolean;
  canApprove: boolean;
  exporting: boolean;
  onExport: () => void;
  onOpen: (dialog: "import" | "lock" | "reopen") => void;
}

/** Nút của bảng lương: xuất, nạp khoản phát sinh, chốt hoặc bỏ chốt. */
export function PayrollSheetActions({
  locked,
  blocked,
  canUpdate,
  canApprove,
  exporting,
  onExport,
  onOpen,
}: PayrollSheetActionsProps) {
  const p = usePayrollText();
  return (
    <div className="ml-auto flex flex-wrap gap-2">
      <V2Button
        size="sm"
        variant="outline"
        leftIcon={<Download className="h-4 w-4" />}
        isLoading={exporting}
        onClick={onExport}
      >
        {p("sheet.export")}
      </V2Button>
      {canUpdate && !locked && (
        <V2Button
          size="sm"
          variant="outline"
          leftIcon={<FileSpreadsheet className="h-4 w-4" />}
          onClick={() => onOpen("import")}
        >
          {p("sheet.import")}
        </V2Button>
      )}
      {canApprove && (
        <V2Button
          size="sm"
          variant={locked ? "outline" : "default"}
          disabled={!locked && blocked}
          leftIcon={
            locked ? (
              <Unlock className="h-4 w-4" />
            ) : (
              <Lock className="h-4 w-4" />
            )
          }
          onClick={() => onOpen(locked ? "reopen" : "lock")}
        >
          {p(locked ? "sheet.reopen" : "sheet.lock")}
        </V2Button>
      )}
    </div>
  );
}
