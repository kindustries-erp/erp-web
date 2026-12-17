import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  availableProcurementActions,
  PROCUREMENT_REQUEST_FROM,
  todayIsoDate,
  type ProcurementActionKey,
} from "../../../procurement.rules";
import {
  emptyRequestForm,
  requestFormFromDetail,
  type ProcurementRequestFormValue,
} from "../../../form/procurementRequest.form";
import { isProcurementFormDirty } from "../../../form/procurementDirty";
import {
  applyApprovalGate,
  NO_APPROVAL_GATE,
} from "../../../approval/approval.gate";
import type { ProcurementRequestDetail } from "../../../procurement.types";
import type { ProcurementDrawerProps } from "../../../procurement.drawer.type";
import { useProcurementRequestBranchLink } from "../../../hooks/useProcurementRequestBranchLink";
import { useProcurementRequestValidation } from "./ProcurementRequestDrawer.validation.hook";
import { useProcurementRequestSave } from "./ProcurementRequestDrawer.save.hook";
import { useProcurementRequestPendingFiles } from "./ProcurementRequestDrawer.files.hook";
import { useProcurementRequestSectionNav } from "./ProcurementRequestDrawer.nav.hook";
import { useProcurementRequestSubmit } from "./ProcurementRequestDrawer.submit.hook";

export type ProcurementDrawerTabKey = "general" | "traceability";

/**
 * Trạng thái drawer PR. Đầu đề (chi nhánh, ngày, nội dung) chỉ nhập lúc tạo;
 * khi nháp, sửa được dòng hàng qua `replaceLines`.
 * Chế độ view/edit do `props.mode` quyết định lúc mở; list remount khi đổi mode (key).
 */
export function useProcurementRequestDrawer(props: ProcurementDrawerProps) {
  const { t } = useV2Translation();
  const creating = !props.documentId;
  const branchOptional = Boolean(props.branchOptional);
  const linesOptional = Boolean(props.linesOptional);
  const [mode, setMode] = React.useState(props.mode);
  const [tab, setTab] = React.useState<ProcurementDrawerTabKey>("general");
  const [form, setForm] = React.useState<ProcurementRequestFormValue>(() =>
    emptyRequestForm(todayIsoDate(), linesOptional),
  );
  const [initial, setInitial] = React.useState<ProcurementRequestFormValue>(
    () => form,
  );
  const {
    errors,
    headerRequired,
    filesDemanded,
    demandFiles,
    resetValidation,
    validate,
  } = useProcurementRequestValidation(form, props);
  const [discardOpen, setDiscardOpen] = React.useState(false);

  const detail = useQuery({
    queryKey: [props.queryKey, "detail", props.documentId],
    queryFn: () =>
      props.api.get(props.documentId!) as Promise<ProcurementRequestDetail>,
    enabled: props.open && !creating,
  });

  React.useEffect(() => {
    if (!props.open) return;
    resetValidation();
    setTab("general");
    if (detail.data) {
      const next = requestFormFromDetail(detail.data, linesOptional);
      setForm(next);
      setInitial(next);
    } else if (creating) {
      const empty = emptyRequestForm(todayIsoDate(), linesOptional);
      setForm(empty);
      setInitial(empty);
    }
  }, [props.open, detail.data, creating, linesOptional, resetValidation]);

  const status = detail.data?.status ?? "DRAFT";
  // Chỉ sửa được khi đã tải xong và là nháp; trước khi tải, status mặc định không đáng tin
  const editable = creating || (Boolean(detail.data) && status === "DRAFT");
  const readOnly = !editable || mode === "view";
  const viewing = !creating && readOnly;
  const pending = useProcurementRequestPendingFiles(props.open);
  const dirty =
    isProcurementFormDirty(form, initial) || pending.files.length > 0;
  const nav = useProcurementRequestSectionNav(t, {
    form,
    errors,
    branchOptional,
    headerRequired,
    attachments: props.attachments,
    documentId: props.documentId,
    pendingCount: pending.files.length,
    filesDemanded,
  });

  const availableActions = React.useMemo<ProcurementActionKey[]>(() => {
    if (creating || !detail.data) return [];
    const gated = applyApprovalGate(
      availableProcurementActions(PROCUREMENT_REQUEST_FROM, status),
      props.approval ?? NO_APPROVAL_GATE,
      {
        approverId: detail.data.approval?.approverId ?? null,
        createdBy: detail.data.createdBy,
      },
    );
    // Gửi duyệt chỉ đi qua "Tạo mới / Cập nhật": bỏ "Gửi duyệt" riêng của PR nháp
    return props.submitFromDrawer
      ? gated.filter((action) => action !== "submit")
      : gated;
  }, [creating, detail.data, status, props.approval, props.submitFromDrawer]);

  const branchLink = useProcurementRequestBranchLink({
    api: props.api,
    documentId: props.documentId,
    creating,
    detail: detail.data,
    branchId: form.branchId,
    onRefreshed: (branchName) => {
      setForm((current) => ({ ...current, branchName }));
      setInitial((current) => ({ ...current, branchName }));
    },
  });

  const save = useProcurementRequestSave({
    api: props.api,
    queryKey: props.queryKey,
    documentId: props.documentId,
    creating,
    form,
    branchOptional,
    linesOptional,
    attachments: props.attachments,
    pendingFiles: pending.files,
    pendingCategory: pending.category ?? props.attachments?.categories?.[0],
    onSaved: props.onSaved,
    onClose: props.onClose,
    onUpdated: () => setMode("view"),
  });

  const setField = <K extends keyof ProcurementRequestFormValue>(
    key: K,
    value: ProcurementRequestFormValue[K],
  ) => setForm((current) => ({ ...current, [key]: value }));

  const submission = useProcurementRequestSubmit({
    props,
    validate,
    demandFiles,
    noFiles: nav.noFiles,
    requestReveal: nav.requestReveal,
    save: save.mutate,
  });

  /** Hủy sửa: tạo mới thì đóng; bản ghi cũ có thay đổi thì hỏi trước, rồi về chế độ xem. */
  const cancelEdit = () => {
    if (creating) props.onClose();
    else if (dirty) setDiscardOpen(true);
    else setMode("view");
  };

  const confirmDiscard = () => {
    setForm(initial);
    resetValidation();
    setDiscardOpen(false);
    setMode("view");
  };

  return {
    form,
    setField,
    errors,
    headerRequired,
    creating,
    headerViewing: viewing,
    linesViewing: viewing,
    editable,
    viewing,
    dirty,
    /**
     * Chi nhánh khóa sau khi tạo (luồng thường). Với chi nhánh tùy chọn, được sửa khi còn nháp
     * vì header chỉ hiện ở chế độ sửa khi là nháp.
     */
    branchLocked: branchOptional ? false : !creating,
    branchOptional,
    linesOptional,
    branchLink,
    nav,
    pending,
    mode,
    setMode,
    tab,
    setTab,
    status,
    availableActions,
    detail: detail.data,
    loading: detail.isFetching,
    saving: save.isPending,
    ...submission,
    cancelEdit,
    discardOpen,
    closeDiscard: () => setDiscardOpen(false),
    confirmDiscard,
  };
}
