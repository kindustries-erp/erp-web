import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { businessPartnerLinksApi } from "../../../api/businessPartnerLinksApi";
import { BusinessPartnerLinksSection } from "./BusinessPartnerLinksSection";

vi.mock("../../../api/businessPartnerLinksApi", () => ({
  businessPartnerLinksApi: {
    list: vi.fn(),
    create: vi.fn(),
    remove: vi.fn(),
    search: vi.fn(),
  },
}));

const api = vi.mocked(businessPartnerLinksApi);
const link = {
  id: "l1",
  linkType: "SAME_ENTITY",
  createdAt: "2026-12-24T00:00:00Z",
  partner: {
    id: "p2",
    code: "NCC-0002",
    name: "Công ty B",
    taxCode: "0312345678",
    partnerType: "VENDOR",
  },
};

const renderSection = (canUpdate = true) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <BusinessPartnerLinksSection partnerId="p1" canUpdate={canUpdate} />
    </QueryClientProvider>,
  );

describe("BusinessPartnerLinksSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.list.mockResolvedValue([link]);
    api.search.mockResolvedValue([]);
    api.remove.mockResolvedValue(undefined);
  });

  it("lists linked partners with the link type", async () => {
    renderSection();
    expect(await screen.findByText("Công ty B")).toBeInTheDocument();
    expect(screen.getByText("NCC-0002 · 0312345678")).toBeInTheDocument();
    expect(screen.getByText("Cùng một đối tượng")).toBeInTheDocument();
  });

  it("removes a link only after confirmation", async () => {
    renderSection();
    await screen.findByText("Công ty B");
    fireEvent.click(screen.getAllByRole("button", { name: "Gỡ liên kết" })[0]);
    expect(api.remove).not.toHaveBeenCalled();
    const buttons = screen.getAllByRole("button", { name: "Gỡ liên kết" });
    fireEvent.click(buttons[buttons.length - 1]);
    await waitFor(() => expect(api.remove).toHaveBeenCalledWith("p1", "l1"));
  });

  it("hides add and remove without update permission", async () => {
    renderSection(false);
    await screen.findByText("Công ty B");
    expect(
      screen.queryByRole("button", { name: "Thêm liên kết" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Gỡ liên kết" }),
    ).not.toBeInTheDocument();
  });

  it("shows the empty state when nothing is linked", async () => {
    api.list.mockResolvedValue([]);
    renderSection();
    expect(
      await screen.findByText("Chưa liên kết với đối tác nào"),
    ).toBeInTheDocument();
  });
});
