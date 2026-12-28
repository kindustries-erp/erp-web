import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  createGarageVoucherDraft,
  GarageCaseVoucherDrawerForm,
} from "@/v2/core/cases-garage";
import {
  cashflowBranchFixture,
  withCashflowCache,
} from "../cashflow-management-drawer/cashflowManagementDrawer.fixtures";
import { emptyCashflowManualForm } from "../cashflow-manual-drawer/CashflowManualDrawer.helper";
import { CashflowVoucherFormMain } from "./CashflowVoucherForm";
import { CashflowVoucherFormParty } from "./CashflowVoucherForm.party";

const form = emptyCashflowManualForm("2026-12-10T10:30", "a1");
const base = { sourceType: "BANK" as const, form };

const renderMain = (
  props: Partial<React.ComponentProps<typeof CashflowVoucherFormMain>> = {},
) =>
  render(
    withCashflowCache(() => (
      <CashflowVoucherFormMain
        {...base}
        onChange={vi.fn()}
        accountOptions={[{ value: "a1", label: "TCB 1903" }]}
        branchOptions={cashflowBranchFixture}
        attachmentSlot={<span>files</span>}
        {...props}
      />
    )),
  );

/** Nhãn các ô của nhóm đầu và thứ tự các nhóm. */
const shape = (container: HTMLElement) => ({
  sections: Array.from(container.querySelectorAll("[data-section-key]")).map(
    (el) => el.getAttribute("data-section-key"),
  ),
  labels: Array.from(
    container.querySelectorAll('[data-section-key="info"] label'),
  )
    .map((el) => el.textContent?.replace("*", "").trim())
    .filter((text) => text !== "Thu" && text !== "Chi"),
});

describe("CashflowVoucherFormMain", () => {
  it("cùng thứ tự nhóm và cùng tên ô chung với phiếu thu chi garage", () => {
    const own = renderMain();
    const statement = shape(own.container);
    own.unmount();
    const garage = shape(
      render(
        <GarageCaseVoucherDrawerForm
          context={{ caseCode: "" }}
          draft={createGarageVoucherDraft({ caseCode: "" }, "RECEIPT")}
          onChange={vi.fn()}
          caseSlot={null}
          attachmentSlot={null}
        />,
      ).container,
    );
    expect(statement.sections).toEqual(garage.sections);
    const common = ["Số tiền (VNĐ)", "Ngày thu chi"];
    expect(statement.labels.slice(0, 2)).toEqual(common);
    expect(garage.labels.filter((l) => common.includes(l ?? ""))).toEqual(
      common,
    );
    expect(statement.labels.slice(2)).toEqual([
      "Tài khoản ngân hàng",
      "Mục đích",
    ]);
  });

  it("chọn Chi, gõ số tiền thì báo lên; số tiền có dòng bằng chữ", () => {
    const onChange = vi.fn();
    renderMain({ onChange, form: { ...form, amount: 5000 } });
    fireEvent.click(screen.getByRole("radio", { name: "Chi" }));
    expect(onChange).toHaveBeenCalledWith({ direction: "OUT" });
    fireEvent.change(screen.getByRole("textbox", { name: "Số tiền (VNĐ)" }), {
      target: { value: "7000" },
    });
    expect(onChange).toHaveBeenLastCalledWith({ amount: 7000 });
    expect(screen.getByText(/Năm nghìn/)).toBeInTheDocument();
  });

  it("dòng đã lưu: khóa ô gốc, ghi chú và mục đích vẫn sửa được", () => {
    renderMain({ locked: true });
    expect(screen.getByRole("radio", { name: "Thu" })).toBeDisabled();
    expect(
      screen.getByRole("textbox", { name: "Số tiền (VNĐ)" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("combobox", { name: "Tài khoản ngân hàng" }),
    ).toBeDisabled();
    expect(screen.getByRole("combobox", { name: "Mục đích" })).toBeEnabled();
    expect(screen.getByRole("textbox", { name: "Ghi chú" })).toBeEnabled();
    expect(screen.getByText(/dữ liệu gốc/)).toBeInTheDocument();
  });
});

describe("CashflowVoucherFormParty", () => {
  it.each([
    ["BANK", "Tên trên sao kê"],
    ["CASH", "Người nộp / nhận"],
  ] as const)("%s: ô tên là %s", (sourceType, name) => {
    render(
      withCashflowCache(() => (
        <CashflowVoucherFormParty
          sourceType={sourceType}
          form={form}
          onChange={vi.fn()}
          locked
        />
      )),
    );
    for (const label of [name, "Mã giao dịch", "Diễn giải"])
      expect(screen.getByRole("textbox", { name: label })).toBeDisabled();
    expect(screen.getByRole("combobox")).toBeEnabled();
  });
});
