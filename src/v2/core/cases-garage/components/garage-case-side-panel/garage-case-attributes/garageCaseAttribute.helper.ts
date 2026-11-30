import type {
  GarageCaseAttributeDefOption,
  GarageCaseAttributeOption,
  GarageCaseCustomAttributes,
} from "../../../cases";

type Translate = (key: string, fallback: string) => string;

export interface GarageCaseAttributeRow {
  id: string;
  name: string;
  value: string;
  /** Cấp trong cây theo `parentAttrCode`; gốc là 0. */
  depth: number;
}

const EMPTY = "—";
const UNCHECKED = ["false", "0"];

export const garageAttributeOptionLabel = (
  option: GarageCaseAttributeOption,
  locale: string,
) =>
  (locale === "en"
    ? (option.labelEn ?? option.labels?.en)
    : option.labels?.vi) ?? option.label;

export function formatGarageAttributeValue(
  def: GarageCaseAttributeDefOption,
  raw: string | undefined,
  locale: string,
  t: Translate,
): string {
  if (!raw) return EMPTY;
  if (def.fieldType === "CHECKBOX") {
    return UNCHECKED.includes(raw.toLowerCase())
      ? t("v2.garageCaseSidePanel.attributes.no", "Không")
      : t("v2.garageCaseSidePanel.attributes.yes", "Có");
  }
  if (def.fieldType === "SELECT") {
    const found = def.options.find((option) => option.value === raw);
    return found ? garageAttributeOptionLabel(found, locale) : raw;
  }
  if (def.fieldType === "DATE") {
    // Ngày thuần: đảo chuỗi, không qua múi giờ.
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    return parts ? `${parts[3]}/${parts[2]}/${parts[1]}` : raw;
  }
  return raw;
}

/**
 * Dòng thuộc tính theo cây cha con. Định nghĩa đã tắt chỉ hiện khi phiếu còn giá trị cũ.
 */
export function buildGarageCaseAttributeRows(
  defs: readonly GarageCaseAttributeDefOption[],
  values: GarageCaseCustomAttributes,
  locale: string,
  t: Translate,
): GarageCaseAttributeRow[] {
  const shown = defs
    .filter((def) => def.isActive || Boolean(values[def.id]))
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const codes = new Set(shown.map((def) => def.code));
  const parentOf = (def: GarageCaseAttributeDefOption) =>
    def.parentAttrCode &&
    def.parentAttrCode !== def.code &&
    codes.has(def.parentAttrCode)
      ? def.parentAttrCode
      : null;

  const walk = (
    parent: string | null,
    depth: number,
  ): GarageCaseAttributeRow[] =>
    shown
      .filter((def) => parentOf(def) === parent)
      .flatMap((def) => [
        {
          id: def.id,
          name: locale === "en" && def.nameEn ? def.nameEn : def.name,
          value: formatGarageAttributeValue(def, values[def.id], locale, t),
          depth,
        },
        ...walk(def.code, depth + 1),
      ]);
  return walk(null, 0);
}
