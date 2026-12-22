import type * as React from "react";
import { V2FlowIssues, V2TabBar } from "@/v2/shared/components";
import { V2TabBarVariant } from "@/v2/shared/components/molecules/v2-tab-bar";
import "../../../reconciliation.locale";
import {
  ReconciliationTextScope,
  useReconciliationText,
} from "../../../hooks/useReconciliationText";
import { ReconciliationFileStep } from "../../molecules/reconciliation-file-step";
import { ReconciliationHistory } from "../reconciliation-history";
import { ReconciliationPreview } from "../reconciliation-preview";
import { ReconciliationReviewDrawer } from "../reconciliation-review-drawer";
import { ReconciliationReviewEntry } from "./ReconciliationReviewEntry";
import type { ReconciliationPanelProps } from "./ReconciliationPanel.type";

/** Đối chiếu bằng file: tải → sửa → upload → xác nhận; lịch sử và hoàn tác ở tab thứ hai. */
export const ReconciliationPanel: React.FC<ReconciliationPanelProps> = ({
  state,
  canUpdate,
  ...fileStep
}) => (
  <ReconciliationTextScope.Provider value={state.textScope}>
    <PanelBody state={state} canUpdate={canUpdate} {...fileStep} />
  </ReconciliationTextScope.Provider>
);
ReconciliationPanel.displayName = "ReconciliationPanel";

const PanelBody: React.FC<ReconciliationPanelProps> = ({
  state,
  canUpdate,
  reviewView,
  ...fileStep
}) => {
  const text = useReconciliationText();
  const { tab, setTab } = state;

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <V2TabBar
        variant={V2TabBarVariant.UNDERLINE}
        activeTabKey={tab}
        onTabChange={setTab}
        tabs={["file", "history"].map((key) => ({
          key,
          label: text(`tabs.${key}`),
        }))}
      />
      <V2FlowIssues issues={state.issues} />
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
          {state.preview?.review && reviewView ? (
            <>
              <ReconciliationReviewEntry
                review={state.preview.review}
                onOpen={state.openReview}
              />
              <ReconciliationReviewDrawer
                key={state.preview.batchId}
                open={state.reviewOpen}
                onClose={state.closeReview}
                review={state.preview.review}
                changes={state.preview.changes}
                fileName={state.preview.fileName}
                view={reviewView}
                selected={state.selected}
                onSelectionChange={state.setSelected}
                canApply={canUpdate && state.preview.changes.length > 0}
                applying={state.applying.isPending}
                confirming={state.confirming}
                onConfirmingChange={state.setConfirming}
                onApply={state.apply}
              />
            </>
          ) : (
            state.preview && (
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
            )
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
          onDiscard={state.discard}
          discarding={state.discarding.isPending}
          onDownloadResult={state.downloadResult}
        />
      )}
    </div>
  );
};
