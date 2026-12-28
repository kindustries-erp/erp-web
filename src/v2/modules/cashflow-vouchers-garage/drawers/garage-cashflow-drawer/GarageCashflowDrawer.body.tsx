import {
  GarageCashflowDrawerEditBody,
  GarageCashflowDrawerParty,
} from "./GarageCashflowDrawer.edit";
import type { GarageCashflowDrawerController } from "./GarageCashflowDrawer.hook";
import {
  GarageCashflowDrawerView,
  GarageCashflowDrawerViewSide,
} from "./GarageCashflowDrawer.view";
import { GarageCashflowDrawerMode as Mode } from "./GarageCashflowDrawer.type";

/** Cột trái của drawer phiếu theo chế độ xem hay tạo/sửa. */
export function GarageCashflowDrawerBody({
  ctl,
  inlineNav = false,
  canUpdate = false,
}: {
  ctl: GarageCashflowDrawerController;
  /** Mục lục nằm trong thân (mobile). Desktop đưa mục lục lên header nên không render ở đây. */
  inlineNav?: boolean;
  /** Được gắn, gỡ sao kê khi xem phiếu. */
  canUpdate?: boolean;
}) {
  if (ctl.mode !== Mode.VIEW)
    return <GarageCashflowDrawerEditBody ctl={ctl} inlineNav={inlineNav} />;
  if (!ctl.record) return null;
  return (
    <GarageCashflowDrawerView
      ctl={ctl}
      record={ctl.record}
      canUpdate={canUpdate}
    />
  );
}

/** Cột phải theo chế độ. */
export function GarageCashflowDrawerSide({
  ctl,
}: {
  ctl: GarageCashflowDrawerController;
}) {
  if (ctl.mode !== Mode.VIEW) return <GarageCashflowDrawerParty ctl={ctl} />;
  return ctl.record ? (
    <GarageCashflowDrawerViewSide ctl={ctl} record={ctl.record} />
  ) : null;
}
