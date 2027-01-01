import type { VatRateSetting } from "@/v2/core/vat-rates";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

const BASE = "/api/v2/vat-rate-settings";

export type VatRateInput = Pick<VatRateSetting, "rate" | "effectiveFrom">;

export const vatRateSettingsApi = {
  list: async (): Promise<VatRateSetting[]> =>
    (await v2HttpClient.get<{ data: VatRateSetting[] }>(BASE)).data.data,
  create: (input: VatRateInput) => v2HttpClient.post(BASE, input),
  update: (id: string, input: VatRateInput) =>
    v2HttpClient.patch(`${BASE}/${id}`, input),
  remove: (id: string) => v2HttpClient.delete(`${BASE}/${id}`),
};
