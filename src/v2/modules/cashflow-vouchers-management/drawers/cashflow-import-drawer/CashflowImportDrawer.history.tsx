import * as React from "react";
import { DrawerSection, V2EmptyState } from "@/v2/shared/components";
import { readBlobErrorMessage, saveBlob } from "@/v2/core/export-jobs";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { cashflowImportApi } from "../../api/cashflowImportApi";
import type { CashflowImportBatch } from "../../api/dtos/cashflowImport.dto";
import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowManagementMutations } from "../../api/mutations/useCashflowManagementMutations";
import { useCashflowImportBatchesQuery } from "../../api/queries/useCashflowImportQueries";
import {
  CashflowImportHistory,
  IMPORT_HISTORY_PAGE_SIZE,
} from "../../components/organisms/cashflow-import-history";
import type { CashflowImportFileTarget } from "./CashflowImportFileDrawer";

export interface CashflowImportHistoryTabProps {
  sourceType: CashflowSourceType;
  accountId: string | null;
  canRollback: boolean;
  onOpenFile: (target: CashflowImportFileTarget) => void;
  onRolledBack: (batchId: string) => void;
}

/** Tab Lịch sử: bảng các lần import của tài khoản đang chọn, xem và tải file gốc, hoàn tác lô cũ. */
export const CashflowImportHistoryTab: React.FC<
  CashflowImportHistoryTabProps
> = ({ accountId, ...props }) => {
  const { t } = useV2Translation();
  const h = (key: string) => t(`v2.cashflowManagement.import.history.${key}`);
  return (
    <DrawerSection title={h("title")}>
      {accountId ? (
        <AccountHistory accountId={accountId} {...props} />
      ) : (
        <V2EmptyState title={h("pickAccount")} />
      )}
    </DrawerSection>
  );
};
CashflowImportHistoryTab.displayName = "CashflowImportHistoryTab";

function AccountHistory({
  sourceType,
  accountId,
  canRollback,
  onOpenFile,
  onRolledBack,
}: CashflowImportHistoryTabProps & { accountId: string }) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const { rollbackBatch } = useCashflowManagementMutations();
  const [paging, setPaging] = React.useState({
    page: 1,
    pageSize: IMPORT_HISTORY_PAGE_SIZE,
  });
  const query = useCashflowImportBatchesQuery(sourceType, accountId, paging);
  const k = (key: string, options?: Record<string, unknown>) =>
    t(`v2.cashflowManagement.import.${key}`, options);

  const openFile = (
    batch: CashflowImportBatch,
    file: CashflowImportBatch["files"][number],
  ) => {
    const fetchBlob = () =>
      cashflowImportApi.downloadBatchFile(batch.id, file.id);
    onOpenFile({
      name: file.fileName,
      fetchBlob,
      onDownload: () => {
        fetchBlob()
          .then((blob) => saveBlob(blob, file.fileName))
          .catch(async (error: unknown) =>
            showToast({
              title:
                (await readBlobErrorMessage(error)) || k("history.fileError"),
              variant: "destructive",
            }),
          );
      },
    });
  };

  const rollback = async (batch: CashflowImportBatch) => {
    try {
      const done = await rollbackBatch.mutateAsync(batch.id);
      onRolledBack(batch.id);
      showToast({ title: k("rollbackDone", { count: done.rolledBackCount }) });
    } catch (error) {
      showToast({
        title: extractV2ApiError(error, k("rollbackError")),
        variant: "destructive",
      });
    }
  };

  return (
    <CashflowImportHistory
      batches={query.data?.items ?? []}
      total={query.data?.pagination.total ?? 0}
      loading={query.isFetching}
      error={query.isError}
      onRetry={() => void query.refetch()}
      canRollback={canRollback}
      rolling={rollbackBatch.isPending}
      onQueryChange={({ page, pageSize }) => setPaging({ page, pageSize })}
      onOpenFile={openFile}
      onRollback={(batch) => void rollback(batch)}
    />
  );
}
