import * as React from "react";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  useCalendarEventsQuery,
  useCreateCalendarEventMutation,
  useDeleteCalendarEventMutation,
  useUpdateCalendarEventMutation,
} from "../../../hooks/useCalendarEvents";
import type {
  CalendarEventItem,
  CreateCalendarEventInput,
} from "../../../types/calendarEvent.type";

export type CalendarPopoverViewMode = "list" | "detail" | "form";

const isSameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export function useCalendarPopoverWidget(open = true) {
  const { t } = useV2Translation();
  const [selectedDate, setSelectedDate] = React.useState<Date>(
    () => new Date(),
  );
  const [visibleMonth, setVisibleMonth] = React.useState<Date>(
    () => new Date(),
  );
  const [viewMode, setViewMode] =
    React.useState<CalendarPopoverViewMode>("list");
  const [activeEventId, setActiveEventId] = React.useState<string | null>(null);
  const [editingEvent, setEditingEvent] =
    React.useState<CalendarEventItem | null>(null);
  const [deleteTarget, setDeleteTarget] =
    React.useState<CalendarEventItem | null>(null);

  const canCreate = useV2HasPermission({
    collection: V2ErpResource.CALENDAR_EVENTS,
    action: V2ErpAction.CREATE,
  });
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.CALENDAR_EVENTS,
    action: V2ErpAction.UPDATE,
  });
  const canDelete = useV2HasPermission({
    collection: V2ErpResource.CALENDAR_EVENTS,
    action: V2ErpAction.DELETE,
  });

  const monthRange = React.useMemo(() => {
    const start = new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth(),
      1,
      0,
      0,
      0,
      0,
    );
    const end = new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth() + 1,
      0,
      23,
      59,
      59,
      999,
    );
    return { from: start.toISOString(), to: end.toISOString() };
  }, [visibleMonth]);

  const query = useCalendarEventsQuery(monthRange, open);
  const createMutation = useCreateCalendarEventMutation();
  const updateMutation = useUpdateCalendarEventMutation();
  const deleteMutation = useDeleteCalendarEventMutation();
  const events = React.useMemo(() => query.data ?? [], [query.data]);

  const dayEvents = React.useMemo(
    () => events.filter((ev) => isSameDay(new Date(ev.startAt), selectedDate)),
    [events, selectedDate],
  );

  const eventDates = React.useMemo(
    () => events.map((ev) => new Date(ev.startAt)),
    [events],
  );

  const activeEvent = React.useMemo(
    () => events.find((e) => e.id === activeEventId) ?? null,
    [events, activeEventId],
  );

  const toast = (
    variant: "success" | "destructive",
    title: string,
    description?: string,
  ) => useV2ToastStore.getState().showToast({ variant, title, description });

  const handleSelectDate = (date?: Date) => {
    if (!date) return;
    setSelectedDate(date);
    setViewMode("list");
    setActiveEventId(null);
    setEditingEvent(null);
  };

  const handleGoToday = () => {
    const today = new Date();
    setSelectedDate(today);
    setVisibleMonth(today);
    setViewMode("list");
  };

  const handleSubmitForm = async (
    input: CreateCalendarEventInput,
    pendingFiles: File[],
  ) => {
    try {
      if (editingEvent) {
        await updateMutation.mutateAsync({ id: editingEvent.id, input });
        toast(
          "success",
          t("v2.calendarEvents.updateSuccess", "Đã cập nhật sự kiện"),
        );
        setViewMode(activeEventId === editingEvent.id ? "detail" : "list");
        setEditingEvent(null);
        return;
      }
      const { event, uploadFailed } = await createMutation.mutateAsync({
        input,
        pendingFiles,
      });
      if (uploadFailed) {
        toast(
          "destructive",
          t(
            "v2.calendarEvents.uploadPendingError",
            "Đã tạo sự kiện nhưng chưa tải lên được một số tệp đính kèm",
          ),
        );
      } else {
        toast(
          "success",
          t("v2.calendarEvents.createSuccess", "Đã tạo sự kiện"),
        );
      }
      setSelectedDate(new Date(event.startAt));
      setVisibleMonth(new Date(event.startAt));
      setActiveEventId(event.id);
      setViewMode("detail");
    } catch (error) {
      const fallback = t(
        "v2.calendarEvents.saveError",
        "Không thể lưu sự kiện",
      );
      toast("destructive", fallback, extractV2ApiError(error, fallback));
    }
  };

  const handleToggleComplete = async (ev: CalendarEventItem) => {
    try {
      await updateMutation.mutateAsync({
        id: ev.id,
        input: { isCompleted: !ev.isCompleted },
      });
    } catch (error) {
      const fallback = t(
        "v2.calendarEvents.saveError",
        "Không thể lưu sự kiện",
      );
      toast("destructive", fallback, extractV2ApiError(error, fallback));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast("success", t("v2.calendarEvents.deleteSuccess", "Đã xóa sự kiện"));
      if (activeEventId === deleteTarget.id) {
        setActiveEventId(null);
        setViewMode("list");
      }
      setDeleteTarget(null);
    } catch (error) {
      const fallback = t(
        "v2.calendarEvents.saveError",
        "Không thể lưu sự kiện",
      );
      toast("destructive", fallback, extractV2ApiError(error, fallback));
    }
  };

  return {
    t,
    selectedDate,
    visibleMonth,
    setVisibleMonth,
    viewMode,
    setViewMode,
    events,
    dayEvents,
    eventDates,
    activeEvent,
    setActiveEventId,
    editingEvent,
    setEditingEvent,
    deleteTarget,
    setDeleteTarget,
    isLoading: query.isLoading,
    isSubmitting: createMutation.isPending || updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    canCreate,
    canUpdate,
    canDelete,
    handleSelectDate,
    handleGoToday,
    handleSubmitForm,
    handleToggleComplete,
    handleConfirmDelete,
  };
}
