import * as React from "react";
import {
  V2DrawerLayout,
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import {
  V2SectionNav,
  V2SectionNavVariant,
} from "@/v2/shared/components/molecules/v2-section-nav";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { GarageCaseInvoiceWarningBadge } from "../garage-case-invoice-lines/GarageCaseInvoiceWarningBadge";
import { GarageCaseStatusBadge } from "../garage-case-status-badge";
import { GarageCaseStatusSelect } from "../garage-case-status-select";
import { buildGarageCaseDrawerTabs } from "./GarageCaseDrawer.tabs";
import "../garage-case-print/garageCasePrint.locale";
import {
  buildGarageCaseDrawerActions,
  buildGarageCaseDrawerPrintItems,
} from "./CasesGarageDrawer.edit";
import { GarageCaseDrawerSkeleton } from "./GarageCaseDrawerSkeleton";
import { useGarageCaseSectionNav } from "./useGarageCaseSectionNav";
import {
  GarageCaseDrawerSection,
  type CasesGarageDrawerProps,
} from "./CasesGarageDrawer.type";

/** Vỏ drawer phiếu dịch vụ dùng chung cho cả tạo mới (`createMode`) và xem/sửa chi tiết. */
export function CasesGarageDrawer(props: CasesGarageDrawerProps) {
  const { t } = useV2Translation();
  const {
    caseRecord,
    loading,
    createMode = false,
    section = GarageCaseDrawerSection.DETAIL,
  } = props;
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
  const defaultTitle = t("v2.garageCases.caseDrawer.title", "Sổ báo giá");
  const resolvedTitle =
    props.title ??
    (caseRecord ? `${defaultTitle}: ${caseRecord.caseCode}` : defaultTitle);
  const { isMobile } = useViewport();
  const edit = loading ? undefined : props.edit;
  const editing = createMode ? true : Boolean(edit?.editing);
  const [collapsed, setCollapsed] = React.useState(false);
  const sectionNav = useGarageCaseSectionNav(props.entryProgress, editing);
  const showHeaderNav =
    !isMobile &&
    !loading &&
    (createMode || section === GarageCaseDrawerSection.DETAIL) &&
    sectionNav.items.length > 0;
  const headerNav = showHeaderNav ? (
    <V2SectionNav
      variant={V2SectionNavVariant.HEADER}
      items={sectionNav.items}
      ariaLabel={t("v2.garageCaseEntry.progressNav", "Tiến độ phiếu")}
      scrollRootRef={sectionNav.scrollRootRef}
    />
  ) : undefined;
  // Form sửa nằm ở cột phải: bắt đầu sửa thì mở lại cột đang thu gọn.
  const [wasEditing, setWasEditing] = React.useState(editing);
  if (wasEditing !== editing) {
    setWasEditing(editing);
    if (editing) setCollapsed(false);
  }

  const actions = buildGarageCaseDrawerActions(
    t,
    edit,
    isMobile,
    caseRecord && !createMode ? props.sync : undefined,
    createMode ? undefined : props.onOpenLinkedDocs,
    props.linkedDocsCount ?? props.badges?.documents,
    caseRecord && !createMode ? props.onClone : undefined,
    createMode
      ? {
          createMode: true,
          saveLabel: props.saveLabel,
          cancelLabel: props.cancelLabel,
          saveDisabled: props.saveDisabled,
        }
      : undefined,
    caseRecord && !createMode ? props.onReconcile : undefined,
  );
  const extra = editing && !loading ? (props.extraActions ?? []) : [];

  const createLeftPanel =
    createMode && !loading && props.panels.entry ? (
      <div ref={sectionNav.anchorRef} data-testid="case-garage-create-body">
        {props.panels.entry}
      </div>
    ) : undefined;

  return (
    <V2StandardDrawer
      id={props.id ?? "garage-case-drawer"}
      open={props.open}
      onClose={props.onClose}
      mode={editing ? V2DrawerMode.EDIT : V2DrawerMode.VIEW}
      onToggleEdit={createMode || editing ? undefined : edit?.onStart}
      onCancelEdit={createMode || !editing ? undefined : edit?.onCancel}
      confirmOnClose={editing && Boolean(edit?.dirty)}
      actions={extra.length ? [...extra, ...(actions ?? [])] : actions}
      actionDropdownItems={buildGarageCaseDrawerPrintItems(
        t,
        (createMode || caseRecord) && !loading ? props.print : undefined,
        editing,
      )}
      actionDropdownTriggerLabel={t(
        "v2.garageCasePrint.menu.trigger",
        "In báo giá",
      )}
      footerLeft={
        !createMode && caseRecord && props.statusChange ? (
          <GarageCaseStatusSelect
            {...props.statusChange}
            variant="footer-button"
          />
        ) : undefined
      }
      isRightPanelCollapsed={collapsed}
      onRightPanelCollapseChange={setCollapsed}
      size={V2DrawerSize.XL}
      layout={V2DrawerLayout.TWO_COLUMNS}
      // Tab Chi tiết (desktop): thân drawer cố định, chỉ bảng Hạng mục và cột phải tự cuộn.
      fillHeight={
        !createMode &&
        !loading &&
        !isMobile &&
        section === GarageCaseDrawerSection.DETAIL
      }
      icon={props.icon}
      title={resolvedTitle}
      subtitle={props.subtitle}
      headerNav={headerNav}
      titleExtra={
        createMode ? undefined : (
          <>
            <GarageCaseStatusBadge status={caseRecord?.statusName} />
            {loading ? null : (
              <GarageCaseInvoiceWarningBadge
                summary={caseRecord?.invoiceLinesSummary}
              />
            )}
          </>
        )
      }
      miniView={createMode ? undefined : props.miniView}
      error={props.error}
      tabs={
        createMode
          ? undefined
          : buildGarageCaseDrawerTabs(t, content, sectionNav.anchorRef)
      }
      activeTabKey={createMode ? undefined : section}
      onTabChange={
        createMode
          ? undefined
          : (key) => props.onSectionChange?.(key as GarageCaseDrawerSection)
      }
      leftPanel={createLeftPanel}
      rightPanel={createMode ? content.rightPanel : undefined}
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
