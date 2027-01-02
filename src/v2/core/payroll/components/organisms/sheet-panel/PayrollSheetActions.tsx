import {
  BookOpen,
  Download,
  FileSpreadsheet,
  Lock,
  Send,
  Unlock,
} from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms";
import { usePayrollText } from "../../../hooks/usePayrollText";

export type SheetDialog = "import" | "send" | "lock" | "reopen";

export interface PayrollSheetActionsProps {
  locked: boolean;
  /** Còn việc chưa xong nên chưa chốt được. */
  blocked: boolean;
  canUpdate: boolean;
  canApprove: boolean;
  exporting: boolean;
  /** Số phiếu lương chưa gửi hoặc đã đổi số. */
  toSend: number;
  onExport: () => void;
  /** Không truyền khi kỳ chưa có bút toán hoặc người xem không có quyền sổ. */
  onOpenJournal?: () => void;
  onOpen: (dialog: SheetDialog) => void;
}

/** Nút của bảng lương: xuất, nạp khoản phát sinh, chốt hoặc bỏ chốt. */
export function PayrollSheetActions({
  locked,
  blocked,
  canUpdate,
  canApprove,
  exporting,
  toSend,
  onExport,
  onOpenJournal,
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
      {onOpenJournal && (
        <V2Button
          size="sm"
          variant="outline"
          leftIcon={<BookOpen className="h-4 w-4" />}
          onClick={onOpenJournal}
        >
          {p("sheet.openJournal")}
        </V2Button>
      )}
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
      {canUpdate && toSend > 0 && (
        <V2Button
          size="sm"
          variant="outline"
          leftIcon={<Send className="h-4 w-4" />}
          onClick={() => onOpen("send")}
        >
          {p("sheet.send", { count: toSend })}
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
