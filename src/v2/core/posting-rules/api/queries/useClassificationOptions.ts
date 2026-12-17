import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CASHFLOW_PURPOSES_BY_CLASSIFICATION,
  cashflowAttributeLabels,
  type CashflowClassification,
} from "@/v2/core/cashflow-vouchers";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { DEFAULT_RULE_CODE, type PostingScope } from "../../domain/postingRule";
import { fetchInvoiceCategories } from "../postingRulesApi";
import { postingRulesKeys } from "./postingRulesKeys";

/** Mã phân loại chọn được theo phạm vi, và nhãn để hiển thị mã đã lưu */
export function useClassificationOptions() {
  const { t, locale } = useV2Translation();
  const categories = useQuery({
    queryKey: postingRulesKeys.invoiceCategories(),
    queryFn: fetchInvoiceCategories,
    staleTime: 60_000,
  });

  return React.useMemo(() => {
    const fallback = {
      value: DEFAULT_RULE_CODE,
      label: t("v2.postingRules.defaultRule", "Mặc định"),
    };
    const labels = cashflowAttributeLabels[locale];
    const byScope: Record<PostingScope, { value: string; label: string }[]> = {
      INVOICE: [
        fallback,
        ...(categories.data ?? []).map((c) => ({
          value: c.code,
          label: c.name,
        })),
      ],
      CASHFLOW: [
        fallback,
        ...(
          Object.entries(CASHFLOW_PURPOSES_BY_CLASSIFICATION) as [
            CashflowClassification,
            readonly (keyof typeof labels.purpose)[],
          ][]
        ).flatMap(([group, purposes]) =>
          purposes.map((purpose) => ({
            value: `${group}:${purpose}`,
            label: `${labels.classification[group]} · ${labels.purpose[purpose]}`,
          })),
        ),
      ],
    };
    const labelOf = (scope: PostingScope, code: string) =>
      byScope[scope].find((o) => o.value === code)?.label ?? code;
    return { byScope, labelOf };
  }, [categories.data, locale, t]);
}
