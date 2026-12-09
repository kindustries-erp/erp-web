import { V2SectionNav } from "@/v2/shared/components/molecules";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ProcurementDrawerProps } from "../../../procurement.drawer.type";
import { ProcurementAuditSection } from "../procurement-audit-section";
import type { useProcurementRequestDrawer } from "./ProcurementRequestDrawer.hook";
import { ProcurementRequestMainSections } from "./ProcurementRequestMainSections";
import { ProcurementRequestAttachmentsSection } from "./sections/ProcurementRequestAttachmentsSection";
import { ProcurementRequestHeaderSection } from "./sections/ProcurementRequestHeaderSection";
import { ProcurementRequestSummarySection } from "./sections/ProcurementRequestSummarySection";

export interface ProcurementRequestDrawerBodyProps {
  props: ProcurementDrawerProps;
  state: ReturnType<typeof useProcurementRequestDrawer>;
  /** Mobile: mục lục dính đầu thân thay cho mục lục trên header */
  inlineNav: boolean;
}

/** Cột trái tab Chi tiết, theo thứ tự mục lục: Thông tin → Tệp đính kèm → Dòng hàng. */
export function ProcurementRequestDrawerBody({
  props,
  state,
  inlineNav,
}: ProcurementRequestDrawerBodyProps) {
  const { t } = useV2Translation();

  return (
    <>
      {inlineNav && (
        <V2SectionNav
          items={state.nav.items}
          ariaLabel={t("v2.procurement.sectionNav.label", "Mục lục")}
        />
      )}
      <ProcurementRequestHeaderSection
        form={state.form}
        errors={state.errors}
        headerViewing={state.headerViewing}
        branchLocked={state.branchLocked}
        branchOptional={state.branchOptional}
        headerRequired={state.headerRequired}
        hideBranch={props.hideBranch}
        branchLink={state.branchLink}
        setField={state.setField}
      />
      {props.attachments && (
        <ProcurementRequestAttachmentsSection
          attachments={props.attachments}
          documentId={props.documentId}
          status={state.status}
          canUpdate={Boolean(props.canUpdate)}
          saving={state.saving}
          count={state.nav.attachmentCount}
          pendingFiles={state.pending.files}
          onAddPending={state.pending.add}
          onRemovePending={state.pending.remove}
          category={state.pending.category}
          onCategoryChange={state.pending.setCategory}
          required={Boolean(props.attachmentsRequired)}
          error={state.nav.attachmentError}
        />
      )}
      <ProcurementRequestMainSections
        form={state.form}
        errors={state.errors}
        linesViewing={state.linesViewing}
        linesOptional={state.linesOptional}
        setField={state.setField}
      />
    </>
  );
}

/** Cột phải tab Chi tiết: Tổng quan và nhật ký duyệt (khi đã lưu). */
export function ProcurementRequestDrawerSide({
  props,
  state,
}: Omit<ProcurementRequestDrawerBodyProps, "inlineNav">) {
  return (
    <div className="flex flex-col gap-3">
      <ProcurementRequestSummarySection
        form={state.form}
        detail={state.detail}
      />
      {!state.creating && props.documentId && (
        <ProcurementAuditSection
          documentId={props.documentId}
          api={props.api}
          queryKey={props.queryKey}
        />
      )}
    </div>
  );
}
