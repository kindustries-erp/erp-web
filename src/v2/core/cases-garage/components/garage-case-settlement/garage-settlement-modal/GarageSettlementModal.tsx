import type * as React from "react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { hasFlowErrors } from "@/v2/shared/api/flowResult";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatDebtInvoiceMoney as money } from "../../garage-case-debt-invoices";
import { settlementPartyLabel } from "../garageCaseSettlement.helper";
import { isNettingOnly } from "../garageSettlementDraft.helper";
import {
  GarageSettlementPreview,
  type GarageSettlementPreviewProps,
} from "../garage-settlement-preview";
import {
  GarageSettlementMoney,
  type GarageSettlementMoneyProps,
} from "./GarageSettlementMoney";

const KEY = "v2.garageCaseSettlement";

export interface GarageSettlementModalProps
  extends
    Omit<GarageSettlementMoneyProps, "disabled">,
    Pick<
      GarageSettlementPreviewProps,
      "error" | "result" | "loading" | "failure"
    > {
  /** Danh sách hóa đơn; bỏ trống khi khoản đủ hóa đơn hoặc không có quyền. */
  invoicePicker?: React.ReactNode;
  saving: boolean;
  onSave: () => void;
  onClose: () => void;
}

/** Thu, chi hoặc bổ sung chứng từ cho một khoản: chọn tiền, chọn hóa đơn, xem trước rồi lưu một lần. */
export function GarageSettlementModal({
  invoicePicker,
  error,
  result,
  loading,
  failure,
  saving,
  onSave,
  onClose,
  ...moneyProps
}: GarageSettlementModalProps) {
  const { t } = useV2Translation();
  const { line, sources } = moneyProps;
  const paying = sources[0].kind === "STATEMENT";
  const title = paying
    ? t(`${KEY}.modal.titlePay.${line.direction}`)
    : t(`${KEY}.modal.titleComplete`);
  const ready = !error && !loading && !!result && !hasFlowErrors(result.issues);
  const hasMoney = sources.some((s) => s.kind !== "NONE");

  return (
    <V2Modal
      open
      onOpenChange={(open) => !open && !saving && onClose()}
      disableInteractOutsideClose
      title={`${title} · ${settlementPartyLabel(line, t)}`}
      description={t(`${KEY}.modal.left`, { amount: money(line.outstanding) })}
      size="lg"
      // Phải nằm trên drawer. Điện thoại mở toàn màn hình.
      className="z-[700] max-md:h-dvh max-md:max-h-dvh max-md:rounded-none"
      overlayClassName="z-[699]"
      footer={
        <>
          <V2Button
            size="sm"
            variant="outline"
            className="min-h-11 md:min-h-0"
            disabled={saving}
            onClick={onClose}
          >
            {t(`${KEY}.action.cancel`)}
          </V2Button>
          <V2Button
            size="sm"
            className="min-h-11 md:min-h-0"
            disabled={!ready}
            isLoading={saving}
            onClick={onSave}
          >
            {t(`${KEY}.action.save`)}
          </V2Button>
        </>
      }
    >
      <V2Stack gap="md" data-testid="settlement-modal">
        {isNettingOnly(moneyProps.draft) && !invoicePicker && (
          <V2Text variant="body-sm" color="muted">
            {t(`${KEY}.modal.nettingOnly`)}
          </V2Text>
        )}
        {hasMoney && (
          <GarageSettlementMoney {...moneyProps} disabled={saving} />
        )}
        {(line.invoices.length > 0 || invoicePicker) && (
          <V2Stack gap="xs">
            <V2Text variant="body-sm" weight="semibold">
              {t(`${KEY}.modal.invoiceTitle`)}
            </V2Text>
            {line.invoices.map((row) => (
              <V2Stack
                key={row.id}
                className="flex-row flex-wrap items-center gap-2"
              >
                <V2Text variant="body-sm" className="tabular-nums">
                  {`${row.code} · ${money(row.amount)}`}
                </V2Text>
                <V2Badge size="xs" variant="success">
                  {t(`${KEY}.modal.allocated`)}
                </V2Badge>
              </V2Stack>
            ))}
            {invoicePicker}
            {invoicePicker && paying && (
              <V2Text variant="caption" color="muted">
                {t(`${KEY}.modal.invoiceLater`)}
              </V2Text>
            )}
          </V2Stack>
        )}
        <GarageSettlementPreview
          title="save"
          direction={line.direction}
          error={error}
          result={result}
          loading={loading}
          failure={failure}
        />
      </V2Stack>
    </V2Modal>
  );
}
