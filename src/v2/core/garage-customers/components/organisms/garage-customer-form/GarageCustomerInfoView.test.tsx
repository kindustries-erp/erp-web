import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "../../../garageCustomersPage.locale";
import "../../../garage-customers.locale";
import {
  emptyGarageCustomerForm,
  type GarageCustomerRecord,
} from "../../../domain/garageCustomer";
import { GarageCustomerFormError } from "../../../domain/garageCustomerRules";
import { GarageCustomerFormSection } from "./GarageCustomerFormSection";
import { GarageCustomerInfoView } from "./GarageCustomerInfoView";

const record: GarageCustomerRecord = {
  id: "g1",
  code: "KHG-0001",
  name: "Nguyễn Văn An",
  phone: "84912345678",
  email: "an@example.com",
  address: "12 Lê Lợi",
  birthDate: null,
  taxCode: null,
  notes: null,
  createdAt: null,
  updatedAt: null,
};

describe("GarageCustomerInfoView", () => {
  it("renders label - value rows without inputs", () => {
    render(<GarageCustomerInfoView record={record} />);
    expect(screen.getByText("KHG-0001")).toBeInTheDocument();
    expect(screen.getByText("+84 912 345 678")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});

describe("GarageCustomerFormSection", () => {
  it("renders inputs, shows field errors and reports changes", () => {
    const setField = vi.fn();
    render(
      <GarageCustomerFormSection
        form={emptyGarageCustomerForm()}
        errors={{
          name: GarageCustomerFormError.NAME_REQUIRED,
          phone: GarageCustomerFormError.PHONE_INVALID,
        }}
        setField={setField}
      />,
    );

    expect(screen.getAllByRole("textbox").length).toBeGreaterThan(0);
    expect(screen.getByText("Tên khách hàng là bắt buộc")).toBeInTheDocument();
    expect(
      screen.getByText("Số điện thoại cần đủ 9 số sau +84"),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Tên khách hàng"), {
      target: { value: "An" },
    });
    expect(setField).toHaveBeenCalledWith("name", "An");
  });
});
