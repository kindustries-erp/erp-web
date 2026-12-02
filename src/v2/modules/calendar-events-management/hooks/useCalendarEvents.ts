import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createV2OwnerFilesApi } from "@/v2/shared/files";
import {
  calendarEventsApi,
  getCalendarEventAttachmentsBasePath,
} from "../api/calendarEventsApi";
import type {
  CreateCalendarEventInput,
  QueryCalendarEventsParams,
  UpdateCalendarEventInput,
} from "../types/calendarEvent.type";

export const calendarEventsKeys = {
  all: ["v2", "calendar-events-management"] as const,
  month: (from: string, to: string) =>
    ["v2", "calendar-events-management", "month", from, to] as const,
};

export function useCalendarEventsQuery(
  params: QueryCalendarEventsParams,
  enabled = true,
) {
  return useQuery({
    queryKey: calendarEventsKeys.month(params.from ?? "", params.to ?? ""),
    queryFn: () => calendarEventsApi.list(params),
    enabled,
    staleTime: 30_000,
  });
}

export function useCreateCalendarEventMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      input,
      pendingFiles,
    }: {
      input: CreateCalendarEventInput;
      pendingFiles?: File[];
    }) => {
      const created = await calendarEventsApi.create(input);
      let uploadFailed = false;
      if (pendingFiles && pendingFiles.length > 0) {
        try {
          const filesApi = createV2OwnerFilesApi(
            getCalendarEventAttachmentsBasePath(created.id),
          );
          await filesApi.upload(pendingFiles);
        } catch {
          uploadFailed = true;
        }
      }
      return { event: created, uploadFailed };
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: calendarEventsKeys.all });
    },
  });
}

export function useUpdateCalendarEventMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateCalendarEventInput;
    }) => calendarEventsApi.update(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: calendarEventsKeys.all });
    },
  });
}

export function useDeleteCalendarEventMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => calendarEventsApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: calendarEventsKeys.all });
    },
  });
}
