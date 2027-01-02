import { expect, it } from "vitest";
import {
  invoicePurposeLabel,
  invoicePurposeOptions,
  type InvoicePurpose,
} from "./invoicePurpose.rule";

const purpose = (
  id: string,
  over: Partial<InvoicePurpose> = {},
): InvoicePurpose => ({
  id,
  code: id,
  name: id,
  nameEn: null,
  isActive: true,
  accounts: [],
  ...over,
});
const account = (direction: "IN" | "OUT", accountCode: string) => ({
  direction,
  accountCode,
  accountName: "",
  group: "OTHER" as const,
});

const PURPOSES = [
  purpose("Chưa khai"),
  purpose("Dịch vụ", { accounts: [account("OUT", "5113")], nameEn: "Service" }),
  purpose("Hàng hóa", { accounts: [account("OUT", "5111")] }),
  purpose("Phụ tùng", { accounts: [account("IN", "1561")] }),
  purpose("Mục cũ", { isActive: false }),
];

it("chỉ hiện mục dùng được ở chiều này, xếp theo tài khoản", () => {
  const labels = (direction: "IN" | "OUT", current?: string) =>
    invoicePurposeOptions(PURPOSES, direction, "vi", "chưa khai", current).map(
      (o) => o.label,
    );
  expect(labels("OUT")).toEqual([
    "5111 - Hàng hóa",
    "5113 - Dịch vụ",
    "Chưa khai (chưa khai)",
  ]);
  expect(labels("IN", "Mục cũ")).toContain("Mục cũ (chưa khai)");
});

it("nhãn theo ngôn ngữ, thiếu tên tiếng Anh thì dùng tên tiếng Việt", () => {
  expect(invoicePurposeLabel(PURPOSES[1], "OUT", "en")).toBe("5113 - Service");
  expect(invoicePurposeLabel(PURPOSES[2], "OUT", "en")).toBe("5111 - Hàng hóa");
  expect(invoicePurposeLabel(PURPOSES[3], "OUT", "vi")).toBe("Phụ tùng");
});
