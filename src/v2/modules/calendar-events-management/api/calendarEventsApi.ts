import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  CalendarEventItem,
  CreateCalendarEventInput,
  QueryCalendarEventsParams,
  UpdateCalendarEventInput,
} from "../types/calendarEvent.type";

const BASE = "/api/v2/calendar-events-management";

interface ListResponse {
  items: CalendarEventItem[];
}

interface ItemResponse {
  data: CalendarEventItem;
}

export const calendarEventsApi = {
  list: async (
    params: QueryCalendarEventsParams,
  ): Promise<CalendarEventItem[]> => {
    const { data } = await v2HttpClient.get<ListResponse>(BASE, { params });
    return data.items ?? [];
  },

  get: async (id: string): Promise<CalendarEventItem> => {
    const { data } = await v2HttpClient.get<ItemResponse>(`${BASE}/${id}`);
    return data.data;
  },

  create: async (
    payload: CreateCalendarEventInput,
  ): Promise<CalendarEventItem> => {
    const { data } = await v2HttpClient.post<ItemResponse>(BASE, payload);
    return data.data;
  },

  update: async (
    id: string,
    payload: UpdateCalendarEventInput,
  ): Promise<CalendarEventItem> => {
    const { data } = await v2HttpClient.patch<ItemResponse>(
      `${BASE}/${id}`,
      payload,
    );
    return data.data;
  },

  remove: async (id: string): Promise<void> => {
    await v2HttpClient.delete(`${BASE}/${id}`);
  },
};

export function getCalendarEventAttachmentsBasePath(eventId: string): string {
  return `${BASE}/${eventId}/attachments`;
}
