import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { attendanceKeys } from "../api/attendanceQueries";
import "../attendance.locale";
import { PERIOD, sampleGrid } from "./attendance.data";

const client = () => {
  const c = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  c.setQueryData(attendanceKeys.grid(PERIOD, "dt"), sampleGrid());
  return c;
};

/** Nạp sẵn bảng công mẫu vào cache để story không gọi API. */
export function AttendanceStoryData({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = React.useState(client);
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
