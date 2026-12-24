import * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LineItemSearchFieldKind } from "@/v2/shared/context/LineItemSearchFieldContext";
import { listGarageItemOptions } from "../api/garageItemOptions";
import { GarageItemSearchField } from "./GarageItemSearchField";

const perm = vi.hoisted(() => ({ canCreate: false }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => perm.canCreate,
}));
vi.mock("@/v2/core/items-garage", () => ({
  GarageItemDrawer: ({
    initialForm,
    onCreated,
    onClose,
  }: {
    initialForm: Record<string, string>;
    onCreated: (item: Record<string, unknown>) => void;
    onClose: () => void;
  }) => (
    <button
      type="button"
      data-testid="item-drawer"
      data-prefill={JSON.stringify(initialForm)}
      onClick={() => {
        onCreated({
          id: "n1",
          itemCode: "PT-MOI",
          itemName: "Lọc gió",
          unit: "Cái",
          itemType: "PT",
          unitPrice: 80000,
          purchasePrice: 60000,
        });
        onClose();
      }}
    >
      save-item
    </button>
  ),
}));

vi.mock("../api/garageItemOptions", () => ({
  listGarageItemOptions: vi.fn().mockResolvedValue([
    {
      itemCode: "DV-THAY-NHOT",
      itemName: "Thay nhớt",
      unit: "Lần",
      itemType: "DV",
      isOutsourced: true,
      unitPrice: 150000,
      purchasePrice: 90000,
    },
  ]),
}));

/** Chờ quá thời gian debounce để chắc không có lần gọi trễ. */
const waitDebounce = () =>
  act(() => new Promise((resolve) => setTimeout(resolve, 400)));

function Harness({
  field,
  onPick,
  initialValue = "",
}: {
  field: LineItemSearchFieldKind;
  onPick: (pick: { itemCode: string; itemName: string }) => void;
  initialValue?: string;
}) {
  const [value, setValue] = React.useState(initialValue);
  return (
    <QueryClientProvider client={new QueryClient()}>
      <GarageItemSearchField
        value={value}
        ariaLabel="Ô tìm"
        field={field}
        onTextChange={setValue}
        onPick={(pick) => {
          // Như bảng dòng: chọn xong thì ô được điền lại bằng mã/tên từ danh mục
          setValue(
            field === LineItemSearchFieldKind.CODE
              ? pick.itemCode
              : pick.itemName,
          );
          onPick(pick);
        }}
      />
    </QueryClientProvider>
  );
}

describe("GarageItemSearchField", () => {
  beforeEach(() => {
    vi.mocked(listGarageItemOptions).mockClear();
    perm.canCreate = false;
  });

  it.each([LineItemSearchFieldKind.NAME, LineItemSearchFieldKind.CODE])(
    "ô %s: gõ chữ thì tìm trên danh mục, chọn gợi ý trả đủ mã, tên, ĐVT, loại, cờ GCN, giá bán và giá vốn",
    async (field) => {
      const onPick = vi.fn();
      render(<Harness field={field} onPick={onPick} />);
      const input = screen.getByLabelText("Ô tìm");
      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: "nhớt" } });
      const label =
        field === LineItemSearchFieldKind.NAME ? "Thay nhớt" : "DV-THAY-NHOT";
      const option = await screen.findByText(label, {}, { timeout: 2000 });
      expect(listGarageItemOptions).toHaveBeenCalledWith("nhớt");
      fireEvent.click(option);
      expect(onPick).toHaveBeenCalledWith({
        itemCode: "DV-THAY-NHOT",
        itemName: "Thay nhớt",
        unit: "Lần",
        itemType: "DV",
        isOutsourced: true,
        unitPrice: 150000,
        unitCost: 90000,
      });
    },
  );

  it("giá trị có sẵn (nạp dòng cũ) không gọi API tìm", async () => {
    render(
      <Harness
        field={LineItemSearchFieldKind.NAME}
        onPick={vi.fn()}
        initialValue="Đèn pha trước trái"
      />,
    );
    await waitDebounce();
    expect(listGarageItemOptions).not.toHaveBeenCalled();
  });

  it("gõ rồi chọn gợi ý chỉ gọi API một lần, ô được điền lại không gọi thêm", async () => {
    render(<Harness field={LineItemSearchFieldKind.NAME} onPick={vi.fn()} />);
    const input = screen.getByLabelText("Ô tìm");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "nhớt" } });
    fireEvent.click(
      await screen.findByText("Thay nhớt", {}, { timeout: 2000 }),
    );
    await waitDebounce();
    expect(input).toHaveValue("Thay nhớt");
    expect(listGarageItemOptions).toHaveBeenCalledTimes(1);
  });

  it("gõ tiếp trong lúc đang tìm thì danh sách vẫn mở, không chớp", async () => {
    perm.canCreate = true;
    render(<Harness field={LineItemSearchFieldKind.NAME} onPick={vi.fn()} />);
    const input = screen.getByLabelText("Ô tìm");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "nhớt" } });
    await screen.findByText("Thay nhớt", {}, { timeout: 2000 });
    vi.mocked(listGarageItemOptions).mockReturnValueOnce(new Promise(() => {}));
    fireEvent.change(input, { target: { value: "nhớt máy" } });
    await waitDebounce();
    expect(listGarageItemOptions).toHaveBeenLastCalledWith("nhớt máy");
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Thay nhớt")).toBeInTheDocument();
    expect(screen.getByText(/Thêm mã hàng mới/)).toBeInTheDocument();
  });

  it("không có quyền tạo mã hàng thì không có mục Thêm mã hàng mới", async () => {
    render(<Harness field={LineItemSearchFieldKind.CODE} onPick={vi.fn()} />);
    const input = screen.getByLabelText("Ô tìm");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "nhớt" } });
    await screen.findByText("DV-THAY-NHOT", {}, { timeout: 2000 });
    expect(screen.queryByText(/Thêm mã hàng mới/)).toBeNull();
  });

  it("có quyền: chọn Thêm mã hàng mới mở drawer điền sẵn mã đang gõ, lưu xong điền mã vào dòng", async () => {
    perm.canCreate = true;
    const onPick = vi.fn();
    render(<Harness field={LineItemSearchFieldKind.CODE} onPick={onPick} />);
    const input = screen.getByLabelText("Ô tìm");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "PT-MOI" } });
    fireEvent.click(
      await screen.findByText(/Thêm mã hàng mới/, {}, { timeout: 2000 }),
    );
    const drawer = screen.getByTestId("item-drawer");
    expect(drawer).toHaveAttribute("data-prefill", JSON.stringify({}));
    fireEvent.click(drawer);
    expect(onPick).toHaveBeenCalledWith({
      itemCode: "PT-MOI",
      itemName: "Lọc gió",
      unit: "Cái",
      itemType: "PT",
      isOutsourced: false,
      unitPrice: 80000,
      unitCost: 60000,
    });
    expect(screen.queryByTestId("item-drawer")).toBeNull();
    expect(input).toHaveValue("PT-MOI");
  });
});
