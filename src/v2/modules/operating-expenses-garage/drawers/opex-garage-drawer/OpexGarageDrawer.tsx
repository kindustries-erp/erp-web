import * as React from "react";
import {
  OpexNoticeTone,
  OpexRecurringConfirmModal,
  OpexSource,
  OpexSourceNotice,
  isAutoDepreciation,
} from "@/v2/core/operating-expenses";
import {
  V2DrawerLayout,
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
  type DrawerAction,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import "../../opexGarage.locale";
import { useOpexGarageDrawer } from "./OpexGarageDrawer.hook";
import {
  OpexDrawerMode,
  type OpexGarageDrawerProps,
} from "./OpexGarageDrawer.type";
import { OpexGarageFormFields } from "./OpexGarageFormFields";

const TITLE: Record<OpexDrawerMode, string> = {
  [OpexDrawerMode.VIEW]: "viewTitle",
  [OpexDrawerMode.EDIT]: "editTitle",
  [OpexDrawerMode.CREATE]: "createTitle",
  [OpexDrawerMode.DUPLICATE]: "duplicateTitle",
};

/** Drawer xem, sửa, tạo, nhân đôi chi phí garage. Dòng từ phiếu chi chỉ xem. */
export const OpexGarageDrawer: React.FC<OpexGarageDrawerProps> = (props) => {
  const ctl = useOpexGarageDrawer(props);
  const { t, mode, record } = ctl;
  const viewing = mode === OpexDrawerMode.VIEW;
  const locked = !!record?.isReadOnly;
  const k = (key: string) => t(`v2.opexGarage.drawer.${key}`);

  const editingExisting = mode === OpexDrawerMode.EDIT && !!record;
  const backToView = editingExisting
    ? () => props.onModeChange({ mode: OpexDrawerMode.VIEW, record })
    : undefined;

  const actions: DrawerAction[] = viewing
    ? []
    : [
        {
          label: k("cancel"),
          variant: "outline",
          onClick: backToView ?? props.onClose,
          disabled: ctl.saving,
        },
        {
          label: k("save"),
          variant: "primary",
          loading: ctl.saving,
          onClick: () => void ctl.save(),
        },
      ];
  const canEdit = viewing && props.canUpdate && !!record && !locked;

  return (
    <>
      <V2StandardDrawer
        id={`opex-garage-${record?.id ?? "new"}-${mode}`}
        open={!!props.state}
        onClose={props.onClose}
        title={k(TITLE[mode])}
        subtitle={
          record && mode !== OpexDrawerMode.CREATE ? record.period : undefined
        }
        size={V2DrawerSize.MD}
        mode={viewing ? V2DrawerMode.VIEW : V2DrawerMode.EDIT}
        layout={V2DrawerLayout.ONE_COLUMN}
        loading={ctl.loading}
        onToggleEdit={
          canEdit
            ? () => props.onModeChange({ mode: OpexDrawerMode.EDIT, record })
            : undefined
        }
        onCancelEdit={backToView}
        actions={actions}
      >
        <div className="flex flex-col gap-3" data-testid="opex-garage-drawer">
          {locked && (
            <OpexSourceNotice tone={OpexNoticeTone.LOCKED}>
              {k("readOnlyNotice")}
            </OpexSourceNotice>
          )}
          {!locked &&
            record?.source === OpexSource.KGARA_V1 &&
            mode !== OpexDrawerMode.DUPLICATE && (
              <OpexSourceNotice tone={OpexNoticeTone.INFO}>
                {k("v1Notice")}
              </OpexSourceNotice>
            )}
          {isAutoDepreciation(ctl.form.categoryKey, ctl.form.periodYear) && (
            <OpexSourceNotice tone={OpexNoticeTone.INFO}>
              {k("depreciationNotice")}
            </OpexSourceNotice>
          )}
          <OpexGarageFormFields ctl={ctl} viewing={viewing} />
        </div>
      </V2StandardDrawer>
      <OpexRecurringConfirmModal
        open={ctl.scopeOpen}
        futureCount={ctl.futureCount}
        isLoading={ctl.scopeSaving}
        onConfirm={(scope) => void ctl.runScope(scope)}
        onCancel={ctl.closeScope}
      />
    </>
  );
};
OpexGarageDrawer.displayName = "OpexGarageDrawer";
