import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GarageCashflowTab } from "./garageCashflowList.config";
import { GarageCashflowHeaderActions } from "./GarageCashflowListPage.actions.header";

const t = (key: string) => key.replace("v2.garageCashflow.actions.", "");

const setup = (
  over: Partial<React.ComponentProps<typeof GarageCashflowHeaderActions>> = {},
) => {
  const openCreate = vi.fn();
  const openExport = vi.fn();
  const view = render(
    <GarageCashflowHeaderActions
      t={t}
      activeTab={GarageCashflowTab.VOUCHERS}
      canCreate
      openCreate={openCreate}
      openExport={openExport}
      {...over}
    />,
  );
  return { openCreate, openExport, ...view };
};

describe("GarageCashflowHeaderActions", () => {
  it("nút chính tạo phiếu thu", () => {
    const { openCreate } = setup();
    fireEvent.click(screen.getByTestId("garage-cashflow-create"));
    expect(openCreate).toHaveBeenCalledWith("RECEIPT");
  });

  it("menu có tạo phiếu thu, tạo phiếu chi và xuất Excel", () => {
    const { openCreate, openExport } = setup();
    fireEvent.click(screen.getByTestId("garage-cashflow-create-menu"));
    fireEvent.click(screen.getByText("createPayment"));
    expect(openCreate).toHaveBeenCalledWith("PAYMENT");
    fireEvent.click(screen.getByTestId("garage-cashflow-create-menu"));
    fireEvent.click(screen.getByText("export"));
    expect(openExport).toHaveBeenCalled();
  });

  it("menu có nhãn nhóm Tạo phiếu / Tra cứu và tạo được phiếu dự thu, dự chi", () => {
    const { openCreate } = setup();
    fireEvent.click(screen.getByTestId("garage-cashflow-create-menu"));
    expect(screen.getByText("create")).toBeInTheDocument();
    expect(screen.getByText("groupLookup")).toBeInTheDocument();
    fireEvent.click(screen.getByText("createExpectedPayment"));
    expect(openCreate).toHaveBeenCalledWith("PAYMENT", true);
    fireEvent.click(screen.getByTestId("garage-cashflow-create-menu"));
    fireEvent.click(screen.getByText("createExpectedReceipt"));
    expect(openCreate).toHaveBeenCalledWith("RECEIPT", true);
  });

  it("tab Tổng quan: không quyền tạo vẫn có menu với mục tầng ghép gắn vào", () => {
    const onClick = vi.fn();
    setup({
      activeTab: GarageCashflowTab.OVERVIEW,
      canCreate: false,
      lookupItems: [{ key: "reconcile", label: "reconcile", onClick }],
    });
    fireEvent.click(screen.getByTestId("garage-cashflow-actions-menu"));
    expect(screen.queryByText("export")).toBeNull();
    fireEvent.click(screen.getByText("reconcile"));
    expect(onClick).toHaveBeenCalled();
  });

  it("tab Phiếu thu chi: mục tầng ghép nằm sau Xuất Excel", () => {
    setup({ lookupItems: [{ key: "reconcile", label: "reconcile" }] });
    fireEvent.click(screen.getByTestId("garage-cashflow-create-menu"));
    expect(screen.getByText("export")).toBeInTheDocument();
    expect(screen.getByText("reconcile")).toBeInTheDocument();
  });

  it("tab Tổng quan: menu không có Xuất Excel", () => {
    setup({ activeTab: GarageCashflowTab.OVERVIEW });
    fireEvent.click(screen.getByTestId("garage-cashflow-create-menu"));
    expect(screen.getByText("createPayment")).toBeInTheDocument();
    expect(screen.queryByText("export")).toBeNull();
  });

  it("không có quyền tạo: chỉ còn nút menu Thao tác chứa Xuất Excel", () => {
    const { openExport } = setup({ canCreate: false });
    expect(screen.queryByTestId("garage-cashflow-create")).toBeNull();
    fireEvent.click(screen.getByTestId("garage-cashflow-actions-menu"));
    expect(screen.queryByText("createReceipt")).toBeNull();
    fireEvent.click(screen.getByText("export"));
    expect(openExport).toHaveBeenCalled();
  });

  it("không quyền tạo và ở tab Tổng quan: không hiện gì", () => {
    const { container } = setup({
      canCreate: false,
      activeTab: GarageCashflowTab.OVERVIEW,
    });
    expect(container).toBeEmptyDOMElement();
  });
});
