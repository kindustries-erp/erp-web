import * as React from "react";
import { MessageSquareText } from "lucide-react";
import {
  CareReportPanel,
  CareSettingsPanel,
  careKey,
  useCareFeedbacksQuery,
  useCareMessagesQuery,
  useCareOptOutsQuery,
  type CareFeedbackRow,
  type CareMessageRow,
  type CareOptOutRow,
} from "@/v2/core/customer-care-garage";
import type { V2ModuleTab } from "@/v2/shared/components";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { customerCareGarageConfig as cfg } from "../customerCareGarage.config";
import { buildCareRowActions } from "./CustomerCareGaragePage.actions";
import type { CustomerCareGaragePageState } from "./CustomerCareGaragePage.hook";

const TABLE_DEFAULTS = {
  getRowKey: (row: { id: string }) => row.id,
  mode: "server" as const,
  preferencesStorage: v2ColumnPreferencesStorage,
  viewPresetStorage: v2ViewPresetStorage,
};

/** Năm tab của trang: Cài đặt, Nhật ký tin, Đánh giá, Không nhận tin, Báo cáo tháng. */
export function buildCustomerCareTabs(
  s: CustomerCareGaragePageState,
): V2ModuleTab<any>[] {
  const { t } = s;
  const label = (key: string, fallback: string) =>
    t(careKey(`tabs.${key}`), fallback);
  const a = (key: string, fallback: string) =>
    t(careKey(`actions.${key}`), fallback);
  const empty = t(careKey("empty"), "Chưa có dữ liệu");

  const { feedbackActions, messageActions, optOutActions } =
    buildCareRowActions(s);

  const messages: V2ModuleTab<CareMessageRow> = {
    key: "messages",
    label: label("messages", "Nhật ký tin"),
    kind: "list",
    table: {
      ...TABLE_DEFAULTS,
      tableId: cfg.tableIds.messages,
      columns: s.columns.messages,
      emptyLabel: empty,
      rowActions: messageActions,
      toolbar: { search: {}, filterPanel: {}, enableFullscreen: true },
    },
    useData: (query) => useCareMessagesQuery(query, s.onListError),
  };

  const feedbacks: V2ModuleTab<CareFeedbackRow> = {
    key: "feedbacks",
    label: label("feedbacks", "Đánh giá"),
    kind: "list",
    table: {
      ...TABLE_DEFAULTS,
      tableId: cfg.tableIds.feedbacks,
      columns: s.columns.feedbacks,
      rowActions: feedbackActions,
      emptyLabel: empty,
      toolbar: { search: {}, filterPanel: {}, enableFullscreen: true },
    },
    useData: (query) => {
      const data = useCareFeedbacksQuery(query, s.onListError);
      const { openFromUrl } = s;
      React.useEffect(() => openFromUrl(data.items), [data.items, openFromUrl]);
      return data;
    },
  };

  const optOuts: V2ModuleTab<CareOptOutRow> = {
    key: "optOuts",
    label: label("optOuts", "Không nhận tin"),
    kind: "list",
    resetKey: s.optOutView,
    table: {
      ...TABLE_DEFAULTS,
      tableId: cfg.tableIds.optOuts,
      columns: s.columns.optOuts,
      rowActions: optOutActions,
      emptyLabel: empty,
      toolbar: {
        search: {},
        filterPanel: {},
        create: s.canCreate
          ? {
              label: a("addOptOut", "Thêm số không nhận tin"),
              onClick: () => s.setCreateOptOut(true),
            }
          : undefined,
        viewModes: {
          items: [
            { key: "active", label: a("activeOnly", "Đang hiệu lực") },
            { key: "all", label: a("showRevoked", "Hiện cả cờ đã gỡ") },
          ],
          activeKey: s.optOutView,
          onSelect: (key) => s.setOptOutView(key === "all" ? "all" : "active"),
        },
      },
    },
    useData: (query) =>
      useCareOptOutsQuery(query, s.optOutView === "all", s.onListError),
  };

  return [
    {
      key: "settings",
      label: label("settings", "Cài đặt"),
      kind: "dashboard",
      content: <CareSettingsPanel />,
    },
    messages,
    feedbacks,
    optOuts,
    {
      key: "report",
      label: label("report", "Báo cáo tháng"),
      kind: "dashboard",
      content: <CareReportPanel />,
    },
  ];
}

export const CUSTOMER_CARE_PAGE_ICON = (
  <MessageSquareText className="h-4 w-4" />
);
