import type * as React from "react";
import { V2TabBar } from "@/v2/shared/components";
import { V2TabBarVariant } from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../reconciliation.locale";
import { ReconciliationFileStep } from "../../molecules/reconciliation-file-step";
import { ReconciliationHistory } from "../reconciliation-history";
import { ReconciliationPreview } from "../reconciliation-preview";
import type { ReconciliationPanelProps } from "./ReconciliationPanel.type";

/** Đối chiếu bằng file: tải → sửa → upload → xác nhận; lịch sử và hoàn tác ở tab thứ hai. */
export const ReconciliationPanel: React.FC<ReconciliationPanelProps> = ({
  state,
  canUpdate,
  ...fileStep
}) => {
  const { t } = useV2Translation();
  const { tab, setTab } = state;

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <V2TabBar
        variant={V2TabBarVariant.UNDERLINE}
        activeTabKey={tab}
        onTabChange={setTab}
        tabs={["file", "history"].map((key) => ({
          key,
          label: t(`v2.reconciliation.tabs.${key}`),
        }))}
      />
      {tab === "file" ? (
        <>
          <ReconciliationFileStep
            {...fileStep}
            canUpload={canUpdate}
            exporting={state.exporting.isPending}
            uploading={state.uploading.isPending}
            onExport={(input) => state.exporting.mutate(input)}
            onUpload={(file) => state.uploading.mutate(file)}
            onReject={state.reject}
          />
          {state.preview && (
            <ReconciliationPreview
              key={state.preview.batchId}
              preview={state.preview}
              applying={state.applying.isPending}
              selected={state.selected}
              onSelectionChange={state.setSelected}
              confirming={state.confirming}
              onConfirmingChange={state.setConfirming}
              onApply={state.apply}
            />
          )}
        </>
      ) : (
        <ReconciliationHistory
          data={state.history.data}
          loading={state.history.isLoading}
          canRevert={canUpdate}
          reverting={state.reverting.isPending}
          onPageChange={state.setPage}
          onDownload={state.download}
          onPreviewRevert={state.previewRevert}
          onRevert={state.revert}
        />
      )}
    </div>
  );
};
ReconciliationPanel.displayName = "ReconciliationPanel";
