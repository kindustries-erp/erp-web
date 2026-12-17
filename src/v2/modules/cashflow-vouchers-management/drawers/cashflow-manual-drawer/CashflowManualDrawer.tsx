import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { CashflowManualFormSections } from "./CashflowManualDrawer.form";
import {
  useCashflowManualDrawer,
  type CashflowManualDrawerProps,
} from "./CashflowManualDrawer.hook";

/** Drawer nhập tay một giao dịch cho tab Sao kê NH hoặc Sổ quỹ. */
export function CashflowManualDrawer(props: CashflowManualDrawerProps) {
  const state = useCashflowManualDrawer(props);
  const { t } = state;

  return (
    <V2StandardDrawer
      id="cashflow-manual-create"
      open={props.open}
      onClose={props.onClose}
      mode="edit"
      title={t(`v2.cashflowManagement.manual.title.${props.sourceType}`)}
      layout="1-column"
      size="md"
      loading={state.loading}
      confirmOnClose={state.dirty}
      actions={[
        {
          label: t("v2.common.cancel", "Hủy"),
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
      <CashflowManualFormSections
        sourceType={props.sourceType}
        form={state.form}
        accountOptions={state.accountOptions}
        branchOptions={state.branchOptions}
        errorField={state.errorField}
        onChange={state.change}
      />
    </V2StandardDrawer>
  );
}
