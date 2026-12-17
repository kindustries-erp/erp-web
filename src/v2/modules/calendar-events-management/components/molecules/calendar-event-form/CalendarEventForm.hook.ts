import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  CalendarEventColorToken,
  type CalendarEventItem,
  type CreateCalendarEventInput,
} from "../../../types/calendarEvent.type";

const toDateInput = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const toTimeInput = (d: Date): string =>
  `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

export function useCalendarEventForm(
  initialDate: Date,
  editingEvent: CalendarEventItem | null | undefined,
  onSubmit: (input: CreateCalendarEventInput, pendingFiles: File[]) => void,
) {
  const { t } = useV2Translation();
  const [title, setTitle] = React.useState(editingEvent?.title ?? "");
  const [dateStr, setDateStr] = React.useState(() =>
    toDateInput(editingEvent ? new Date(editingEvent.startAt) : initialDate),
  );
  const [isAllDay, setIsAllDay] = React.useState(
    editingEvent?.isAllDay ?? false,
  );
  const [startTime, setStartTime] = React.useState(() =>
    editingEvent ? toTimeInput(new Date(editingEvent.startAt)) : "09:00",
  );
  const [endTime, setEndTime] = React.useState(() =>
    editingEvent?.endAt ? toTimeInput(new Date(editingEvent.endAt)) : "10:00",
  );
  const [colorToken, setColorToken] = React.useState<CalendarEventColorToken>(
    editingEvent?.colorToken ?? CalendarEventColorToken.TEAL,
  );
  const [description, setDescription] = React.useState(
    editingEvent?.description ?? "",
  );
  const [pendingFiles, setPendingFiles] = React.useState<File[]>([]);
  const [titleError, setTitleError] = React.useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError(
        t(
          "v2.calendarEvents.form.titleRequired",
          "Vui lòng nhập tiêu đề sự kiện",
        ),
      );
      return;
    }
    const startIso = isAllDay
      ? new Date(`${dateStr}T00:00:00`).toISOString()
      : new Date(`${dateStr}T${startTime || "09:00"}:00`).toISOString();
    const endIso =
      !isAllDay && endTime
        ? new Date(`${dateStr}T${endTime}:00`).toISOString()
        : null;

    onSubmit(
      {
        title: title.trim(),
        description: description.trim() || null,
        startAt: startIso,
        endAt: endIso,
        isAllDay,
        colorToken,
      },
      pendingFiles,
    );
  };

  return {
    t,
    title,
    setTitle,
    dateStr,
    setDateStr,
    isAllDay,
    setIsAllDay,
    startTime,
    setStartTime,
    endTime,
    setEndTime,
    colorToken,
    setColorToken,
    description,
    setDescription,
    pendingFiles,
    setPendingFiles,
    titleError,
    setTitleError,
    handleSubmit,
  };
}
