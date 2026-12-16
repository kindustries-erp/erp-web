import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  GarageCustomerType,
  type GarageCustomerRecord,
} from "../../../domain/garageCustomer";
import { buildGarageCustomerColumns } from "./GarageCustomerTable.columns";
import { GARAGE_CUSTOMER_VIEW_VISIBILITY } from "./GarageCustomerTable.views";

const record: GarageCustomerRecord = {
  id: "g1",
  code: "KHG-0001",
  name: "Nguyễn Văn An",
  phone: "84912345678",
  email: null,
  address: null,
  birthDate: null,
  customerType: GarageCustomerType.INDIVIDUAL,
  identityNumber: null,
  taxCode: null,
  notes: null,
  createdAt: "2026-12-01T00:00:00Z",
  updatedAt: null,
};

const t = (_key: string, fallback?: string) => fallback ?? "";

const cell = (
  columns: ReturnType<typeof buildGarageCustomerColumns>,
  key: string,
) => render(<>{columns.find((c) => c.key === key)!.cell(record, 0)}</>);

describe("buildGarageCustomerColumns", () => {
  it("declares the API filter/sort keys with explicit sizes", () => {
    const columns = buildGarageCustomerColumns(t, vi.fn());
    expect(columns.map((c) => c.key)).toEqual([
      "code",
      "name",
      "customerType",
      "phone",
      "email",
      "address",
      "birthDate",
      "identityNumber",
      "taxCode",
      "createdAt",
    ]);
    expect(columns.every((c) => typeof c.size === "number")).toBe(true);
  });

  it("counts rows on the code column and opens the drawer on click", () => {
    const openDetail = vi.fn();
    const columns = buildGarageCustomerColumns(t, openDetail);
    const code = columns.find((c) => c.key === "code")!;
    expect(code.summary).toMatchObject({ variant: "count" });
    expect(code.summary?.accessor?.(record)).toBe(1);

    cell(columns, "code");
    fireEvent.click(screen.getByText("KHG-0001"));
    expect(openDetail).toHaveBeenCalledWith("g1");
    fireEvent.click(screen.getByRole("button", { name: "Xem chi tiết" }));
    expect(openDetail).toHaveBeenCalledTimes(2);
    expect(
      screen.getByRole("button", { name: "Sao chép" }),
    ).toBeInTheDocument();
  });

  it("shows the phone as +84 xxx xxx xxx", () => {
    cell(buildGarageCustomerColumns(t, vi.fn()), "phone");
    expect(screen.getByText("+84 912 345 678")).toBeInTheDocument();
  });

  it("keeps every column in the all view", () => {
    expect(Object.values(GARAGE_CUSTOMER_VIEW_VISIBILITY.all)).not.toContain(
      false,
    );
  });
});
