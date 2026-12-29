import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "../../../garageCustomersPage.locale";
import "../../../garage-customers.locale";
import {
  emptyGarageCustomerForm,
  GarageCustomerType,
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
  customerType: GarageCustomerType.INDIVIDUAL,
  identityNumber: null,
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
    expect(screen.getByText("Cá nhân")).toBeInTheDocument();
    expect(screen.getByText("CCCD")).toBeInTheDocument();
  });

  it("individual shows the tax code next to CCCD", () => {
    render(
      <GarageCustomerInfoView record={{ ...record, taxCode: "0312345678" }} />,
    );
    expect(screen.getByText("Mã số thuế")).toBeInTheDocument();
    expect(screen.getByText("0312345678")).toBeInTheDocument();
    expect(screen.getByText("CCCD")).toBeInTheDocument();
  });

  it("company shows tax code and hides CCCD and birth date", () => {
    render(
      <GarageCustomerInfoView
        record={{
          ...record,
          customerType: GarageCustomerType.COMPANY,
          taxCode: "0312345678",
        }}
      />,
    );
    expect(screen.getByText("Công ty")).toBeInTheDocument();
    expect(screen.getByText("Tên công ty")).toBeInTheDocument();
    expect(screen.getByText("0312345678")).toBeInTheDocument();
    expect(screen.queryByText("CCCD")).not.toBeInTheDocument();
    expect(screen.queryByText("Ngày sinh")).not.toBeInTheDocument();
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

  it("individual shows CCCD, tax code and birth date; switching type reports the change", () => {
    const setField = vi.fn();
    render(
      <GarageCustomerFormSection
        form={emptyGarageCustomerForm()}
        errors={{ identityNumber: GarageCustomerFormError.IDENTITY_INVALID }}
        setField={setField}
      />,
    );
    expect(screen.getByLabelText("CCCD")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Mã số thuế"), {
      target: { value: "0312345678" },
    });
    expect(setField).toHaveBeenCalledWith("taxCode", "0312345678");
    expect(screen.getByLabelText("Ngày sinh")).toBeInTheDocument();
    expect(screen.getByText("CCCD cần đủ 12 số")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("CCCD"), {
      target: { value: "001090012345" },
    });
    expect(setField).toHaveBeenCalledWith("identityNumber", "001090012345");
    fireEvent.click(screen.getByRole("radio", { name: "Công ty" }));
    expect(setField).toHaveBeenCalledWith(
      "customerType",
      GarageCustomerType.COMPANY,
    );
  });

  it("company shows tax code with the company name label", () => {
    render(
      <GarageCustomerFormSection
        form={{
          ...emptyGarageCustomerForm(),
          customerType: GarageCustomerType.COMPANY,
        }}
        errors={{}}
        setField={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("Tên công ty")).toBeInTheDocument();
    expect(screen.getByLabelText("Mã số thuế")).toBeInTheDocument();
    expect(screen.queryByLabelText("CCCD")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Ngày sinh")).not.toBeInTheDocument();
  });
});
