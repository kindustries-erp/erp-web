import * as React from "react";
import { FileText, Link2 } from "lucide-react";
import { V2StandardDrawer } from "@/v2/shared/components";
import {
  V2DrawerLayout,
  V2DrawerSize,
  type V2TabItemData,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import {
  findV2ScrollParent,
  V2SectionNav,
  V2SectionNavVariant,
} from "@/v2/shared/components/molecules/v2-section-nav";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ProcurementDrawerProps } from "../../../procurement.drawer.type";
import { ProcurementDiscardModal } from "../../ProcurementDiscardModal";
import { SubmitApprovalModal } from "../submit-approval-modal";
import { ProcurementStatusBadge } from "../../molecules/procurement-status-badge";
import {
  useProcurementRequestDrawer,
  type ProcurementDrawerTabKey,
} from "./ProcurementRequestDrawer.hook";
import {
  ProcurementRequestDrawerBody,
  ProcurementRequestDrawerSide,
} from "./ProcurementRequestDrawer.body";
import { ProcurementRequestRelatedTab } from "./tabs/ProcurementRequestRelatedTab";
import { useProcurementDrawerActions } from "./ProcurementRequestDrawer.biz.hook";

/**
 * Drawer đề nghị mua chuẩn V2: tab Chi tiết 2 cột (phải: Tổng quan, nhật ký duyệt), mục lục
 * tiến độ trên header (mobile: dính đầu thân), tab Chứng từ liên kết 1 cột khi xem.
 */
export function ProcurementRequestDrawer(props: ProcurementDrawerProps) {
  const { t } = useV2Translation();
  const state = useProcurementRequestDrawer(props);
  const title = state.creating
    ? t("v2.procurement.drawer.createRequest", "Tạo đề nghị mua")
    : state.viewing
      ? t("v2.procurement.drawer.request", "Đề nghị mua")
      : t("v2.procurement.drawer.editRequest", "Sửa đề nghị mua");

  const tabs: V2TabItemData[] = React.useMemo(() => {
    if (state.creating) return [];
    return [
      {
        key: "general",
        label: t("v2.procurement.drawer.tabGeneral", "Chi tiết"),
        icon: <FileText className="h-4 w-4" />,
      },
      {
        key: "traceability",
        label: t("v2.procurement.drawer.tabTraceability", "Chứng từ liên kết"),
        icon: <Link2 className="h-4 w-4" />,
      },
    ];
  }, [state.creating, t]);

  const { actions, actionDropdownItems } = useProcurementDrawerActions({
    viewing: state.viewing,
    canUpdate: props.canUpdate,
    availableActions: state.availableActions,
    detail: state.detail,
    saving: state.saving,
    loading: state.loading,
    onClose: props.onClose,
    onCancelEdit: state.cancelEdit,
    onSubmit: state.submit,
    creating: state.creating,
    canSubmitRequest: Boolean(props.submitFromDrawer),
    onSubmitRequest: state.submitRequest,
    onTransition: props.onTransition,
  });

  const isGeneral = state.tab === "general";
  const detail = state.detail;
  const onOrderFromRequest = props.onOrderFromRequest;
  const { isMobile } = useViewport();
  const bodyRef = state.nav.bodyRef;
  // Vùng cuộn của thân drawer, đọc khi cần (lúc mục lục mount, thân đã có trong DOM).
  const scrollRootRef = React.useMemo(
    () => ({
      get current() {
        return findV2ScrollParent(bodyRef.current);
      },
    }),
    [bodyRef],
  );
  const headerNav =
    // Mục lục gắn listener cuộn lúc mount: chỉ hiện khi thân đã render, không hiện lúc đang tải.
    isGeneral && !isMobile && !state.loading ? (
      <V2SectionNav
        variant={V2SectionNavVariant.HEADER}
        items={state.nav.items}
        ariaLabel={t("v2.procurement.sectionNav.label", "Mục lục")}
        scrollRootRef={scrollRootRef}
      />
    ) : undefined;

  return (
    <>
      <V2StandardDrawer
        id={`procurement-request-${props.documentId ?? "new"}`}
        open={props.open}
        onClose={props.onClose}
        mode={state.viewing ? "view" : "edit"}
        onToggleEdit={
          !state.creating && state.editable && props.canUpdate && state.viewing
            ? () => state.setMode("edit")
            : undefined
        }
        onCancelEdit={
          !state.creating && !state.viewing ? state.cancelEdit : undefined
        }
        confirmOnClose={state.dirty && !state.viewing}
        title={title}
        miniView={
          props.documentId
            ? {
                docType: "procurement_request",
                recordId: props.documentId,
                title: state.detail?.requestNo || title,
              }
            : undefined
        }
        titleExtra={
          state.detail ? (
            <ProcurementStatusBadge value={state.status} t={t} />
          ) : undefined
        }
        subtitle={state.detail?.requestNo}
        layout={
          isGeneral ? V2DrawerLayout.TWO_COLUMNS : V2DrawerLayout.ONE_COLUMN
        }
        size={V2DrawerSize.XL}
        headerNav={headerNav}
        loading={state.loading}
        tabs={tabs.length ? tabs : undefined}
        activeTabKey={state.tab}
        onTabChange={(k) => state.setTab(k as ProcurementDrawerTabKey)}
        actions={actions}
        actionDropdownItems={
          actionDropdownItems.length ? actionDropdownItems : undefined
        }
        actionDropdownTriggerLabel={t(
          "v2.procurement.actions.more",
          "Thao tác",
        )}
        leftPanel={
          <div
            ref={bodyRef}
            className="flex flex-col gap-3"
            data-testid="procurement-request-drawer-body"
          >
            {isGeneral ? (
              <ProcurementRequestDrawerBody
                props={props}
                state={state}
                inlineNav={isMobile}
              />
            ) : (
              <ProcurementRequestRelatedTab
                detail={detail}
                canCreateOrder={props.canCreateOrder}
                onOrderFromRequest={
                  detail && onOrderFromRequest
                    ? () => onOrderFromRequest(detail)
                    : undefined
                }
              />
            )}
          </div>
        }
        rightPanel={
          isGeneral ? (
            <ProcurementRequestDrawerSide props={props} state={state} />
          ) : undefined
        }
      />
      <SubmitApprovalModal
        open={state.approverOpen}
        rowLabel={
          state.form.title ||
          t("v2.procurement.drawer.createRequest", "Tạo đề nghị mua")
        }
        approvers={state.approvers}
        loading={state.approversLoading}
        submitting={state.saving}
        onConfirm={state.confirmApprover}
        onCancel={state.closeApprover}
      />
      <ProcurementDiscardModal
        open={state.discardOpen}
        onCancel={state.closeDiscard}
        onConfirm={state.confirmDiscard}
      />
    </>
  );
}
