import type {
  StockWarehouse,
  StockWarehouseApi,
} from "./domain/stockWarehouse";

/** Kho mẫu cho test và story */
export const stockWarehouseFixtures: StockWarehouse[] = [
  {
    id: "w-main",
    branchId: "b1",
    branchName: "Phú Quốc",
    code: "KC",
    name: "Kho chính",
    purpose: "MAIN",
    isDefault: true,
    isActive: true,
    note: null,
    itemCount: 12,
    qtyOnHand: 340,
  },
  {
    id: "w-shop",
    branchId: "b1",
    branchName: "Phú Quốc",
    code: "KX",
    name: "Kho xưởng",
    purpose: "WORKSHOP",
    isDefault: false,
    isActive: true,
    note: "Tủ phụ tùng cạnh khoang 2",
    itemCount: 4,
    qtyOnHand: 25,
  },
  {
    id: "w-other",
    branchId: "b2",
    branchName: "Đào Trí",
    code: "KC",
    name: "Kho chính",
    purpose: "MAIN",
    isDefault: true,
    isActive: true,
    note: null,
    itemCount: 0,
    qtyOnHand: 0,
  },
  {
    id: "w-transit",
    branchId: "b2",
    branchName: "Đào Trí",
    code: "DC",
    name: "Hàng đang chuyển",
    purpose: "TRANSIT",
    isDefault: false,
    isActive: true,
    note: null,
    itemCount: 1,
    qtyOnHand: 2,
  },
];

export const stockWarehouseApiFixture: StockWarehouseApi = {
  list: async () => stockWarehouseFixtures,
  ofItem: async () => [
    {
      warehouseId: "w-main",
      code: "KC",
      name: "Kho chính",
      purpose: "MAIN",
      branchId: "b1",
      branchName: "Phú Quốc",
      qtyOnHand: 8,
      qtyWithInvoice: 5,
    },
  ],
  create: async () => stockWarehouseFixtures[0],
  update: async () => stockWarehouseFixtures[0],
  remove: async () => {},
};
