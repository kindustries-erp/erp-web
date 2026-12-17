/** Dữ liệu mẫu cho test và story; không import từ code chạy thật. */
import type { GarageCaseAttributeDefOption } from "../../../cases";

const def = (
  code: string,
  name: string,
  sortOrder: number,
  over: Partial<GarageCaseAttributeDefOption> = {},
): GarageCaseAttributeDefOption => ({
  id: code,
  code,
  name,
  nameEn: null,
  fieldType: "TEXT",
  options: [],
  parentAttrCode: null,
  isRequired: false,
  isActive: true,
  sortOrder,
  ...over,
});

export const attributeDefs = (): GarageCaseAttributeDefOption[] => [
  def("team", "Tổ phụ trách", 2, { parentAttrCode: "area" }),
  def("area", "Khu vực", 1, {
    fieldType: "SELECT",
    options: [{ value: "south", label: "Miền Nam", labelEn: "South" }],
  }),
  def("urgent", "Gấp", 3, { fieldType: "CHECKBOX" }),
  def("due", "Hạn hẹn", 4, { fieldType: "DATE" }),
  def("retired", "Mục đã tắt", 5, { isActive: false }),
];
