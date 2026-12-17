import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { customerCareKeys } from "../api/customerCareKeys";
import type { ZaloConnectionInfo } from "../domain/customerCare";
import { currentCareMonth } from "../domain/customerCareRules";
import {
  careConnectionOk,
  careMonthlyReport,
  careRecipients,
  careSettings,
} from "./customerCare.fixtures";

/** QueryClient nạp sẵn dữ liệu mẫu; không refetch để story và test không gọi API thật. */
export function createCareStoryClient(
  connection: ZaloConnectionInfo = careConnectionOk,
) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: Infinity, refetchInterval: false },
      mutations: { retry: false },
    },
  });
  const month = currentCareMonth();
  client.setQueryData(customerCareKeys.settings(), careSettings);
  client.setQueryData(customerCareKeys.connection(), connection);
  client.setQueryData(customerCareKeys.recipients(), careRecipients);
  client.setQueryData(customerCareKeys.report(month), careMonthlyReport(month));
  return client;
}

/** Bọc story/test của họ customer-care-garage bằng QueryClient đã nạp dữ liệu mẫu. */
export function CareStoryProvider({
  connection,
  children,
}: {
  connection?: ZaloConnectionInfo;
  children: React.ReactNode;
}) {
  const [client] = React.useState(() => createCareStoryClient(connection));
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
