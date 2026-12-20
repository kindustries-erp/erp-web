import * as React from "react";
import {
  chartAccountLabel,
  useChartAccountOptionsQuery,
} from "@/v2/core/chart-of-accounts";
import { useGarageItemGroupsQuery } from "../api/queries/useGarageItemGroupsQuery";
import {
  GARAGE_ITEM_ACCOUNT_KEYS,
  type GarageItemAccountKey,
  type GarageItemAccountValues,
} from "../domain/garageItem";

type Translate = (key: string, fallback?: string) => string;
type AccountLabels = Partial<Record<GarageItemAccountKey, string>>;

/** Ô chọn tài khoản gốc: tài khoản con theo chi nhánh và hóa đơn do luồng hạch toán chọn */
export function useGarageItemAccountOptions(enabled: boolean) {
  const accounts = useChartAccountOptionsQuery(enabled);
  return React.useMemo(() => {
    const all = accounts.data ?? [];
    const labelById = new Map(
      all.map((a) => [a.id, chartAccountLabel(a.accountCode, a.accountName)]),
    );
    const accountOptions = all
      .filter((a) => a.isActive && !a.baseAccountId)
      .map((a) => ({ value: a.id, label: labelById.get(a.id) ?? a.id }));
    return { accountOptions, labelById };
  }, [accounts.data]);
}

/**
 * Dữ liệu tra cứu cho drawer mã hàng: nhóm hàng, tài khoản, và tài khoản hiệu lực
 * tính theo form đang nhập (ghi đè trên mã hàng trước, nhóm đang dùng sau).
 */
export function useGarageItemAccountLookups(
  enabled: boolean,
  form: GarageItemAccountValues & { itemGroup: string },
  t: Translate,
) {
  const { accountOptions, labelById } = useGarageItemAccountOptions(enabled);
  const groups = useGarageItemGroupsQuery(enabled);

  return React.useMemo(() => {
    const list = groups.data ?? [];
    const group = list.find(
      (g) => g.groupCode === form.itemGroup && g.isActive,
    );
    const fromGroup = t("v2.itemsGarage.accounts.fromGroup", "Theo nhóm");
    const fromItem = t("v2.itemsGarage.accounts.fromItem", "Ghi đè");
    const groupAccountLabels: AccountLabels = {};
    const effectiveAccountLabels: AccountLabels = {};
    for (const key of GARAGE_ITEM_ACCOUNT_KEYS) {
      const inherited = group?.[key] ? labelById.get(group[key]) : undefined;
      const own = form[key] ? labelById.get(form[key]) : undefined;
      if (inherited) groupAccountLabels[key] = `${fromGroup}: ${inherited}`;
      if (own) effectiveAccountLabels[key] = `${own} (${fromItem})`;
      else if (inherited)
        effectiveAccountLabels[key] = `${inherited} (${fromGroup})`;
    }
    return {
      accountOptions,
      groupOptions: list
        .filter((g) => g.isActive)
        .map((g) => ({
          value: g.groupCode,
          label: `${g.groupCode} — ${g.groupName}`,
        })),
      groupAccountLabels,
      effectiveAccountLabels,
    };
  }, [accountOptions, labelById, groups.data, form, t]);
}
