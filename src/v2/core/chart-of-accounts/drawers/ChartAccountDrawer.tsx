import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import {
  DrawerConfirmCloseModal,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { ChartAccountFormSections } from "../components/organisms/chart-account-form";
import { ChartAccountView } from "../components/organisms/chart-account-view";
import type { ChartAccountDrawerState } from "./ChartAccountDrawer.hook";
import { useChartAccountDrawer } from "./ChartAccountDrawer.hook";

export function ChartAccountDrawer(props: ChartAccountDrawerState) {
  const { t } = useV2Translation();
  const state = useChartAccountDrawer(props);
  const title = state.creating
    ? t("v2.chartOfAccounts.form.create", "Thêm tài khoản mới")
    : state.viewing
      ? t("v2.chartOfAccounts.form.detail", "Chi tiết tài khoản")
      : t("v2.chartOfAccounts.form.edit", "Sửa tài khoản");

  return (
    <>
      <V2StandardDrawer
        id={`chartAccount-${props.recordId ?? "new"}`}
        open={props.open}
        onClose={props.onClose}
        mode={state.creating ? "edit" : state.mode}
        onToggleEdit={
          state.viewing && props.canUpdate
            ? () => state.setMode("edit")
            : undefined
        }
        onCancelEdit={
          !state.creating && !state.viewing ? state.cancelEdit : undefined
        }
        title={title}
        subtitle={state.form.accountCode || undefined}
        layout="1-column"
        size="md"
        loading={state.loading}
        confirmOnClose={state.dirty && !state.viewing}
        actions={
          state.viewing
            ? [
                {
                  label: t("v2.common.close", "Đóng"),
                  onClick: props.onClose,
                  variant: "outline" as const,
                },
                ...(state.canGenerate
                  ? [
                      {
                        label: t(
                          "v2.chartOfAccounts.generate.action",
                          "Sinh tài khoản con",
                        ),
                        onClick: () => state.setGenerateOpen(true),
                        primary: true,
                        loading: state.generating,
                        disabled: state.generating || state.loading,
                      },
                    ]
                  : []),
              ]
            : [
                {
                  label: t("v2.common.cancel", "Hủy"),
                  onClick: state.cancelEdit,
                  variant: "outline",
                  disabled: state.saving,
                },
                {
                  label: t("v2.common.save", "Lưu"),
                  onClick: state.submit,
                  primary: true,
                  loading: state.saving,
                  disabled: state.saving || state.loading,
                },
              ]
        }
      >
        {state.viewing ? (
          <ChartAccountView
            form={state.form}
            parentLabel={state.parentLabel}
            branchLabel={state.branchLabel}
            invoiceLabel={state.invoiceLabel}
            splitLabel={state.splitLabel}
            t={t}
          />
        ) : (
          <ChartAccountFormSections
            form={state.form}
            parentOptions={state.parentOptions}
            errorField={state.errorField}
            errorMessage={state.errorMessage}
            isChild={state.isChild}
            t={t}
            setField={state.setField}
          />
        )}
      </V2StandardDrawer>
      <V2ConfirmModal
        open={state.generateOpen}
        variant="warning"
        title={t("v2.chartOfAccounts.generate.title", "Sinh tài khoản con")}
        message={t(
          "v2.chartOfAccounts.generate.message",
          "Hệ thống sinh tài khoản con cho mọi tài khoản lá bên dưới, theo từng chi nhánh có mã số và hai trạng thái có, không hóa đơn. Tài khoản đã có được giữ nguyên. Sau khi sinh, tài khoản lá gốc không hạch toán thẳng được nữa.",
        )}
        confirmLabel={t(
          "v2.chartOfAccounts.generate.confirm",
          "Sinh tài khoản",
        )}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        isLoading={state.generating}
        onConfirm={state.confirmGenerate}
        onCancel={() => state.setGenerateOpen(false)}
      />
      <DrawerConfirmCloseModal
        open={state.discardOpen}
        intent="cancelEdit"
        onConfirm={state.confirmDiscard}
        onCancel={state.cancelDiscard}
      />
    </>
  );
}
