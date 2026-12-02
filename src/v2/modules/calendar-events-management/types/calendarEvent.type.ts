/** Nhãn màu phân loại sự kiện lịch (semantic tokens, không dùng blue-*) */
export enum CalendarEventColorToken {
  TEAL = "teal",
  AMBER = "amber",
  ROSE = "rose",
  EMERALD = "emerald",
  VIOLET = "violet",
  SLATE = "slate",
}

export interface CalendarEventItem {
  id: string;
  createdBy: string;
  createdByName: string | null;
  title: string;
  description: string | null;
  startAt: string;
  endAt: string | null;
  isAllDay: boolean;
  colorToken: CalendarEventColorToken;
  isCompleted: boolean;
  attachmentCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCalendarEventInput {
  title: string;
  description?: string | null;
  startAt: string;
  endAt?: string | null;
  isAllDay?: boolean;
  colorToken?: CalendarEventColorToken;
  isCompleted?: boolean;
}

export type UpdateCalendarEventInput = Partial<CreateCalendarEventInput>;

export interface QueryCalendarEventsParams {
  from?: string;
  to?: string;
}

export const CALENDAR_COLOR_STYLES: Record<
  CalendarEventColorToken,
  { dot: string; bar: string; badge: string }
> = {
  [CalendarEventColorToken.TEAL]: {
    dot: "bg-teal-500",
    bar: "bg-teal-500",
    badge: "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30",
  },
  [CalendarEventColorToken.AMBER]: {
    dot: "bg-amber-500",
    bar: "bg-amber-500",
    badge:
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  },
  [CalendarEventColorToken.ROSE]: {
    dot: "bg-rose-500",
    bar: "bg-rose-500",
    badge: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
  },
  [CalendarEventColorToken.EMERALD]: {
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
    badge:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  },
  [CalendarEventColorToken.VIOLET]: {
    dot: "bg-violet-500",
    bar: "bg-violet-500",
    badge:
      "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
  },
  [CalendarEventColorToken.SLATE]: {
    dot: "bg-muted-fg",
    bar: "bg-muted-fg",
    badge: "bg-muted text-muted-fg border-border",
  },
};
