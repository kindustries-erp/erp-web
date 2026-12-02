import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  GarageCaseAttributeDefOption,
  GarageCaseCustomAttributes,
} from "../../../cases";
import { buildGarageCaseAttributeRows } from "./garageCaseAttribute.helper";

/** Thụt lề theo cấp; sâu hơn cấp 2 giữ mức 2. */
const INDENT = ["", "pl-3", "pl-6"];

/** Khối thuộc tính tùy chỉnh; không có định nghĩa nào thì không hiện. */
export function GarageCaseCustomAttributeSection({
  defs,
  values,
}: {
  defs: readonly GarageCaseAttributeDefOption[];
  values: GarageCaseCustomAttributes;
}) {
  const { t, locale } = useV2Translation();
  const rows = buildGarageCaseAttributeRows(defs, values, locale, t);
  if (!rows.length) return null;
  return (
    <DrawerSection
      title={t(
        "v2.garageCaseSidePanel.attributes.customTitle",
        "Thuộc tính tùy chỉnh",
      )}
    >
      <V2DrawerRowList
        rows={rows.map((row) => ({
          key: row.id,
          label: row.name,
          value: row.value,
          className: INDENT[Math.min(row.depth, INDENT.length - 1)],
          multiline: 3,
        }))}
      />
    </DrawerSection>
  );
}
