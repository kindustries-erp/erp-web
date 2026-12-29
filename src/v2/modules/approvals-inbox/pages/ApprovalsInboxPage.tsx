import * as React from "react";
import { ClipboardCheck } from "lucide-react";
import {
  V2ModulePage,
  V2ModulePageTabVariant,
  type V2ModuleTab,
} from "@/v2/shared/components";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import type { ApprovalInboxRow } from "../api/approvalsInbox.dto";
import { useApprovalsInboxQuery } from "../api/queries/useApprovalsInboxQuery";
import "../approvalsInbox.locale";
import { useApprovalsInboxPage } from "./ApprovalsInboxPage.hook";
import type { ApprovalsInboxPageProps } from "./ApprovalsInboxPage.type";

const TABLE_ID = "v2-approvals-inbox";

/** Hộp "Chờ tôi duyệt": liệt kê chứng từ chờ duyệt, bấm dòng để mở chứng từ ở trang gốc. */
export const ApprovalsInboxPage: React.FC<ApprovalsInboxPageProps> = (
  props,
) => {
  const state = useApprovalsInboxPage(props);
  const { t, branchId, columns, onListError, truncatedNote, openRow } = state;

  const tabs = React.useMemo<V2ModuleTab<ApprovalInboxRow>[]>(
    () =>
      state.tabDefs.map((tab) => ({
        key: tab.key,
        label: tab.label,
        badgeCount: tab.count,
        kind: "list",
        table: {
          tableId: TABLE_ID,
          columns,
          getRowKey: (row) => `${row.docType}:${row.id}`,
          mode: "server",
          onRowClick: openRow,
          preferencesStorage: v2ColumnPreferencesStorage,
          viewPresetStorage: v2ViewPresetStorage,
          emptyLabel: t("v2.approvalsInbox.empty"),
          toolbar: { enableFullscreen: true },
        },
        useData: (query) => {
          const result = useApprovalsInboxQuery(
            {
              page: query.page,
              pageSize: query.pageSize,
              docType: tab.docType,
              branchId,
            },
            onListError,
          );
          const extra = result.data?.extra;
          return {
            items: result.data?.items ?? [],
            total: result.data?.total ?? 0,
            loading: result.isFetching,
            refetch: () => void result.refetch(),
            note: extra
              ? truncatedNote(extra.truncatedTypes, extra.sourceLimit)
              : undefined,
          };
        },
      })),
    [state.tabDefs, columns, openRow, t, branchId, onListError, truncatedNote],
  );

  return (
    <V2ModulePage<ApprovalInboxRow>
      title={t("v2.approvalsInbox.title")}
      description={t("v2.approvalsInbox.description")}
      icon={<ClipboardCheck className="h-4 w-4" />}
      tabVariant={V2ModulePageTabVariant.PAGE}
      tabs={tabs}
      onRefresh={state.refreshCount}
    />
  );
};
