import type { useJournalEntryDrawer } from "./JournalEntryDrawer.hook";
import { isPairPosted, pairFollowers } from "../domain/journalPair";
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
  // Bút toán cặp cùng trạng thái được xử lý cùng lúc, nên nút nói rõ là cả cặp
  const both = pairFollowers(entry).length > 0;
  const label = (action: string, single: string, pair: string) =>
    both
      ? t(`v2.journalEntries.pair.${action}`, pair)
      : t(`v2.journalEntries.actions.${action}`, single);
  const blockedReason = isPairPosted(entry)
    ? t(
        "v2.journalEntries.pair.posted",
        "Bút toán ở sổ còn lại đã ghi sổ, hãy hủy bút toán đó trước",
      )
    : undefined;
  const blocked = {
    disabled: Boolean(blockedReason),
    disabledReason: blockedReason,
  };
  return [
    close,
    ...(pending && props.canDelete
      ? [
          {
            label: label("remove", "Xóa", "Xóa cả cặp"),
            onClick: () => props.onRemove(entry),
            variant: "outline" as const,
            ...blocked,
          },
        ]
      : []),
    ...(pending && props.canReject
      ? [
          {
            label: label("reject", "Từ chối", "Từ chối cả cặp"),
            onClick: () => props.onReject(entry),
            variant: "outline" as const,
            ...blocked,
          },
        ]
      : []),
    ...(pending && props.canApprove
      ? [
          {
            label: label("approve", "Duyệt", "Duyệt cả cặp"),
            onClick: () => props.onApprove(entry),
            primary: true,
          },
        ]
      : []),
    ...(entry.status === "POSTED" && props.canApprove
      ? [
          {
            label: label("cancel", "Hủy bút toán", "Hủy cả cặp"),
            onClick: () => props.onCancelEntry(entry),
            variant: "outline" as const,
          },
        ]
      : []),
  ];
}
