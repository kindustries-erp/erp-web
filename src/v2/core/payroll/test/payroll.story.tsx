import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { payrollKeys } from "../api/payrollQueries";
import { settlementKeys } from "../api/settlementQueries";
import "../payroll.locale";
import {
  PERIOD,
  sampleMyPayslip,
  samplePayments,
  sampleProfiles,
  sampleSetting,
  sampleSheet,
  sampleSlip,
  sampleSummary,
} from "./payroll.data";

const client = () => {
  const c = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  c.setQueryData(payrollKeys.sheet(PERIOD, "dt"), sampleSheet());
  c.setQueryData(
    payrollKeys.summary({ from: PERIOD, to: PERIOD, groupBy: "BRANCH" }),
    sampleSummary(),
  );
  c.setQueryData(payrollKeys.profiles(PERIOD, "dt"), sampleProfiles());
  c.setQueryData(payrollKeys.history("nv1"), [sampleProfiles()[0].profile]);
  c.setQueryData(payrollKeys.settings(), [sampleSetting()]);
  c.setQueryData(settlementKeys.slips(PERIOD, "dt"), [sampleSlip()]);
  c.setQueryData(
    settlementKeys.payments(PERIOD, "dt", false),
    samplePayments(),
  );
  c.setQueryData(settlementKeys.mine(), {
    linked: true,
    slips: [sampleMyPayslip()],
  });
  return c;
};

/** Nạp sẵn số liệu lương mẫu vào cache để story không gọi API. */
export function PayrollStoryData({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(client);
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
