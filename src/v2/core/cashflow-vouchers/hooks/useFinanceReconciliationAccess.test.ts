import { renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { V2ErpResource } from "@/v2/shared/types";
import { CASHFLOW_SOURCE_RESOURCE } from "../domain/value-objects/cashflowSourceResource";
import { useFinanceReconciliationAccess } from "./useFinanceReconciliationAccess";

const grant = (collection: string, branchIds?: string[]) => ({
  collection,
  actions: ["read"],
  branchIds,
});
const access = (...permissions: ReturnType<typeof grant>[]) => {
  useAuthStore.setState({ effectivePermissions: permissions as never });
  return renderHook(() => useFinanceReconciliationAccess()).result.current;
};

it("cần xem được nguồn tiền và hóa đơn, không bị giới hạn chi nhánh", () => {
  const bank = CASHFLOW_SOURCE_RESOURCE.BANK;
  const invoices = V2ErpResource.INVOICES;
  const open = access(grant(bank), grant(invoices));
  expect(open("BANK")).toBe(true);
  expect(open("CASH")).toBe(false);
  expect(access(grant(bank))("BANK")).toBe(false);
  expect(access(grant(bank, ["b1"]), grant(invoices))("BANK")).toBe(false);
  expect(access(grant(bank), grant(invoices, ["b1"]))("BANK")).toBe(false);
});
