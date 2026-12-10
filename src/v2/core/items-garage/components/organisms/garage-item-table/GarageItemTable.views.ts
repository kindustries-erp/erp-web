/** Chế độ xem hệ thống: cột hiển thị cho từng view. */
export const garageItemsViewVisibility = {
  overview: {
    itemCode: true,
    itemName: true,
    unit: true,
    itemType: true,
    itemGroup: false,
    unitPrice: true,
    createdAt: false,
  },
  all: {
    itemCode: true,
    itemName: true,
    unit: true,
    itemType: true,
    itemGroup: true,
    unitPrice: true,
    createdAt: true,
  },
} as const;
