import { render, screen } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { ReconciliationBranchGate } from "./ReconciliationBranchGate";

const grant = (branchIds?: string[]) =>
  useAuthStore.setState({
    effectivePermissions: [
      { collection: "invoices", actions: ["read"], branchIds },
    ] as never,
  });
const show = () =>
  render(
    <ReconciliationBranchGate collections={["cashflow", "invoices"]}>
      nội dung
    </ReconciliationBranchGate>,
  );

beforeEach(() => grant());

it("kế toán tổng vào được; tài khoản giới hạn chi nhánh thì báo lý do", () => {
  const { unmount } = show();
  expect(screen.getByText("nội dung")).toBeInTheDocument();
  unmount();
  grant(["b1"]);
  show();
  expect(screen.queryByText("nội dung")).not.toBeInTheDocument();
  expect(
    screen.getByText("Chỉ kế toán tổng đối soát được"),
  ).toBeInTheDocument();
});
