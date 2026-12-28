import { CashflowManagementPaymentQr } from "../../components/molecules/cashflow-management-payment-qr";
import { V2PendingFilesField } from "@/v2/shared/components/molecules";
import {
  V2SectionNav,
  V2SectionNavVariant,
} from "@/v2/shared/components/molecules/v2-section-nav";
import {
  V2DrawerLayout,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { CASHFLOW_MANAGEMENT_MAX_FILES } from "../../api/cashflowManagementFilesApi";
import {
  CashflowVoucherFormMain,
  CashflowVoucherFormParty,
} from "../cashflow-voucher-form";
import {
  useCashflowManualDrawer,
  type CashflowManualDrawerProps,
} from "./CashflowManualDrawer.hook";

/** Drawer nhập tay một giao dịch cho tab Sao kê NH hoặc Sổ quỹ: hai cột, có mục lục. */
export function CashflowManualDrawer(props: CashflowManualDrawerProps) {
  const state = useCashflowManualDrawer(props);
  const { isMobile } = useViewport();
  const { t, form, nav } = state;
  const sectionNav = (variant: V2SectionNavVariant) => (
    <V2SectionNav
      variant={variant}
      items={nav.items}
      ariaLabel={t("v2.cashflowManagement.voucherForm.sectionNav")}
      scrollRootRef={nav.scrollRootRef}
    />
  );
  const shared = {
    sourceType: props.sourceType,
    form,
    onChange: state.change,
    errorField: state.errorField,
    disabled: state.saving,
  };

  return (
    <V2StandardDrawer
      id="cashflow-manual-create"
      open={props.open}
      onClose={props.onClose}
      mode="edit"
      title={t(`v2.cashflowManagement.manual.title.${props.sourceType}`)}
      layout={V2DrawerLayout.TWO_COLUMNS}
      size={V2DrawerSize.XL}
      collapsibleRightPanel
      loading={state.loading}
      confirmOnClose={state.dirty}
      headerNav={isMobile ? undefined : sectionNav(V2SectionNavVariant.HEADER)}
      rightPanel={
        <CashflowVoucherFormParty
          {...shared}
          qrSlot={
            props.sourceType === "BANK" && (
              <CashflowManagementPaymentQr
                direction={form.direction}
                amount={form.amount}
                description={form.description}
                bankAccountId={form.accountId}
                correspondent={{
                  bank: form.correspondentBank,
                  accountNumber: form.correspondentAccount,
                  accountName: form.correspondentName || form.partnerLabel,
                }}
                onCorrespondentChange={({ bank, accountNumber }) =>
                  state.change({
                    ...(bank !== undefined && { correspondentBank: bank }),
                    ...(accountNumber !== undefined && {
                      correspondentAccount: accountNumber ?? "",
                    }),
                  })
                }
              />
            )
          }
        />
      }
      actions={[
        {
          label: t("v2.cashflowManagement.form.close"),
          onClick: props.onClose,
          variant: "outline",
          disabled: state.saving,
        },
        {
          label: t("v2.common.save", "Lưu"),
          onClick: () => void state.submit(),
          primary: true,
          loading: state.saving,
          disabled: state.saving,
        },
      ]}
    >
      <div
        ref={nav.bodyRef}
        className="flex flex-col gap-3"
        data-testid="cashflow-manual-drawer"
      >
        {isMobile && sectionNav(V2SectionNavVariant.BODY)}
        <CashflowVoucherFormMain
          {...shared}
          accountOptions={state.accountOptions}
          branchOptions={state.branchOptions}
          attachmentSlot={
            <V2PendingFilesField
              files={state.pendingFiles}
              compact
              onAdd={state.addPendingFiles}
              onRemove={state.removePendingFile}
              maxFiles={CASHFLOW_MANAGEMENT_MAX_FILES}
              disabled={state.saving}
            />
          }
        />
      </div>
    </V2StandardDrawer>
  );
}
