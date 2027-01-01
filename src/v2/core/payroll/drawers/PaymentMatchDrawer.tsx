import * as React from "react";
import { Link2 } from "lucide-react";
import type { SheetKey } from "@/v2/core/attendance";
import { V2Text } from "@/v2/shared/components/atoms";
import { V2DrawerInfoGrid } from "@/v2/shared/components/molecules/v2-drawer-info-grid";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { usePayrollAction } from "../api/payrollQueries";
import { settlementApi } from "../api/settlementApi";
import { PaymentReceiverTable } from "../components/organisms/payment-panel/PaymentReceiverTable";
import { payMoney } from "../domain/payroll.rules";
import {
  draftOfItems,
  matchError,
  viDate,
  voucherLeft,
  type MatchDraft,
} from "../domain/settlement.rules";
import type { PaymentLine, PayVoucher } from "../domain/settlement.types";
import { usePayrollText } from "../hooks/usePayrollText";

export interface PaymentMatchDrawerProps {
  sheet: SheetKey;
  voucher: PayVoucher;
  lines: PaymentLine[];
  onClose: () => void;
}

/** Chọn người nhận của một phiếu chi. Gợi ý được tích sẵn, chỉ lưu khi người dùng bấm khớp. */
export function PaymentMatchDrawer({
  sheet,
  voucher,
  lines,
  onClose,
}: PaymentMatchDrawerProps) {
  const p = usePayrollText();
  const { t } = useV2Translation();
  const [draft, setDraft] = React.useState<MatchDraft>(() =>
    draftOfItems(voucher.suggestion?.items),
  );
  const left = voucherLeft(voucher);
  const owed = lines.filter((l) => l.remaining > 0);
  const error = matchError(draft, owed, left);
  const save = usePayrollAction(
    () =>
      settlementApi.match(
        sheet,
        voucher.id,
        Object.entries(draft).map(([lineId, amount]) => ({
          lineId,
          amount: amount ?? 0,
        })),
      ),
    "matched",
    onClose,
  );
  return (
    <V2StandardDrawer
      id="payroll-match"
      open
      mode="edit"
      onClose={onClose}
      icon={<Link2 className="h-4 w-4" />}
      title={p("pay.matchTitle", { code: voucher.code })}
      subtitle={p("pay.matchHint")}
      layout="1-column"
      size="md"
      actions={[
        {
          label: t("v2.common.cancel", "Hủy"),
          variant: "outline",
          onClick: onClose,
        },
        {
          label: p("pay.submit", { count: Object.keys(draft).length }),
          primary: true,
          disabled: Boolean(error) || save.isPending,
          loading: save.isPending,
          onClick: () => save.mutate(undefined),
        },
      ]}
    >
      <DrawerSection title={p("pay.voucher")}>
        <V2DrawerInfoGrid
          rows={[
            { key: "date", label: p("pay.date"), value: viDate(voucher.date) },
            {
              key: "amount",
              label: p("pay.voucherAmount"),
              value: payMoney(voucher.amount),
            },
            { key: "left", label: p("pay.voucherLeft"), value: payMoney(left) },
            {
              key: "description",
              label: p("pay.description"),
              value: voucher.description ?? "—",
              className: "col-span-2",
            },
          ]}
        />
      </DrawerSection>
      <DrawerSection title={p("pay.receivers")}>
        <PaymentReceiverTable
          lines={owed}
          left={left}
          value={draft}
          onChange={setDraft}
        />
        {error && error !== "empty" && (
          <V2Text as="p" variant="helper" color="destructive" className="mt-2">
            {p(`pay.errors.${error}`)}
          </V2Text>
        )}
      </DrawerSection>
    </V2StandardDrawer>
  );
}
