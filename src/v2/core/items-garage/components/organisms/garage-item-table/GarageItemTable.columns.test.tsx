import { describe, expect, it } from "vitest";
import { buildGarageItemsColumns } from "./GarageItemTable.columns";
import { garageItemsViewVisibility } from "./GarageItemTable.views";

const columns = buildGarageItemsColumns(
  (_key, fallback) => fallback ?? "",
  () => undefined,
);

describe("buildGarageItemsColumns", () => {
  it("leaves the row number to V2StandardTable", () => {
    expect(columns.map((column) => column.key)).not.toContain("index");
  });

  it("keeps every field as a column in the same order", () => {
    expect(columns.map((column) => column.key)).toEqual([
      "itemCode",
      "itemName",
      "unit",
      "itemType",
      "itemGroup",
      "purchasePrice",
      "unitPrice",
      "createdAt",
    ]);
  });
});

describe("garageItemsViewVisibility", () => {
  it("shows all columns in the all view", () => {
    expect(Object.values(garageItemsViewVisibility.all).every(Boolean)).toBe(
      true,
    );
  });
});
