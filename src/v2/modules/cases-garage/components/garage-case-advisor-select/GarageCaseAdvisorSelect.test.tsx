import type * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import { caseAdvisorApi } from "../../api/caseAdvisorApi";
import { GarageCaseAdvisorSelect } from "./GarageCaseAdvisorSelect";

vi.mock("../../api/caseAdvisorApi", () => ({
  caseAdvisorApi: { list: vi.fn() },
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider
    client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
  >
    {children}
  </QueryClientProvider>
);

const renderSelect = (
  value: { code: string; name: string } | null,
  onChange = vi.fn(),
) => {
  render(
    <GarageCaseAdvisorSelect
      label="Cố vấn dịch vụ"
      value={value}
      error={false}
      disabled={false}
      onChange={onChange}
    />,
    { wrapper },
  );
  return onChange;
};

describe("GarageCaseAdvisorSelect", () => {
  beforeEach(() => {
    vi.spyOn(viewportHook, "useViewport").mockReturnValue({
      width: 1280,
      height: 800,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });
    vi.mocked(caseAdvisorApi.list).mockResolvedValue([
      { code: "NV001", name: "Trần Cố Vấn", jobTitle: "Cố vấn" },
      { code: "NV002", name: "Lê Kỹ Thuật", jobTitle: null },
    ]);
  });
  afterEach(() => vi.restoreAllMocks());

  it("hiện cố vấn đang chọn kể cả khi chưa có trong danh sách", () => {
    renderSelect({ code: "", name: "admin@liouni.com" });
    expect(screen.getByRole("combobox")).toHaveTextContent("admin@liouni.com");
  });

  it("chọn nhân viên từ danh sách thì trả về mã và tên", async () => {
    const onChange = renderSelect(null);
    fireEvent.click(screen.getByRole("combobox"));
    await waitFor(() =>
      expect(
        screen.getByRole("option", { name: /Lê Kỹ Thuật/ }),
      ).toBeInTheDocument(),
    );
    fireEvent.click(screen.getByRole("option", { name: /Lê Kỹ Thuật/ }));
    expect(onChange).toHaveBeenCalledWith({
      code: "NV002",
      name: "Lê Kỹ Thuật",
    });
    expect(caseAdvisorApi.list).toHaveBeenCalledWith("");
  });
});
