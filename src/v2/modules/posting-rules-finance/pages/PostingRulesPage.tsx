import * as React from "react";
import { ListChecks } from "lucide-react";
import {
  PostingRuleDrawer,
  postingRulesV2Api,
  usePostingRulesQuery,
  type PostingRule,
} from "@/v2/core/posting-rules";
import { V2PermissionGate } from "@/v2/shared/components";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2ModulePage } from "@/v2/shared/components/templates/v2-module-page";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { usePostingRulesPage } from "./PostingRulesPage.hook";

const TABLE_ID = "v2-posting-rules-table";

function PostingRulesContent() {
  const state = usePostingRulesPage();
  const { t } = state;

  const tabs = React.useMemo<V2ModuleTab<PostingRule>[]>(
    () => [
      {
        key: "list",
        label: t("v2.postingRules.list", "Danh sách"),
        kind: "list",
        table: {
          tableId: TABLE_ID,
          columns: state.columns,
          getRowKey: (row) => row.id,
          mode: "server",
          fetchOptions: (params) => postingRulesV2Api.columnOptions(params),
          rowActions: state.rowActions,
          preferencesStorage: v2ColumnPreferencesStorage,
          viewPresetStorage: v2ViewPresetStorage,
          emptyLabel: t("v2.postingRules.empty", "Không có dữ liệu"),
          toolbar: { search: {}, filterPanel: {}, enableFullscreen: true },
        },
        useData: (query) => usePostingRulesQuery(query, state.onListError),
      },
    ],
    [state, t],
  );

  return (
    <V2ModulePage<PostingRule>
      title={t("v2.postingRules.title", "Quy tắc hạch toán")}
      description={t(
        "v2.postingRules.description",
        "Tài khoản Nợ, Có cho từng loại hóa đơn và mục đích thu chi",
      )}
      icon={<ListChecks className="h-4 w-4" />}
      tabs={tabs}
      actions={
        state.canCreate ? (
          <V2Button size="sm" onClick={() => state.open(null, "edit")}>
            {t("v2.postingRules.create", "Thêm quy tắc")}
          </V2Button>
        ) : undefined
      }
      overlays={
        <>
          {state.drawer && (
            <PostingRuleDrawer
              open
              recordId={state.drawer.id}
              mode={state.drawer.mode}
              canUpdate={state.canUpdate}
              onClose={() => state.setDrawer(null)}
            />
          )}
          <V2ConfirmModal
            open={Boolean(state.deleteTarget)}
            title={t("v2.postingRules.delete.title", "Xác nhận xóa")}
            message={
              state.deleteTarget
                ? `${t("v2.postingRules.delete.message", "Xóa quy tắc")} ${state.labelOf(state.deleteTarget.scope, state.deleteTarget.classificationCode)}?`
                : ""
            }
            confirmLabel={t("v2.postingRules.actions.delete", "Xóa")}
            cancelLabel={t("v2.common.cancel", "Hủy")}
            variant="danger"
            isLoading={state.remove.isPending}
            onConfirm={() => {
              if (state.deleteTarget)
                state.remove.mutate(state.deleteTarget.id);
            }}
            onCancel={() => state.setDeleteTarget(null)}
            onOpenChange={(open) => !open && state.setDeleteTarget(null)}
          />
        </>
      }
    />
  );
}

export function PostingRulesPage() {
  return (
    <V2PermissionGate
      permission={{
        collection: V2ErpResource.ACCOUNTING_CONFIGS,
        action: V2ErpAction.READ,
      }}
    >
      <PostingRulesContent />
    </V2PermissionGate>
  );
}
