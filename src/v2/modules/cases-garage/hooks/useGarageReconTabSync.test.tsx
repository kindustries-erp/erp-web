import type * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { casesKeys } from "../api/queries/casesKeys";
import {
  announceGarageReconApplied,
  useGarageReconTabSync,
} from "./useGarageReconTabSync";

it("tab khác ghi xong thì lịch sử đối soát của tab này được lấy lại", async () => {
  const client = new QueryClient();
  const key = [...casesKeys.all, "reconciliation", null, 1];
  client.setQueryData(key, { items: [] });
  renderHook(() => useGarageReconTabSync(), {
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  expect(client.getQueryState(key)?.isInvalidated).toBe(false);
  announceGarageReconApplied();
  await waitFor(() =>
    expect(client.getQueryState(key)?.isInvalidated).toBe(true),
  );
});
