import * as React from "react";
import {
  V2ConfirmModal,
  V2StandardDrawer,
  V2StandardTable,
  V2Text,
} from "@/v2/shared/components";
import { V2TabBarVariant } from "@/v2/shared/components/molecules/v2-tab-bar";
import "../../../reconciliation.locale";
import {
  RECONCILIATION_REVIEW_TABS,
  reviewRelinkKind,
} from "../../../domain/rules/reconciliationReview.rule";
import type { ReconciliationReviewTab } from "../../../domain/types/reconciliationReview.types";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import { ReconciliationReviewRowDetail } from "../../molecules/reconciliation-review-row-detail";
import { ReconciliationReviewSummary } from "../../molecules/reconciliation-review-summary";
import {
  buildReviewGroupColumns,
  buildReviewRowColumns,
} from "./ReconciliationReviewDrawer.columns";
import { useReconciliationReviewDrawer } from "./ReconciliationReviewDrawer.hook";
import type { ReconciliationReviewDrawerProps } from "./ReconciliationReviewDrawer.type";
import { ReconciliationReviewRowsTable } from "./ReconciliationReviewRowsTable";

/**
 * Drawer xem trước toàn bộ file đối chiếu: dải tổng, lọc theo tab, bảng nhóm mở ra dòng file,
 * cột phải là chi tiết dòng đang xem; áp dụng các dòng đã chọn sau khi xác nhận.
 */
export const ReconciliationReviewDrawer: React.FC<
  ReconciliationReviewDrawerProps
> = (props) => {
  const { review, view, selected, open, onClose } = props;
  const text = useReconciliationText();
  const k = (key: string, v?: Record<string, unknown>) =>
    text(`review.${key}`, v);
  const state = useReconciliationReviewDrawer(props);
  const groupColumns = React.useMemo(
    () => buildReviewGroupColumns(text),
    [text],
  );
  const rowColumns = React.useMemo(
    () => buildReviewRowColumns(text, view, props.changes),
    [text, view, props.changes],
  );
  const rowCount = state.selectedRows.length;
  const rows = review.counts.rows;

  return (
    <>
      <V2StandardDrawer
        open={open}
        onClose={onClose}
        title={k("title")}
        subtitle={
          props.fileName
            ? k("subtitle", { file: props.fileName, rows })
            : k("subtitleNoFile", { rows })
        }
        size="xl"
        layout="2-columns"
        collapsibleRightPanel
        subTabVariant={V2TabBarVariant.SUB}
        leftTabs={RECONCILIATION_REVIEW_TABS.map((key) => ({
          key,
          label: k(`tabs.${key}`),
          badgeCount: state.tabCounts[key],
        }))}
        activeLeftTabKey={state.tab}
        onLeftTabChange={(key) => state.setTab(key as ReconciliationReviewTab)}
        leftPanel={
          <div
            data-testid="reconciliation-review-drawer"
            className="flex min-w-0 flex-col gap-3"
          >
            <ReconciliationReviewSummary counts={review.counts} />
            {state.groups.length === 0 ? (
              <V2Text color="muted">{k("empty")}</V2Text>
            ) : (
              <V2StandardTable
                tableId="reconciliation-review-groups"
                mode="client"
                columns={groupColumns}
                items={state.groups}
                getRowKey={(g) => g.key}
                hideToolbar
                hidePagination
                initialQuery={{ pageSize: 1000 }}
                expandedRowKeys={state.expanded}
                onExpandedRowsChange={state.setExpanded}
                renderExpandedRow={(group) => (
                  <ReconciliationReviewRowsTable
                    group={group}
                    columns={rowColumns}
                    selectedRows={state.selectedRows}
                    activeRowId={state.activeRow?.id ?? null}
                    selectable={props.canApply}
                    onSelectionChange={state.setGroupSelection}
                    onRowClick={(row) => state.setActiveRowId(row.id)}
                  />
                )}
              />
            )}
          </div>
        }
        rightPanel={
          <ReconciliationReviewRowDetail
            row={state.activeRow}
            relink={
              state.activeRow
                ? reviewRelinkKind(state.activeRow, props.changes)
                : undefined
            }
            {...view}
          />
        }
        actions={[
          { label: k("close"), variant: "secondary", onClick: onClose },
          ...(props.canApply
            ? [
                {
                  label: k("apply", { count: rowCount }),
                  primary: true,
                  disabled: selected.length === 0,
                  loading: props.applying,
                  onClick: () => props.onConfirmingChange(true),
                },
              ]
            : []),
        ]}
      />
      <V2ConfirmModal
        open={props.confirming}
        title={k("confirmTitle")}
        message={[
          k("confirmMessage", { count: rowCount, changes: selected.length }),
          state.conflicts
            ? k("conflictWarning", { count: state.conflicts })
            : "",
          state.warnings ? k("warningNote", { count: state.warnings }) : "",
        ]
          .filter(Boolean)
          .join(" ")}
        variant={state.conflicts || state.warnings ? "warning" : "primary"}
        className="z-[1201]"
        overlayClassName="z-[1200]"
        isLoading={props.applying}
        onCancel={() => props.onConfirmingChange(false)}
        onConfirm={async () => {
          if (await props.onApply(selected)) props.onConfirmingChange(false);
        }}
      />
    </>
  );
};
ReconciliationReviewDrawer.displayName = "ReconciliationReviewDrawer";
