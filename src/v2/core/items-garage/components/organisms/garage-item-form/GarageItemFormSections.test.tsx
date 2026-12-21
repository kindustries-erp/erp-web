import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  emptyGarageItemForm,
  type GarageItemFormValue,
} from "../../../domain/garageItem";
import { GarageItemFormSections } from "./GarageItemFormSections";

const renderSections = (
  form: Partial<GarageItemFormValue> = {},
  setField = vi.fn(),
) =>
  render(
    <GarageItemFormSections
      form={{
        ...emptyGarageItemForm(),
        itemCode: "DV-1",
        itemName: "Thay dầu",
        ...form,
      }}
      errorField={null}
      errorMessage=""
      t={(_key, fallback) => fallback ?? ""}
      setField={setField}
    />,
  );

describe("GarageItemFormSections", () => {
  it("hiện đủ ô nhập mã, tên và chọn loại", () => {
    renderSections();
    expect(screen.getByLabelText("Mã hàng")).toHaveValue("DV-1");
    expect(screen.getByLabelText("Tên hàng")).toHaveValue("Thay dầu");
    expect(screen.getByLabelText("Loại")).toBeInTheDocument();
  });

  it.each([
    ["Giá bán", "unitPrice"],
    ["Giá mua", "purchasePrice"],
  ])("chế độ sửa: nhập %s thì cập nhật trường %s dạng số", (label, key) => {
    const setField = vi.fn();
    renderSections({}, setField);
    const price = screen.getByLabelText(label);
    fireEvent.focus(price);
    fireEvent.change(price, { target: { value: "85000" } });
    fireEvent.blur(price);
    expect(setField).toHaveBeenCalledWith(key, 85000);
  });
});
