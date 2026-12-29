import { describe, expect, it } from "vitest";
import { useV2PageBranchScopeStore } from "./useV2PageBranchScopeStore";

describe("useV2PageBranchScopeStore", () => {
  it("mặc định toàn công ty, đổi được chi nhánh", () => {
    expect(useV2PageBranchScopeStore.getState().branchId).toBeNull();
    useV2PageBranchScopeStore.getState().setBranchId("b1");
    expect(useV2PageBranchScopeStore.getState().branchId).toBe("b1");
    useV2PageBranchScopeStore.getState().setBranchId(null);
    expect(useV2PageBranchScopeStore.getState().branchId).toBeNull();
  });
});
