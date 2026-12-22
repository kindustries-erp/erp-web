import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  GarageCustomerType,
  type GarageCustomerRecord,
} from "@/v2/core/garage-customers";
import { GarageCaseInsurerSelect } from "./GarageCaseInsurerSelect";

const perm = vi.hoisted(() => ({ canCreate: true }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => perm.canCreate,
}));

const baoViet = {
  id: "i1",
  code: "KHG-0100",
  name: "Bảo Việt Hà Nội",
  taxCode: "0100111222",
  customerType: GarageCustomerType.INSURER,
} as GarageCustomerRecord;

const renderSelect = (
  props: Partial<React.ComponentProps<typeof GarageCaseInsurerSelect>> = {},
) => {
  const api = { suggest: vi.fn().mockResolvedValue([baoViet]) };
  const onPick = vi.fn();
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <GarageCaseInsurerSelect
        value=""
        label="Bên bảo hiểm"
        error={false}
        onPick={onPick}
        onClear={vi.fn()}
        api={api as never}
        {...props}
      />
    </QueryClientProvider>,
  );
  return { api, onPick };
};

describe("GarageCaseInsurerSelect", () => {
  beforeEach(() => {
    perm.canCreate = true;
  });

  it("mở dropdown là liệt kê khách loại Bảo hiểm; chọn thì trả về bên bảo hiểm", async () => {
    const { api, onPick } = renderSelect();
    fireEvent.click(screen.getByRole("combobox", { name: "Bên bảo hiểm" }));
    fireEvent.click(await screen.findByText("Bảo Việt Hà Nội"));
    expect(api.suggest).toHaveBeenCalledWith(
      "",
      20,
      GarageCustomerType.INSURER,
    );
    expect(onPick).toHaveBeenCalledWith(baoViet);
  });

  it("tên đang lưu ngoài danh sách vẫn hiện trên ô", () => {
    renderSelect({ value: "BH cũ" });
    expect(
      screen.getByRole("combobox", { name: "Bên bảo hiểm" }),
    ).toHaveTextContent("BH cũ");
  });

  it("có quyền tạo khách thì có nút + Thêm bên bảo hiểm đứng trước ô chọn", () => {
    renderSelect();
    expect(
      screen.getByRole("button", { name: "Thêm bên bảo hiểm" }),
    ).toBeTruthy();
  });

  it("không có quyền tạo khách thì không có nút +", () => {
    perm.canCreate = false;
    renderSelect();
    expect(
      screen.queryByRole("button", { name: "Thêm bên bảo hiểm" }),
    ).toBeNull();
  });
});
