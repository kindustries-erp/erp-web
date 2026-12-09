import * as React from "react";
import { V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { groupFormulaCatalog } from "../../../model";

const FORMULA_GROUPS = groupFormulaCatalog();

/** Nội dung popover `?` trên thanh công thức: mẹo nhập công thức, hàm theo nhóm và phím tắt. */
export const FormulaHelpContent: React.FC = () => {
  const { t } = useV2Translation();
  const raw = t("v2.spreadsheet.formula.helpShortcutList", {
    returnObjects: true,
  }) as unknown;
  const shortcuts = Array.isArray(raw) ? (raw as string[]) : [];

  return (
    <V2Stack gap="sm" className="max-h-[70vh] w-80 overflow-y-auto">
      <V2Text variant="body-sm" weight="semibold">
        {t("v2.spreadsheet.formula.helpTitle")}
      </V2Text>
      <V2Text variant="body-sm" color="muted">
        {t("v2.spreadsheet.formula.helpPointClick")}
      </V2Text>
      <V2Text variant="body-sm" color="muted">
        {t("v2.spreadsheet.formula.helpAutocomplete")}
      </V2Text>
      <V2Stack gap="xs" className="border-t border-border pt-1.5">
        <V2Text variant="body-sm" weight="medium">
          {t("v2.spreadsheet.formula.helpFunctionsTitle")}
        </V2Text>
        {FORMULA_GROUPS.map(({ category, names }) => (
          <V2Text
            key={category}
            as="div"
            variant="caption"
            data-formula-category={category}
          >
            <V2Text as="span" variant="caption" weight="semibold">
              {t(`v2.spreadsheet.formula.category.${category}`)}:
            </V2Text>{" "}
            {names.join(", ")}
          </V2Text>
        ))}
      </V2Stack>
      <V2Stack gap="xs" className="border-t border-border pt-1.5">
        <V2Text variant="body-sm" weight="medium">
          {t("v2.spreadsheet.formula.helpShortcutsTitle")}
        </V2Text>
        {shortcuts.map((line) => (
          <V2Text key={line} as="div" variant="caption">
            {line}
          </V2Text>
        ))}
      </V2Stack>
    </V2Stack>
  );
};
