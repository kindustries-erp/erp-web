import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2ErpResource } from "@/v2/shared/types";
import type { GarageCustomerApi } from "../api/garageCustomerApi.type";
import { createGarageCustomerKeys } from "../api/garageCustomerKeys";
import type { GarageCustomerModuleConfig } from "../garage-customers.config.type";
import { GARAGE_CUSTOMER_VIEW_VISIBILITY } from "../components/organisms/garage-customer-table";
import { useGarageCustomerListController } from "./useGarageCustomerListController";

const permission = vi.hoisted(() => vi.fn());
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: permission,
}));

const config: GarageCustomerModuleConfig = {
  api: {} as GarageCustomerApi,
  keys: createGarageCustomerKeys(["v2-test-garage-customer-list"]),
  tableId: "v2-test-garage-customer-list-table",
  permissionCollection: V2ErpResource.GARAGE_CUSTOMERS,
  requiredFields: ["name", "phoneLocal"],
  viewVisibility: GARAGE_CUSTOMER_VIEW_VISIBILITY,
};

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

const row = { id: "g1", code: "KHG-0001", name: "An" } as never;
const labels = (result: {
  current: ReturnType<typeof useGarageCustomerListController>;
}) =>
  result.current
    .rowActions(row)[0]!
    .items.map((item) => ("label" in item ? item.label : ""));

describe("useGarageCustomerListController", () => {
  it("checks garage_customers permissions and hides actions without rights", () => {
    permission.mockImplementation(({ action }) => action === "read");
    const { result } = renderHook(
      () => useGarageCustomerListController(config),
      { wrapper },
    );

    expect(permission).toHaveBeenCalledWith({
      collection: "garage_customers",
      action: "create",
    });
    expect(result.current.canCreate).toBe(false);
    expect(labels(result)).toEqual(["Xem chi tiết"]);
  });

  it("offers edit/delete with rights, opens the drawer and switches views", () => {
    permission.mockReturnValue(true);
    const { result } = renderHook(
      () => useGarageCustomerListController(config),
      { wrapper },
    );
    expect(labels(result)).toEqual(["Xem chi tiết", "Chỉnh sửa", "Xóa"]);

    act(() => result.current.open("g1", "edit"));
    expect(result.current.drawer).toEqual({ id: "g1", mode: "edit" });

    act(() => result.current.selectView("all"));
    expect(result.current.view).toBe("all");
    expect(result.current.tableKey).toBe(1);
  });
});
