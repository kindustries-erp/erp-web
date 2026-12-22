import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  GarageCustomerType,
  type GarageCustomerFormValue,
  type GarageCustomerRecord,
} from "@/v2/core/garage-customers";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import { GarageCaseEntryCustomerNameField } from "./GarageCaseEntryCustomerNameField";

const perm = vi.hoisted(() => ({ canCreate: true }));
const seen = vi.hoisted(() => ({
  initialForm: null as Partial<GarageCustomerFormValue> | null,
}));
vi.mock("../garage-case-customer-create", () => ({
  useCanCreateGarageCaseCustomer: () => perm.canCreate,
  GarageCaseCustomerCreateDrawer: ({
    initialForm,
    onCreated,
  }: {
    initialForm: Partial<GarageCustomerFormValue>;
    onCreated: (c: GarageCustomerRecord) => void;
  }) => {
    seen.initialForm = initialForm;
    return (
      <button
        type="button"
        onClick={() =>
          onCreated({
            id: "g9",
            code: "KHG-0099",
            name: "Anh Mới",
            phone: "84912000111",
          } as GarageCustomerRecord)
        }
      >
        lưu khách
      </button>
    );
  },
}));

const record = caseDetail({ origin: "NATIVE", customerName: "" });

const renderField = (disabled = false) => {
  const onChange = vi.fn();
  const draft = {
    ...createGarageCaseHeaderDraft(record),
    customerName: "Anh Mới",
    customerPhone: "912000111",
  };
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageCaseEntryCustomerNameField
        record={record}
        draft={draft}
        label="Khách hàng"
        error={false}
        disabled={disabled}
        onChange={onChange}
      />
    </QueryClientProvider>,
  );
  return { onChange };
};

describe("GarageCaseEntryCustomerNameField", () => {
  beforeEach(() => {
    perm.canCreate = true;
    seen.initialForm = null;
  });

  it("bấm + mở form khách điền sẵn tên, SĐT; tạo xong gắn khách vào phiếu", () => {
    const { onChange } = renderField();
    fireEvent.click(screen.getByRole("button", { name: "Thêm khách hàng" }));
    expect(seen.initialForm).toEqual({
      name: "Anh Mới",
      phoneLocal: "912000111",
      customerType: GarageCustomerType.INDIVIDUAL,
    });
    fireEvent.click(screen.getByRole("button", { name: "lưu khách" }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        customerId: "g9",
        customerCode: "KHG-0099",
        customerName: "Anh Mới",
        customerPhone: "912000111",
      }),
    );
    expect(screen.queryByRole("button", { name: "lưu khách" })).toBeNull();
  });

  it("không có quyền tạo khách hoặc ô bị khóa thì không có nút +", () => {
    perm.canCreate = false;
    renderField();
    expect(
      screen.queryByRole("button", { name: "Thêm khách hàng" }),
    ).toBeNull();
  });

  it("ô bị khóa thì không có nút +", () => {
    renderField(true);
    expect(
      screen.queryByRole("button", { name: "Thêm khách hàng" }),
    ).toBeNull();
  });
});
