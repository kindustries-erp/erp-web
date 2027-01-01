import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { payrollKeys } from "../api/payrollQueries";
import "../payroll.locale";
import {
  PERIOD,
  sampleProfiles,
  sampleSetting,
  sampleSheet,
} from "./payroll.data";

const client = () => {
  const c = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  c.setQueryData(payrollKeys.sheet(PERIOD, "dt"), sampleSheet());
  c.setQueryData(payrollKeys.profiles(PERIOD, "dt"), sampleProfiles());
  c.setQueryData(payrollKeys.history("nv1"), [sampleProfiles()[0].profile]);
  c.setQueryData(payrollKeys.settings(), [sampleSetting()]);
  return c;
};

/** Nạp sẵn số liệu lương mẫu vào cache để story không gọi API. */
export function PayrollStoryData({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(client);
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
