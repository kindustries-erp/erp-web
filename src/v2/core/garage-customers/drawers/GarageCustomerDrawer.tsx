import { Car, CircleDollarSign, History, Info } from "lucide-react";
import {
  DrawerConfirmCloseModal,
  V2Badge,
  V2StandardDrawer,
  type DrawerAction,
  type V2TabItemData,
} from "@/v2/shared/components";
import { GarageCustomerDrawerBody } from "./GarageCustomerDrawer.body";
import { useGarageCustomerDrawer } from "./GarageCustomerDrawer.hook";
import {
  GarageCustomerDrawerTab,
  type GarageCustomerDrawerProps,
} from "./GarageCustomerDrawer.type";

const k = (key: string) => `v2.garageCustomersPage.${key}`;
const ICON = "h-3.5 w-3.5";

/** Drawer khách garage: xem/sửa thông tin, xe, lịch sử phiếu và công nợ. */
export function GarageCustomerDrawer(props: GarageCustomerDrawerProps) {
  const state = useGarageCustomerDrawer(props);
  const { t } = state;

  const title = state.creating
    ? t(k("drawer.create"), "Thêm khách hàng")
    : state.viewing
      ? t(k("drawer.detail"), "Chi tiết khách hàng")
      : t(k("drawer.edit"), "Sửa khách hàng");

  const tabs: V2TabItemData[] = state.creating
    ? []
    : [
        {
          key: GarageCustomerDrawerTab.INFO,
          label: t(k("tabs.info"), "Thông tin"),
          icon: <Info className={ICON} />,
        },
        {
          key: GarageCustomerDrawerTab.VEHICLES,
          label: t(k("tabs.vehicles"), "Xe"),
          icon: <Car className={ICON} />,
        },
        {
          key: GarageCustomerDrawerTab.HISTORY,
          label: t(k("tabs.history"), "Lịch sử phiếu"),
          icon: <History className={ICON} />,
        },
        {
          key: GarageCustomerDrawerTab.DEBT,
          label: t(k("tabs.debt"), "Công nợ"),
          icon: <CircleDollarSign className={ICON} />,
        },
      ];

  const close: DrawerAction = {
    label: state.viewing
      ? t("v2.common.close", "Đóng")
      : t("v2.common.cancel", "Hủy"),
    onClick: state.viewing ? props.onClose : state.cancelEdit,
    variant: "outline",
    disabled: state.saving,
  };
  const editingInfo =
    !state.viewing && state.tab === GarageCustomerDrawerTab.INFO;
  const actions: DrawerAction[] =
    editingInfo || state.creating
      ? [
          close,
          {
            label: t("v2.common.save", "Lưu"),
            onClick: state.submit,
            primary: true,
            loading: state.saving,
            disabled: state.saving || state.loading,
          },
        ]
      : [close];

  return (
    <>
      <V2StandardDrawer
        id={`garage-customer-${props.recordId ?? "new"}`}
        open={props.open}
        onClose={props.onClose}
        mode={state.creating ? "edit" : state.mode}
        onToggleEdit={
          state.viewing && props.canUpdate
            ? () => {
                state.setMode("edit");
                state.setTab(GarageCustomerDrawerTab.INFO);
              }
            : undefined
        }
        onCancelEdit={
          !state.creating && !state.viewing ? state.cancelEdit : undefined
        }
        title={title}
        subtitle={state.record?.name}
        titleExtra={
          state.record ? (
            <V2Badge variant="outline" size="xs">
              {state.record.code}
            </V2Badge>
          ) : undefined
        }
        layout="1-column"
        size={state.creating ? "md" : "lg"}
        tabs={tabs.length ? tabs : undefined}
        activeTabKey={state.tab}
        onTabChange={state.setTab}
        loading={state.loading}
        confirmOnClose={state.dirty && !state.viewing}
        actions={actions}
      >
        {({ activeTabKey }) => (
          <GarageCustomerDrawerBody
            state={state}
            props={props}
            activeTab={activeTabKey || state.tab}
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
