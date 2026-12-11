import * as React from "react";
import {
  V2DrawerLayout,
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { GarageCaseStatusBadge } from "../garage-case-status-badge";
import { GarageCaseStatusSelect } from "../garage-case-status-select";
import {
  buildGarageCaseDetailViewTabs,
  buildGarageCaseDrawerTabs,
  resolveGarageQuoteMode,
} from "./GarageCaseDrawer.tabs";
import "../garage-case-print/garageCasePrint.locale";
import {
  buildGarageCaseDrawerActions,
  buildGarageCaseDrawerPrintItems,
} from "./GarageCaseDrawer.edit";
import { GarageCaseDrawerSkeleton } from "./GarageCaseDrawerSkeleton";
import { GarageCaseQuoteModeSwitch } from "./GarageCaseQuoteModeSwitch";
import {
  GarageCaseDetailView,
  GarageCaseDrawerSection,
  type GarageCaseDrawerProps,
} from "./GarageCaseDrawer.type";

/** Vỏ drawer phiếu dịch vụ: tiêu đề, 3 tab, chế độ xem và cột phải. Nội dung do nơi dùng truyền vào. */
export function GarageCaseDrawer(props: GarageCaseDrawerProps) {
  const { t } = useV2Translation();
  const { caseRecord, loading, section, detailView } = props;
  const content = loading
    ? {
        ...props,
        badges: undefined,
        panels: {},
        rightPanel: (
          <GarageCaseDrawerSkeleton
            rows={3}
            testId="garage-case-drawer-side-skeleton"
          />
        ),
        financialsRightPanel: undefined,
      }
    : props;
  const title = t("v2.garageCases.caseDrawer.title", "Sổ báo giá");
  const { isMobile } = useViewport();
  const edit = loading ? undefined : props.edit;
  const editing = Boolean(edit?.editing);
  const [collapsed, setCollapsed] = React.useState(false);
  const showDetailViews =
    section === GarageCaseDrawerSection.DETAIL && !loading;
  const { onQuoteModeChange } = props;
  const quoteModeSwitch =
    showDetailViews &&
    detailView === GarageCaseDetailView.QUOTE &&
    props.panels.entry &&
    onQuoteModeChange ? (
      <GarageCaseQuoteModeSwitch
        value={resolveGarageQuoteMode(props)}
        onChange={onQuoteModeChange}
      />
    ) : undefined;
  // Form sửa nằm ở cột phải: bắt đầu sửa thì mở lại cột đang thu gọn.
  const [wasEditing, setWasEditing] = React.useState(editing);
  if (wasEditing !== editing) {
    setWasEditing(editing);
    if (editing) setCollapsed(false);
  }

  return (
    <V2StandardDrawer
      id="garage-case-drawer"
      open={props.open}
      onClose={props.onClose}
      mode={editing ? V2DrawerMode.EDIT : V2DrawerMode.VIEW}
      onToggleEdit={editing ? undefined : edit?.onStart}
      onCancelEdit={editing ? edit?.onCancel : undefined}
      confirmOnClose={editing && Boolean(edit?.dirty)}
      actions={buildGarageCaseDrawerActions(
        t,
        edit,
        isMobile,
        caseRecord ? props.sync : undefined,
        props.onOpenLinkedDocs,
        props.linkedDocsCount ?? props.badges?.documents,
      )}
      actionDropdownItems={buildGarageCaseDrawerPrintItems(
        t,
        caseRecord && !loading ? props.print : undefined,
        editing,
      )}
      actionDropdownTriggerLabel={t(
        "v2.garageCasePrint.menu.trigger",
        "In báo giá",
      )}
      isRightPanelCollapsed={collapsed}
      onRightPanelCollapseChange={setCollapsed}
      size={V2DrawerSize.XL}
      layout={V2DrawerLayout.TWO_COLUMNS}
      title={caseRecord ? `${title}: ${caseRecord.caseCode}` : title}
      titleExtra={
        props.statusChange && !editing && !loading ? (
          <GarageCaseStatusSelect {...props.statusChange} />
        ) : (
          <GarageCaseStatusBadge status={caseRecord?.statusName} />
        )
      }
      miniView={props.miniView}
      error={props.error}
      tabs={buildGarageCaseDrawerTabs(t, content)}
      activeTabKey={section}
      onTabChange={(key) =>
        props.onSectionChange(key as GarageCaseDrawerSection)
      }
      leftTabs={
        showDetailViews ? buildGarageCaseDetailViewTabs(t, content) : undefined
      }
      leftTabExtra={quoteModeSwitch}
      activeLeftTabKey={detailView}
      onLeftTabChange={(key) =>
        props.onDetailViewChange(key as GarageCaseDetailView)
      }
    >
      {loading ? (
        <GarageCaseDrawerSkeleton
          rows={5}
          testId="garage-case-drawer-main-skeleton"
        />
      ) : null}
    </V2StandardDrawer>
  );
}
