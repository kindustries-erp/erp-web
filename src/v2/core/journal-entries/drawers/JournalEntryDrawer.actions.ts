import type { useJournalEntryDrawer } from "./JournalEntryDrawer.hook";
import type { JournalEntryDrawerProps } from "./JournalEntryDrawer.hook";

type DrawerState = ReturnType<typeof useJournalEntryDrawer>;

/** Nút chân drawer theo trạng thái bút toán và quyền */
export function journalDrawerActions(
  state: DrawerState,
  props: JournalEntryDrawerProps,
) {
  const { t, entry } = state;
  if (!state.viewing) {
    return [
      {
        label: t("v2.common.cancel", "Hủy"),
        onClick: state.cancelEdit,
        variant: "outline" as const,
        disabled: state.saving,
      },
      {
        label: t("v2.common.save", "Lưu"),
        onClick: state.submit,
        primary: true,
        loading: state.saving,
        disabled: state.saving || state.loading,
      },
    ];
  }
  const close = {
    label: t("v2.common.close", "Đóng"),
    onClick: props.onClose,
    variant: "outline" as const,
  };
  if (!entry) return [close];
  const pending = entry.status === "PENDING";
  return [
    close,
    ...(pending && props.canDelete
      ? [
          {
            label: t("v2.journalEntries.actions.remove", "Xóa"),
            onClick: () => props.onRemove(entry),
            variant: "outline" as const,
          },
        ]
      : []),
    ...(pending && props.canReject
      ? [
          {
            label: t("v2.journalEntries.actions.reject", "Từ chối"),
            onClick: () => props.onReject(entry),
            variant: "outline" as const,
          },
        ]
      : []),
    ...(pending && props.canApprove
      ? [
          {
            label: t("v2.journalEntries.actions.approve", "Duyệt"),
            onClick: () => props.onApprove(entry),
            primary: true,
          },
        ]
      : []),
    ...(entry.status === "POSTED" && props.canApprove
      ? [
          {
            label: t("v2.journalEntries.actions.cancel", "Hủy bút toán"),
            onClick: () => props.onCancelEntry(entry),
            variant: "outline" as const,
          },
        ]
      : []),
  ];
}
