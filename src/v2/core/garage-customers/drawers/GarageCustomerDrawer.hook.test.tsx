import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpResource } from "@/v2/shared/types";
import "../garageCustomersPage.locale";
import type { GarageCustomerApi } from "../api/garageCustomerApi.type";
import { createGarageCustomerKeys } from "../api/garageCustomerKeys";
import {
  GarageCustomerType,
  type GarageCustomerRecord,
} from "../domain/garageCustomer";
import { GarageCustomerFormError } from "../domain/garageCustomerRules";
import type { GarageCustomerModuleConfig } from "../garage-customers.config.type";
import { useGarageCustomerDrawer } from "./GarageCustomerDrawer.hook";
import { GarageCustomerDrawerTab } from "./GarageCustomerDrawer.type";

const record: GarageCustomerRecord = {
  id: "g1",
  code: "KHG-0001",
  name: "An",
  phone: "84912345678",
  email: null,
  address: null,
  birthDate: null,
  customerType: GarageCustomerType.INDIVIDUAL,
  identityNumber: null,
  taxCode: null,
  notes: null,
  createdAt: null,
  updatedAt: null,
};

const api = {
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  vehicles: vi.fn(),
};

const config: GarageCustomerModuleConfig = {
  api: api as unknown as GarageCustomerApi,
  keys: createGarageCustomerKeys(["v2-test-garage-customers"]),
  tableId: "t",
  permissionCollection: V2ErpResource.GARAGE_CUSTOMERS,
  requiredFields: ["name", "phoneLocal"],
  viewVisibility: { overview: {} },
};

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider
    client={
      new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      })
    }
  >
    {children}
  </QueryClientProvider>
);

const render = (recordId: string | null, onClose = vi.fn()) =>
  renderHook(
    () =>
      useGarageCustomerDrawer({
        open: true,
        mode: recordId ? "view" : "edit",
        recordId,
        canUpdate: true,
        config,
        onClose,
      }),
    { wrapper },
  );

describe("useGarageCustomerDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useV2ToastStore.setState({ toasts: [] } as never);
  });

  it("blocks saving until name and a 9-digit phone are filled", async () => {
    const onClose = vi.fn();
    api.create.mockResolvedValue(record);
    const { result } = render(null, onClose);
    expect(result.current.creating).toBe(true);

    act(() => result.current.submit());
    expect(result.current.errors).toEqual({
      name: GarageCustomerFormError.NAME_REQUIRED,
      phone: GarageCustomerFormError.PHONE_INVALID,
    });
    expect(api.create).not.toHaveBeenCalled();

    act(() => {
      result.current.setField("name", "An");
      result.current.setField("phoneLocal", "912345678");
    });
    expect(result.current.errors).toEqual({});
    act(() => result.current.submit());

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(api.create).toHaveBeenCalledWith(
      expect.objectContaining({ name: "An", phoneLocal: "912345678" }),
    );
  });

  it("tạo mới có initialForm thì điền sẵn và không tính là đã sửa", () => {
    const { result } = renderHook(
      () =>
        useGarageCustomerDrawer({
          open: true,
          mode: "edit",
          recordId: null,
          canUpdate: true,
          config,
          onClose: vi.fn(),
          initialForm: {
            name: "Bảo Việt",
            customerType: GarageCustomerType.INSURER,
          },
        }),
      { wrapper },
    );
    expect(result.current.form).toMatchObject({
      name: "Bảo Việt",
      customerType: GarageCustomerType.INSURER,
      phoneLocal: "",
    });
    expect(result.current.dirty).toBe(false);
  });

  it("loads the record in view mode and shows the API message on 409", async () => {
    api.get.mockResolvedValue(record);
    api.update.mockRejectedValue({
      response: {
        status: 409,
        data: { message: "Số điện thoại đã thuộc khách KHG-0002" },
      },
    });
    const showToast = vi.spyOn(useV2ToastStore.getState(), "showToast");
    const { result } = render("g1");

    await waitFor(() => expect(result.current.record).toEqual(record));
    expect(result.current.viewing).toBe(true);
    expect(result.current.form.phoneLocal).toBe("912345678");

    act(() => result.current.setMode("edit"));
    act(() => result.current.setField("name", "An B"));
    expect(result.current.dirty).toBe(true);
    act(() => result.current.submit());

    await waitFor(() =>
      expect(showToast).toHaveBeenCalledWith(
        expect.objectContaining({
          variant: "destructive",
          description: "Số điện thoại đã thuộc khách KHG-0002",
        }),
      ),
    );
  });

  it("loads vehicles only when the Xe tab is opened", async () => {
    api.get.mockResolvedValue(record);
    api.vehicles.mockResolvedValue([]);
    const { result } = render("g1");
    await waitFor(() => expect(result.current.record).not.toBeNull());
    expect(api.vehicles).not.toHaveBeenCalled();

    act(() => result.current.setTab(GarageCustomerDrawerTab.VEHICLES));
    await waitFor(() => expect(api.vehicles).toHaveBeenCalledWith("g1"));
  });
});
