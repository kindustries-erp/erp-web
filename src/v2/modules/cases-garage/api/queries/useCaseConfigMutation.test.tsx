import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { casesApi } from "../casesApi";
import { casesDashboardKeys } from "./casesDashboardKeys";
import { casesKeys } from "./casesKeys";
import { useCaseConfigMutation } from "./useCaseConfigMutation";

vi.mock("../casesApi", () => ({ casesApi: { updateConfig: vi.fn() } }));

const setup = () => {
  const client = new QueryClient();
  const invalidate = vi.spyOn(client, "invalidateQueries");
  const onSuccess = vi.fn();
  const onError = vi.fn();
  const hook = renderHook(() => useCaseConfigMutation({ onSuccess, onError }), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  return { ...hook, invalidate, onSuccess, onError };
};

describe("useCaseConfigMutation", () => {
  beforeEach(() => {
    vi.mocked(casesApi.updateConfig).mockReset();
  });

  it("đánh dấu đúng từng phiếu đang lưu, xong thì tải lại danh sách và dashboard", async () => {
    const resolvers: Array<() => void> = [];
    vi.mocked(casesApi.updateConfig).mockImplementation(
      () =>
        new Promise((resolve) => resolvers.push(() => resolve({} as never))),
    );
    const { result, invalidate, onSuccess } = setup();

    act(() => {
      result.current.save({ id: "a", payload: { excludeFromDebt: true } });
      result.current.save({ id: "b", payload: { categoryId: null } });
    });
    await waitFor(() => expect(resolvers).toHaveLength(2));
    expect(result.current.isSaving("a")).toBe(true);
    expect(result.current.isSaving("b")).toBe(true);

    await act(async () => resolvers[0]());
    await waitFor(() => expect(result.current.isSaving("a")).toBe(false));
    expect(result.current.isSaving("b")).toBe(true);
    expect(casesApi.updateConfig).toHaveBeenCalledWith("a", {
      excludeFromDebt: true,
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: casesKeys.all });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: casesDashboardKeys.all,
    });
    expect(onSuccess).toHaveBeenCalled();

    await act(async () => resolvers[1]());
    await waitFor(() => expect(result.current.isSaving("b")).toBe(false));
  });

  it("lỗi thì báo và bỏ trạng thái đang lưu", async () => {
    vi.mocked(casesApi.updateConfig).mockRejectedValue(new Error("403"));
    const { result, onError, onSuccess } = setup();

    act(() => result.current.save({ id: "a", payload: {} }));

    await waitFor(() => expect(onError).toHaveBeenCalled());
    await waitFor(() => expect(result.current.isSaving("a")).toBe(false));
    expect(onSuccess).not.toHaveBeenCalled();
  });
});
