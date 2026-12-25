import { BookOpen } from "lucide-react";
import {
  JournalEntryDrawer,
  JournalFlowDialogs,
  JournalSyncModal,
  type JournalEntry,
} from "@/v2/core/journal-entries";
import { V2PermissionGate } from "@/v2/shared/components";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2ModulePage } from "@/v2/shared/components/templates/v2-module-page";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useJournalEntriesPage } from "./JournalEntriesPage.hook";
import { buildJournalEntryTabs } from "./JournalEntriesPage.tabs";

function JournalEntriesContent() {
  const state = useJournalEntriesPage();
  const { t, flow, selected } = state;

  return (
    <V2ModulePage<JournalEntry>
      title={t("v2.journalEntries.title", "Nhật ký chung (v2)")}
      description={t(
        "v2.journalEntries.description",
        "Bút toán chờ duyệt và đã ghi sổ",
      )}
      icon={<BookOpen className="h-4 w-4" />}
      tabs={buildJournalEntryTabs(state)}
      onTabChange={() => state.setSelected([])}
      actions={
        <>
          {state.canApprove && selected.length > 0 && (
            <V2Button size="sm" onClick={() => flow.askApprove(selected)}>
              {t("v2.journalEntries.approveSelected", "Duyệt đã chọn")} (
              {selected.length})
            </V2Button>
          )}
          {state.canCreate && (
            <V2Button
              size="sm"
              variant="outline"
              onClick={() => state.setSyncOpen(true)}
            >
              {t("v2.journalEntries.create", "Tạo bút toán")}
            </V2Button>
          )}
        </>
      }
      overlays={
        <>
          {state.detailId && (
            <JournalEntryDrawer
              key={state.detailId}
              open
              entryId={state.detailId}
              canUpdate={state.canUpdate}
              canApprove={state.canApprove}
              canReject={state.canReject}
              canDelete={state.canDelete}
              onApprove={(entry) => flow.askApprove([entry.id])}
              onReject={(entry) => flow.ask("reject", entry.id)}
              onCancelEntry={(entry) => flow.ask("cancel", entry.id)}
              onRemove={(entry) => flow.ask("remove", entry.id)}
              onOpenEntry={state.setDetailId}
              onClose={() => state.setDetailId(null)}
            />
          )}
          <JournalSyncModal
            open={state.syncOpen}
            onClose={() => state.setSyncOpen(false)}
          />
          <JournalFlowDialogs flow={flow} />
        </>
      }
    />
  );
}

export function JournalEntriesPage() {
  return (
    <V2PermissionGate
      permission={{
        collection: V2ErpResource.JOURNAL_ENTRIES,
        action: V2ErpAction.READ,
      }}
    >
      <JournalEntriesContent />
    </V2PermissionGate>
  );
}
