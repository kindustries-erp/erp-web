import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  GarageCaseAttributeDefOption,
  GarageCaseCustomAttributes,
} from "../../../cases";
import { buildGarageCaseAttributeRows } from "../../garage-case-side-panel";
import { GarageCaseAttributeField } from "../garage-case-attribute-field";
import {
  garageAttributeOptions,
  setGarageDraftAttribute,
} from "../garageCaseConfigDraft.helper";

const INDENT = ["", "pl-3", "pl-6"];

interface GarageCaseAttributeInputsProps {
  defs: GarageCaseAttributeDefOption[];
  values: GarageCaseCustomAttributes;
  disabled?: boolean;
  onChange: (values: GarageCaseCustomAttributes) => void;
}

/** Danh sách ô nhập thuộc tính theo cây cha con; mục đã tắt chỉ xem. */
export function GarageCaseAttributeInputs({
  defs,
  values,
  disabled,
  onChange,
}: GarageCaseAttributeInputsProps) {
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
      {rows.map((row) => {
        const def = defs.find((item) => item.id === row.id);
        if (!def) return null;
        return (
          <V2Stack
            key={row.id}
            className={INDENT[Math.min(row.depth, INDENT.length - 1)]}
          >
            <GarageCaseAttributeField
              def={def}
              name={row.name}
              value={values[def.id] ?? ""}
              options={garageAttributeOptions(def, defs, values)}
              disabled={disabled || !def.isActive}
              onChange={(value) =>
                onChange(setGarageDraftAttribute(defs, values, def.id, value))
              }
            />
            {!def.isActive && (
              <V2Text variant="caption" color="muted" className="mb-2">
                {t(
                  "v2.garageCaseConfigForm.inactive",
                  "Thuộc tính đã tắt, chỉ xem",
                )}
              </V2Text>
            )}
          </V2Stack>
        );
      })}
    </DrawerSection>
  );
}
