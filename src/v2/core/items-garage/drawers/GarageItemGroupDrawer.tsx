import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { GarageItemGroupFormSections } from "../components/organisms/garage-item-group-form";
import { GarageItemGroupView } from "../components/organisms/garage-item-group-view";
import {
  useGarageItemGroupDrawer,
  type GarageItemGroupDrawerProps,
} from "./GarageItemGroupDrawer.hook";

/** Drawer tạo và sửa nhóm hàng; người chỉ có quyền xem thấy thông tin dạng dòng */
export function GarageItemGroupDrawer(props: GarageItemGroupDrawerProps) {
  const state = useGarageItemGroupDrawer(props);
  const { t } = state;
  const editable = state.creating || props.canUpdate;

  return (
    <V2StandardDrawer
      id={`garageItemGroup-${props.group?.id ?? "new"}`}
      open={props.open}
      onClose={props.onClose}
      mode={editable ? "edit" : "view"}
      title={
        state.creating
          ? t("v2.itemsGarage.groups.create", "Thêm nhóm hàng")
          : t("v2.itemsGarage.groups.edit", "Nhóm hàng")
      }
      subtitle={state.form.groupCode || undefined}
      layout="1-column"
      size="md"
      confirmOnClose={editable && state.dirty}
      actions={[
        {
          label: t("v2.common.close", "Đóng"),
          onClick: props.onClose,
          variant: "outline",
          disabled: state.saving,
        },
        ...(editable
          ? [
              {
                label: t("v2.common.save", "Lưu"),
                onClick: state.submit,
                primary: true,
                loading: state.saving,
                disabled: state.saving,
              },
            ]
          : []),
      ]}
    >
      {editable ? (
        <GarageItemGroupFormSections
          form={state.form}
          accounts={state.accountOptions}
          errorField={state.errorField}
          errorMessage={state.errorMessage}
          t={t}
          setField={state.setField}
        />
      ) : (
        <GarageItemGroupView
          form={state.form}
          accountLabels={state.accountLabels}
          t={t}
        />
      )}
    </V2StandardDrawer>
  );
}
