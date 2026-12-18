import * as React from "react";
import {
  DrawerField,
  DrawerSection,
  V2Combobox,
  V2Text,
} from "@/v2/shared/components";
import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowStatementGapsQuery } from "../../api/queries/useCashflowImportQueries";
import { CashflowStatementGaps } from "../../components/molecules/cashflow-statement-gaps";
import { accountLabel, lastUploadText } from "./CashflowImportDrawer.helper";
import type { useCashflowImportDrawer } from "./CashflowImportDrawer.hook";

export interface CashflowImportAccountProps {
  state: ReturnType<typeof useCashflowImportDrawer>;
  sourceType: CashflowSourceType;
  disabled: boolean;
}

/** Ô tài khoản dùng chung hai tab, kèm lần import cuối và các khoảng đang thiếu sao kê. */
export const CashflowImportAccount: React.FC<CashflowImportAccountProps> = ({
  state,
  sourceType,
  disabled,
}) => {
  const k = (key: string) => state.t(`v2.cashflowManagement.import.${key}`);
  const { account } = state;
  const gaps = useCashflowStatementGapsQuery(sourceType, account?.id ?? null);
  // Tài khoản chưa import lần nào thì không có gì để dò.
  const unknown =
    account?.lastUploadDate &&
    (gaps.isError
      ? k("gaps.error")
      : gaps.data?.status === "NO_BALANCE" && k("gaps.noBalance"));

  return (
    <DrawerSection title={k(`account.${sourceType}`)}>
      <DrawerField label={k(`account.${sourceType}`)} required>
        <V2Combobox
          options={state.accounts.map((a) => ({
            value: a.id,
            label: accountLabel(a),
            description: lastUploadText(a, state.t),
          }))}
          value={state.accountId}
          onValueChange={state.setAccountId}
          disabled={disabled}
          aria-label={k(`account.${sourceType}`)}
        />
        {account && (
          <div className="mt-1 flex flex-col gap-2">
            <V2Text
              variant="caption"
              data-testid="import-last-upload"
              className="text-muted-foreground"
            >
              {lastUploadText(account, state.t)}
            </V2Text>
            {unknown && (
              <V2Text variant="caption" className="text-muted-foreground">
                {unknown}
              </V2Text>
            )}
            <CashflowStatementGaps
              key={account.id}
              title={k("gaps.title")}
              gaps={gaps.data?.gaps ?? []}
            />
          </div>
        )}
      </DrawerField>
    </DrawerSection>
  );
};
CashflowImportAccount.displayName = "CashflowImportAccount";
