import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RoleBranchScopeContext } from "./RoleBranchScopeContext";
import { RoleBranchScopeSelect } from "./RoleBranchScopeSelect";

const ctx = {
  scope: { invoices: ["id-dt"] },
  options: [
    { value: "id-dt", label: "ĐT — Đào Trí" },
    { value: "id-pq", label: "PQ — Phổ Quang" },
  ],
  onChange: vi.fn(),
};

const renderSelect = (resource: string, withProvider = true) =>
  render(
    withProvider ? (
      <RoleBranchScopeContext.Provider value={ctx}>
        <RoleBranchScopeSelect resource={resource} disabled={false} />
      </RoleBranchScopeContext.Provider>
    ) : (
      <RoleBranchScopeSelect resource={resource} disabled={false} />
    ),
  );

describe("RoleBranchScopeSelect", () => {
  it("tài nguyên dùng chung bảng: hiện chi nhánh đang gán", () => {
    renderSelect("invoices");
    expect(screen.getByTestId("role-branch-scope-invoices")).toHaveTextContent(
      "ĐT — Đào Trí",
    );
  });

  it("tài nguyên khác hoặc không có provider thì không hiện", () => {
    const other = renderSelect("garage");
    expect(other.container).toBeEmptyDOMElement();
    other.unmount();
    expect(renderSelect("invoices", false).container).toBeEmptyDOMElement();
  });
});
