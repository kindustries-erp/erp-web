import {
  journalEntriesV2Api,
  useJournalEntriesQuery,
  type JournalEntry,
  type JournalStatus,
} from "@/v2/core/journal-entries";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import type { useJournalEntriesPage } from "./JournalEntriesPage.hook";

const TABS: { key: string; fallback: string; status?: JournalStatus }[] = [
  { key: "pending", fallback: "Chờ duyệt", status: "PENDING" },
  { key: "posted", fallback: "Đã ghi sổ", status: "POSTED" },
  { key: "all", fallback: "Tất cả" },
];

export const buildJournalEntryTabs = (
  state: ReturnType<typeof useJournalEntriesPage>,
): V2ModuleTab<JournalEntry>[] =>
  TABS.map(({ key, fallback, status }) => ({
    key,
    label: state.t(`v2.journalEntries.tabs.${key}`, fallback),
    kind: "list",
    table: {
      tableId: "v2-journal-entries-table",
      columns: state.columns,
      getRowKey: (row) => row.id,
      mode: "server",
      fetchOptions: (params) => journalEntriesV2Api.columnOptions(params),
      rowActions: state.rowActions,
      enableRowSelection: status === "PENDING" && state.canApprove,
      selectedKeys: state.selected,
      onSelectionChange: state.setSelected,
      preferencesStorage: v2ColumnPreferencesStorage,
      viewPresetStorage: v2ViewPresetStorage,
      emptyLabel: state.t("v2.journalEntries.empty", "Không có dữ liệu"),
      toolbar: { search: {}, filterPanel: {}, enableFullscreen: true },
    },
    useData: (query) =>
      useJournalEntriesQuery(query, status, state.onListError),
  }));
