import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { insuranceKeys } from "../api/insuranceQueries";
import "../socialInsurance.locale";
import { PERIOD, sampleSheet } from "./insurance.data";

const client = () => {
  const c = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  c.setQueryData(insuranceKeys.sheet(PERIOD, "dt"), sampleSheet());
  return c;
};

/** Nạp sẵn số liệu BHXH mẫu vào cache để story không gọi API. */
export function InsuranceStoryData({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = React.useState(client);
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
