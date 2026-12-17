import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { emptyChartAccountForm } from "../../../domain/chartAccount";
import { ChartAccountView } from "./ChartAccountView";

const t = (_key: string, fallback?: string) => fallback ?? _key;

describe("ChartAccountView", () => {
  it("hiện loại, tài khoản mẹ và trạng thái dạng chữ", () => {
    render(
      <ChartAccountView
        form={{ ...emptyChartAccountForm(), accountCode: "6421" }}
        parentLabel="642 — Chi phí quản lý"
        t={t}
      />,
    );
    expect(screen.getByText("642 — Chi phí quản lý")).toBeInTheDocument();
    expect(screen.getByText("Đang dùng")).toBeInTheDocument();
  });
});
