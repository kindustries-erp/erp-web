import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2PageBranchScopeStore } from "@/v2/shared/stores/useV2PageBranchScopeStore";
import { V2PageBranchScope } from "./V2PageBranchScope";

const hook = vi.hoisted(() => ({
  value: {
    scope: null as { id: string; label: string } | null,
    pending: false,
    invalid: null as "notFound" | "loadError" | null,
    retry: vi.fn(),
    locked: false,
    options: [] as { id: string; label: string }[],
    select: vi.fn(),
    clear: vi.fn(),
  },
}));
vi.mock("@/v2/shared/hooks/useV2PageBranchScope", () => ({
  useV2PageBranchScope: () => hook.value,
}));

const seenAtMount: (string | null)[] = [];
const Page = () => {
  const [first] = React.useState(
    () => useV2PageBranchScopeStore.getState().branchId,
  );
  React.useEffect(() => {
    seenAtMount.push(first);
  }, [first]);
  return <div data-testid="page" />;
};

const renderGate = (client = new QueryClient(), canViewCompany?: boolean) =>
  render(
    <QueryClientProvider client={client}>
      <V2PageBranchScope collection="invoices" canViewCompany={canViewCompany}>
        <Page />
      </V2PageBranchScope>
    </QueryClientProvider>,
  );

describe("V2PageBranchScope", () => {
  beforeEach(() => {
    useV2PageBranchScopeStore.setState({ branchId: null });
    seenAtMount.length = 0;
    hook.value = {
      scope: null,
      pending: false,
      invalid: null,
      retry: vi.fn(),
      locked: false,
      options: [],
      select: vi.fn(),
      clear: vi.fn(),
    };
  });

  it("không khóa chi nhánh thì hiện trang ngay, không có dải báo", () => {
    renderGate();
    expect(screen.getByTestId("page")).toBeInTheDocument();
    expect(screen.queryByTestId("v2-page-branch-scope")).toBeNull();
  });

  it("áp chi nhánh vào store và bỏ cache cũ trước khi hiện trang", async () => {
    hook.value.scope = { id: "id-dt", label: "ĐT · Đào Trí" };
    const client = new QueryClient();
    client.setQueryData(["invoices"], { stale: true });
    renderGate(client);
    await waitFor(() => expect(screen.getByTestId("page")).toBeInTheDocument());
    expect(useV2PageBranchScopeStore.getState().branchId).toBe("id-dt");
    expect(seenAtMount).toEqual(["id-dt"]);
    expect(client.getQueryData(["invoices"])).toBeUndefined();
    expect(screen.getByTestId("v2-page-branch-scope")).toHaveTextContent(
      "ĐT · Đào Trí",
    );
  });

  it("rời trang chi nhánh thì trả store về toàn công ty", async () => {
    useV2PageBranchScopeStore.setState({ branchId: "id-dt" });
    renderGate();
    await waitFor(() => expect(screen.getByTestId("page")).toBeInTheDocument());
    expect(useV2PageBranchScopeStore.getState().branchId).toBeNull();
  });

  it("đang chờ danh sách chi nhánh thì chưa hiện trang", () => {
    hook.value.pending = true;
    renderGate();
    expect(screen.queryByTestId("page")).toBeNull();
  });

  it("?branch= không đọc được thì báo lỗi và không dựng trang", () => {
    hook.value.invalid = "notFound";
    const { unmount } = renderGate();
    expect(
      screen.getByTestId("v2-page-branch-scope-invalid"),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("page")).toBeNull();
    expect(seenAtMount).toEqual([]);
    unmount();
    hook.value.invalid = "loadError";
    renderGate();
    fireEvent.click(screen.getByRole("button"));
    expect(hook.value.retry).toHaveBeenCalled();
  });

  it("nút về toàn công ty chỉ có khi không bị giới hạn theo quyền", async () => {
    hook.value.scope = { id: "id-dt", label: "ĐT · Đào Trí" };
    const { unmount } = renderGate();
    fireEvent.click(await screen.findByTestId("v2-page-branch-scope-clear"));
    expect(hook.value.clear).toHaveBeenCalled();
    unmount();
    hook.value = { ...hook.value, locked: true };
    renderGate();
    await screen.findByTestId("v2-page-branch-scope");
    expect(screen.queryByTestId("v2-page-branch-scope-clear")).toBeNull();
  });

  it("không mở được bản toàn công ty thì không có nút về, dù quyền không giới hạn chi nhánh", async () => {
    hook.value.scope = { id: "id-dt", label: "ĐT · Đào Trí" };
    renderGate(new QueryClient(), false);
    await screen.findByTestId("v2-page-branch-scope");
    expect(screen.queryByTestId("v2-page-branch-scope-clear")).toBeNull();
  });

  it("người được cấp nhiều chi nhánh đổi chi nhánh ngay trên dải báo", async () => {
    hook.value = {
      ...hook.value,
      locked: true,
      scope: { id: "id-dt", label: "ĐT · Đào Trí" },
      options: [
        { id: "id-dt", label: "ĐT · Đào Trí" },
        { id: "id-lvl", label: "LVL · Lê Văn Lương" },
      ],
    };
    renderGate();
    await screen.findByTestId("v2-page-branch-scope-switch");
    expect(
      screen.getByRole("button", { name: "ĐT · Đào Trí" }),
    ).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "LVL · Lê Văn Lương" }));
    expect(hook.value.select).toHaveBeenCalledWith("id-lvl");
  });
});
