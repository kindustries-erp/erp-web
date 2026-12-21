import * as React from "react";
import { V2Button } from "@/v2/shared/components";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CashflowImportResult as ImportResult } from "../../../api/dtos/cashflowManagement.dto";

export interface CashflowImportResultProps {
  result: ImportResult;
  rolling: boolean;
  /** Có quyền xóa thì mới hiện nút hoàn tác (mặc định có). */
  canRollback?: boolean;
  onRollback: () => void;
  onClose: () => void;
}

/** Kết quả một lần import: số dòng tạo/cập nhật/bỏ qua và nút hoàn tác cả lô (có xác nhận). */
export const CashflowImportResult: React.FC<CashflowImportResultProps> = ({
  result,
  rolling,
  canRollback = true,
  onRollback,
  onClose,
}) => {
  const { t } = useV2Translation();
  const [confirming, setConfirming] = React.useState(false);
  const k = (key: string) => t(`v2.cashflowManagement.import.${key}`);
  const stats = [
    ["created", result.count],
    ["updated", result.updatedCount],
    ["skipped", result.skippedCount],
  ] as const;

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold">{k("resultTitle")}</h3>
      <dl className="grid grid-cols-3 gap-3">
        {stats.map(([key, value]) => (
          <div
            key={key}
            className="rounded-lg border border-border bg-muted p-3 text-center"
          >
            <dd className="text-xl font-semibold" data-testid={`import-${key}`}>
              {value}
            </dd>
            <dt className="text-xs text-muted-foreground">{k(key)}</dt>
          </div>
        ))}
      </dl>
      <div className="flex justify-end gap-2">
        {canRollback && result.importBatchId && result.count > 0 && (
          <V2Button
            variant="outline"
            disabled={rolling}
            onClick={() => setConfirming(true)}
          >
            {k("rollback")}
          </V2Button>
        )}
        <V2Button onClick={onClose}>{k("close")}</V2Button>
      </div>
      <V2ConfirmModal
        open={confirming}
        onOpenChange={setConfirming}
        title={k("rollbackTitle")}
        message={k("rollbackMessage")}
        confirmLabel={k("rollback")}
        cancelLabel={k("keep")}
        variant="danger"
        isLoading={rolling}
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={() => {
          setConfirming(false);
          onRollback();
        }}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
};
CashflowImportResult.displayName = "CashflowImportResult";
