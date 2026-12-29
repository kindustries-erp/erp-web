import {
  DrawerConfirmCloseModal,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { JournalEntryFormSections } from "../components/organisms/journal-entry-form";
import { journalDrawerActions } from "./JournalEntryDrawer.actions";
import {
  useJournalEntryDrawer,
  type JournalEntryDrawerProps,
} from "./JournalEntryDrawer.hook";

export function JournalEntryDrawer(props: JournalEntryDrawerProps) {
  const state = useJournalEntryDrawer(props);
  const { t } = state;
  const editable = state.entry?.status === "PENDING" && props.canUpdate;

  return (
    <>
      <V2StandardDrawer
        id={`journalEntry-${props.entryId}`}
        open={props.open}
        onClose={props.onClose}
        mode={state.mode}
        onToggleEdit={
          state.viewing && editable ? () => state.setMode("edit") : undefined
        }
        onCancelEdit={state.viewing ? undefined : state.cancelEdit}
        title={
          state.viewing
            ? t("v2.journalEntries.detail", "Chi tiết bút toán")
            : t("v2.journalEntries.edit", "Sửa bút toán")
        }
        layout="1-column"
        size="lg"
        loading={state.loading}
        confirmOnClose={state.dirty && !state.viewing}
        actions={journalDrawerActions(state, props)}
      >
        <JournalEntryFormSections
          entry={state.entry}
          form={state.form}
          disabled={state.viewing}
          accounts={state.accounts}
          accountInfo={state.accountInfo}
          branchNames={state.branchNames}
          onOpenEntry={state.viewing ? props.onOpenEntry : undefined}
          errorMessage={
            state.error
              ? t(`v2.journalEntries.errors.${state.error}`, state.error)
              : ""
          }
          t={t}
          setForm={state.setForm}
        />
      </V2StandardDrawer>
      <DrawerConfirmCloseModal
        open={state.discardOpen}
        intent="cancelEdit"
        onConfirm={state.confirmDiscard}
        onCancel={state.cancelDiscard}
      />
    </>
  );
}
