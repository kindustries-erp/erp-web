import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { emptyGarageItemForm } from "../../../domain/garageItem";
import { GarageItemView } from "./GarageItemView";

const t = (_key: string, fallback?: string) => fallback ?? "";

describe("GarageItemView", () => {
  it("hiện thông tin dạng dòng, đơn giá có phân cách nghìn và không có ô nhập", () => {
    render(
      <GarageItemView
        form={{
          ...emptyGarageItemForm(),
          itemCode: "DV-1",
          itemName: "Thay dầu",
          itemType: "DV",
          unitPrice: 150000,
        }}
        t={t}
      />,
    );
    expect(screen.getByText("DV-1")).toBeInTheDocument();
    expect(screen.getByText("Thay dầu")).toBeInTheDocument();
    expect(screen.getByText("DV · DV")).toBeInTheDocument();
    expect(screen.getByText("150.000")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("dịch vụ gia công ngoài ghi rõ ở dòng Loại", () => {
    render(
      <GarageItemView
        form={{ ...emptyGarageItemForm(), itemType: "DV", isOutsourced: true }}
        t={t}
      />,
    );
    expect(
      screen.getByText("DV · DV · Gia công ngoài (GCN)"),
    ).toBeInTheDocument();
  });

  it("trường trống và chưa có giá hiện gạch ngang", () => {
    render(
      <GarageItemView
        form={{ ...emptyGarageItemForm(), itemCode: "VT-2", itemName: "Ốc" }}
        t={t}
      />,
    );
    expect(screen.getAllByText("—").length).toBeGreaterThanOrEqual(4);
  });
});
