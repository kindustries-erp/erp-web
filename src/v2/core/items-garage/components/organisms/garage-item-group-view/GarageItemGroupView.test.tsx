import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { emptyGarageItemGroupForm } from "../../../domain/garageItemGroup";
import { GarageItemGroupView } from "./GarageItemGroupView";

const t = (_key: string, fallback?: string) => fallback ?? "";

describe("GarageItemGroupView", () => {
  it("hiện mã, tên, trạng thái và tài khoản dạng dòng, không có ô nhập", () => {
    render(
      <GarageItemGroupView
        form={{
          ...emptyGarageItemGroupForm(),
          groupCode: "PT",
          groupName: "Phụ tùng",
          isActive: false,
        }}
        accountLabels={{ inventoryAccountId: "1561 — Hàng hóa" }}
        t={t}
      />,
    );
    expect(screen.getByText("PT")).toBeInTheDocument();
    expect(screen.getByText("Phụ tùng")).toBeInTheDocument();
    expect(screen.getByText("Ngừng dùng")).toBeInTheDocument();
    expect(screen.getByText("1561 — Hàng hóa")).toBeInTheDocument();
    expect(screen.getAllByText("—")).toHaveLength(2);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });
});
