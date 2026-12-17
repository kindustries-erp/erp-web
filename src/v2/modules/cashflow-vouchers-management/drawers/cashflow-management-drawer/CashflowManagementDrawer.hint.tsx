import * as React from "react";
import { V2InfoHint } from "@/v2/shared/components/molecules/v2-info-hint";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../cashflowManagement.locale";

/** Icon giải thích của một mục trong drawer. `hintKey` tính từ `v2.cashflowManagement`. */
export const CashflowDrawerHint: React.FC<{
  hintKey: string;
  section: string;
}> = ({ hintKey, section }) => {
  const { t } = useV2Translation();
  return (
    <V2InfoHint
      content={t(`v2.cashflowManagement.${hintKey}`)}
      ariaLabel={t("v2.cashflowManagement.drawer.hintLabel", { section })}
      title={section}
      data-testid={`cashflow-hint-${hintKey.split(".")[0]}`}
    />
  );
};
CashflowDrawerHint.displayName = "CashflowDrawerHint";
