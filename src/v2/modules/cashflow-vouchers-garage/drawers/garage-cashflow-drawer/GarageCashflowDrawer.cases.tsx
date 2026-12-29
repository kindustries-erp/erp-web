import { Plus } from "lucide-react";
import {
  GARAGE_VOUCHER_MAX_CASE_SPLITS,
  GarageVoucherCaseDebtCard,
  GarageVoucherCaseSplitList,
  GarageVoucherOtherAmount,
  isNonDebtContent,
  type GarageVoucherCaseSplitItem,
} from "@/v2/core/cases-garage";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Icon } from "@/v2/shared/components/atoms/v2-icon";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { GarageCashflowCasePicker } from "../garage-cashflow-case-picker";
import type { GarageCashflowDrawerController } from "./GarageCashflowDrawer.hook";

interface CaseFieldProps {
  ctl: GarageCashflowDrawerController;
}

function CasePicker({
  ctl,
  item,
  index,
}: CaseFieldProps & { item: GarageVoucherCaseSplitItem; index: number }) {
  const { form } = ctl;
  return (
    <GarageCashflowCasePicker
      compact
      value={
        item.caseId
          ? {
              id: item.caseId,
              caseCode: item.caseCode ?? item.caseId,
              status: item.caseStatus,
              statusName: item.caseStatusName,
              licensePlate: item.licensePlate ?? null,
              customerName: null,
            }
          : null
      }
      onChange={(option) => form.splits.pick(index, option)}
      defaultSearch={index === 0 ? form.draft.licensePlate : undefined}
      excludeIds={form.splits.items
        .map((i) => i.caseId)
        .filter((id): id is string => !!id)}
      disabled={ctl.saving}
    />
  );
}

const splitErrorText = ({ t, form }: GarageCashflowDrawerController) =>
  form.splitError
    ? t(`v2.garageCaseVouchers.split.error.${form.splitError}`)
    : null;

/** Phiếu thu lập từ dòng sao kê: chỉ chia số tiền theo phiếu DV, hệ thống tự trừ vào khoản nợ. */
export function GarageCashflowStatementCases({ ctl }: CaseFieldProps) {
  const { form } = ctl;
  return (
    <GarageVoucherCaseSplitList
      total={form.draft.amount}
      items={form.splits.items}
      onChange={form.splits.setItems}
      voucherType={form.draft.voucherType}
      disabled={ctl.saving}
      error={splitErrorText(ctl)}
      renderCasePicker={(item, index) => (
        <CasePicker ctl={ctl} item={item} index={index} />
      )}
    />
  );
}

/** Các phiếu DV kèm bảng khoản phải thu, phải trả để chọn, và ô Khác cho tiền không thuộc phiếu DV nào. */
export function GarageCashflowCases({ ctl }: CaseFieldProps) {
  const { form, t } = ctl;
  const { splits, draft } = form;
  const error = splitErrorText(ctl);
  return (
    <div
      className="flex flex-col gap-2"
      data-testid="garage-voucher-case-split-list"
    >
      {!splits.items.length && (
        <V2Text variant="caption" color="muted">
          {t("v2.garageCaseVouchers.split.empty")}
        </V2Text>
      )}
      {splits.items.map((item, index) => {
        const query = item.caseId ? splits.linesOf(item.caseId) : null;
        return (
          <GarageVoucherCaseDebtCard
            key={item.key}
            item={item}
            index={index}
            casePicker={<CasePicker ctl={ctl} item={item} index={index} />}
            voucherType={draft.voucherType}
            lines={splits.linesOfItem(item)}
            picks={splits.picksOfItem(item)}
            allPicks={splits.allPicks}
            nonDebt={isNonDebtContent(draft)}
            loading={query?.loading}
            loadError={query?.error}
            onRetry={query?.retry}
            onToggle={(line) => splits.toggle(index, line)}
            onAmountChange={(line, amount) =>
              splits.changeAmount(index, line, amount)
            }
            onManualAmountChange={(amount) =>
              splits.changeManual(index, amount)
            }
            onRemove={() => splits.remove(index)}
            onOtherToggle={
              splits.allowsCaseOther
                ? () => splits.toggleOther(index)
                : undefined
            }
            onOtherChange={(other) => splits.changeCaseOther(index, other)}
            otherNoteError={form.splitError === "OTHER_REASON"}
            disabled={ctl.saving}
          />
        );
      })}
      <V2Button
        variant="ghost"
        size="xs"
        className="self-start"
        onClick={splits.add}
        disabled={
          ctl.saving || splits.items.length >= GARAGE_VOUCHER_MAX_CASE_SPLITS
        }
        leftIcon={<V2Icon icon={Plus} size={12} />}
      >
        {t("v2.garageCaseVouchers.split.add")}
      </V2Button>
      {splits.first && (
        <GarageVoucherOtherAmount
          total={splits.total}
          allocated={splits.allocated}
          other={splits.other}
          caseOther={splits.caseOther}
          note={splits.otherNote}
          onOtherChange={splits.changeOther}
          onNoteChange={splits.changeOtherNote}
          noteError={
            form.splitError === "OTHER_REASON" && !splits.otherNote.trim()
              ? error
              : null
          }
          disabled={ctl.saving}
        />
      )}
      {error && (
        <V2Text variant="caption" color="destructive" role="alert">
          {error}
        </V2Text>
      )}
    </div>
  );
}
