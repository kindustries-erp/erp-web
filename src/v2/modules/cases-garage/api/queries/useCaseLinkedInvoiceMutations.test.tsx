import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { caseLinkedInvoicesApi } from "../caseLinkedInvoicesApi";
import { casesDashboardKeys } from "./casesDashboardKeys";
import { casesKeys } from "./casesKeys";
import { useCaseLinkedInvoiceMutations } from "./useCaseLinkedInvoiceMutations";

vi.mock("../caseLinkedInvoicesApi", () => ({
  caseLinkedInvoicesApi: { link: vi.fn(), unlink: vi.fn() },
}));

const links = vi.mocked(caseLinkedInvoicesApi);

function render<T>(hook: () => T) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  const view = renderHook(hook, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  return { ...view, invalidate };
}

const expectReloaded = (invalidate: ReturnType<typeof vi.fn>) => {
  expect(invalidate).toHaveBeenCalledWith({ queryKey: casesKeys.all });
  expect(invalidate).toHaveBeenCalledWith({
    queryKey: casesDashboardKeys.all,
  });
};

beforeEach(() => {
  for (const fn of [links.link, links.unlink]) {
    fn.mockReset().mockResolvedValue({} as never);
  }
});

describe("useCaseLinkedInvoiceMutations", () => {
  it("gắn trả kết quả (hóa đơn bỏ qua), gỡ theo id; mỗi lần tải lại", async () => {
    const result1 = {
      created: [],
      skippedInvoiceIds: ["i1"],
      excludeFromDebt: null,
    };
    links.link.mockResolvedValue(result1);
    const onLinked = vi.fn();
    const onUnlinked = vi.fn();
    const { result, invalidate } = render(() =>
      useCaseLinkedInvoiceMutations("c1", { onLinked, onUnlinked }),
    );

    act(() => result.current.link([{ invoiceId: "i1" }]));
    await waitFor(() => expect(onLinked).toHaveBeenCalledWith(result1));
    expect(links.link).toHaveBeenCalledWith("c1", [{ invoiceId: "i1" }]);

    act(() => result.current.unlink("l1"));
    await waitFor(() => expect(onUnlinked).toHaveBeenCalled());
    expect(links.unlink).toHaveBeenCalledWith("c1", "l1");
    expectReloaded(invalidate as never);
  });
});
