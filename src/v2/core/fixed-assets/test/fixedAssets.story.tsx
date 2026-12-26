import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fixedAssetsKeys } from "../api/fixedAssetsQueries";
import { defaultMonth } from "../domain/fixedAssets.rules";
import type { AssetCategory, AssetReport } from "../domain/fixedAssets.types";
import "../fixedAssets.locale";
import { assetDetail, countDetail, runPreview } from "./fixedAssets.data";

export const sampleCategory: AssetCategory = {
  id: "c1",
  code: "MMTB",
  name: "Máy móc",
  assetClass: "FIXED_ASSET",
  defaultMonths: 60,
  thresholdAmount: 30_000_000,
  accumulatedAccountId: null,
  expenseAccountId: null,
  note: null,
  isActive: true,
};

const report: AssetReport = { rows: [], expenses: [], ledger: [] };
const branches = [
  { value: "pq", label: "PQ - Phổ Quang" },
  { value: "dt", label: "DT - Đào Trí" },
];

const client = () => {
  const c = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  const month = defaultMonth();
  c.setQueryData(fixedAssetsKeys.asset("a1"), assetDetail());
  c.setQueryData(fixedAssetsKeys.run(month), runPreview());
  c.setQueryData(fixedAssetsKeys.report(month, month), report);
  c.setQueryData(fixedAssetsKeys.count("k1"), countDetail());
  for (const every of [true, false])
    c.setQueryData([...fixedAssetsKeys.all, "branches", every], branches);
  return c;
};

/** Nạp sẵn dữ liệu mẫu vào cache để story không gọi API. */
export function AssetStoryData({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(client);
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
