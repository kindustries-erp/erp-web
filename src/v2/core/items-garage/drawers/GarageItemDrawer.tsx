import {
  DrawerConfirmCloseModal,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageItemFormSections } from "../components/organisms/garage-item-form";
import { GarageItemView } from "../components/organisms/garage-item-view";
import type { GarageItemDrawerState } from "./GarageItemDrawer.hook";
import { useGarageItemDrawer } from "./GarageItemDrawer.hook";

export function GarageItemDrawer(props: GarageItemDrawerState) {
  const { t } = useV2Translation();
  const state = useGarageItemDrawer(props);
  const title = state.creating
    ? t("v2.itemsGarage.form.create", "Thêm mới")
    : state.viewing
      ? t("v2.itemsGarage.form.detail", "Chi tiết")
      : t("v2.itemsGarage.form.edit", "Chỉnh sửa");

  return (
    <>
      <V2StandardDrawer
        id={`garageItem-${props.recordId ?? "new"}`}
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
        subtitle={state.form.itemCode || undefined}
        titleExtra={undefined}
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
                  variant: "outline",
                },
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
          <GarageItemView
            form={state.form}
            accountLabels={state.effectiveAccountLabels}
            t={t}
          />
        ) : (
          <GarageItemFormSections
            form={state.form}
            creating={state.creating}
            errorField={state.errorField}
            errorMessage={state.errorMessage}
            groups={state.groupOptions}
            accounts={state.accountOptions}
            groupAccountLabels={state.groupAccountLabels}
            t={t}
            setField={state.setField}
          />
        )}
      </V2StandardDrawer>
      <DrawerConfirmCloseModal
        open={state.discardOpen}
        intent="cancelEdit"
        onConfirm={state.confirmDiscard}
        onCancel={state.cancelDiscard}
      />
    </>
  );
}
