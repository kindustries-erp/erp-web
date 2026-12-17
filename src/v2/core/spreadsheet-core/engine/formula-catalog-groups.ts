import { SpreadsheetFormulaCategory as Category } from "../domain/enums/spreadsheet.enum";
import { FORMULA_CATALOG } from "./formula-catalog";

const GROUPS: Record<Category, string[]> = {
  [Category.MATH]: [
    "SUM",
    "SUMIF",
    "SUMIFS",
    "SUMPRODUCT",
    "SUBTOTAL",
    "ROUND",
    "ROUNDUP",
    "ROUNDDOWN",
    "ABS",
    "INT",
    "MOD",
    "POWER",
    "SQRT",
  ],
  [Category.STATS]: [
    "AVERAGE",
    "AVERAGEIF",
    "AVERAGEIFS",
    "COUNT",
    "COUNTA",
    "COUNTIF",
    "COUNTIFS",
    "MIN",
    "MINIFS",
    "MAX",
    "MAXIFS",
  ],
  [Category.LOOKUP]: ["VLOOKUP", "XLOOKUP", "INDEX", "MATCH"],
  [Category.LOGIC]: [
    "IF",
    "IFS",
    "IFERROR",
    "AND",
    "OR",
    "NOT",
    "ISBLANK",
    "ISNUMBER",
  ],
  [Category.TEXT]: [
    "CONCAT",
    "CONCATENATE",
    "LEN",
    "LEFT",
    "RIGHT",
    "MID",
    "TRIM",
    "UPPER",
    "LOWER",
    "TEXT",
    "SUBSTITUTE",
    "FIND",
  ],
  [Category.DATE]: [
    "TODAY",
    "NOW",
    "DATE",
    "YEAR",
    "MONTH",
    "DAY",
    "EDATE",
    "EOMONTH",
    "WEEKDAY",
  ],
  [Category.FINANCE]: ["PMT", "FV", "PV"],
};

export interface FormulaCategoryGroup {
  category: Category;
  names: string[];
}

/** Hàm theo nhóm để hiển thị trợ giúp; chỉ giữ hàm có trong catalog. */
export function groupFormulaCatalog(): FormulaCategoryGroup[] {
  return (Object.keys(GROUPS) as Category[]).map((category) => ({
    category,
    names: GROUPS[category].filter((name) => FORMULA_CATALOG[name]),
  }));
}

/** Nhóm của một hàm; undefined nếu chưa xếp nhóm. */
export function formulaCategoryOf(name: string): Category | undefined {
  return (Object.keys(GROUPS) as Category[]).find((c) =>
    GROUPS[c].includes(name),
  );
}
