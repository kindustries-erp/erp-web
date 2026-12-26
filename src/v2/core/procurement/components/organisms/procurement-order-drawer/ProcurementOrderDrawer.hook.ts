import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { V2ErpAction } from "@/v2/shared/types";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { todayIsoDate } from "../../../procurement.rules";
import {
  emptyOrderForm,
  hasOrderFormErrors,
  orderFormFromDetail,
  validateOrderForm,
  type ProcurementOrderFormErrors,
  type ProcurementOrderFormValue,
} from "../../../form/procurementOrder.form";
import { emptyAssetLine } from "../../../form/procurementLine.asset";
import { isProcurementFormDirty } from "../../../form/procurementDirty";
import type {
  ProcurementOrderDetail,
  ProcurementPoDraft,
  ProcurementRequestDetail,
} from "../../../procurement.types";
import {
  isOrderLinesLocked,
  orderFormFromRequestDraft,
} from "../../../form/procurementOrder.form";
import {
  showProcurementError,
  showProcurementWarning,
} from "../../../procurement.toast";
import type { ProcurementDrawerProps } from "../../../procurement.drawer.type";
import { useDefaultBranchSeed } from "../../../hooks/useDefaultBranchSeed";
import { useProcurementOrderSave } from "./ProcurementOrderDrawer.save.hook";

/**
 * Trạng thái drawer PO: tải chi tiết, form, lưu. Sửa được khi đơn còn nháp.
 * Chế độ view/edit do `props.mode` quyết định lúc mở; list remount khi đổi mode (key).
 */
export function useProcurementOrderDrawer(props: ProcurementDrawerProps) {
  const { t } = useV2Translation();
  const creating = !props.documentId;
  const branchOptional = Boolean(props.branchOptional);
  const itemCodeRequired = Boolean(props.itemCodeRequired);
  const invoicePicker = Boolean(props.invoicePicker);
  const newForm = () =>
    emptyOrderForm(todayIsoDate(), props.assetCategories && emptyAssetLine());
  const [mode, setMode] = React.useState(props.mode);
  const [form, setForm] = React.useState<ProcurementOrderFormValue>(newForm);
  const [initial, setInitial] = React.useState<ProcurementOrderFormValue>(
    () => form,
  );
  const [errors, setErrors] = React.useState<ProcurementOrderFormErrors>({});
  const [discardOpen, setDiscardOpen] = React.useState(false);
  const [requestLabel, setRequestLabel] = React.useState("");
  // Ô chọn đề nghị chỉ hiện khi tạo mới, có cấu hình collection và user được đọc đề nghị
  const canReadRequests = useV2HasPermission(
    props.requestPickerCollection
      ? {
          collection: props.requestPickerCollection,
          action: V2ErpAction.READ,
        }
      : undefined,
  );
  const canPickRequest =
    creating &&
    Boolean(props.requestPickerCollection) &&
    Boolean(props.requestApi?.poDraft) &&
    canReadRequests;

  const detail = useQuery({
    queryKey: [props.queryKey, "detail", props.documentId],
    queryFn: () =>
      props.api.get(props.documentId!) as Promise<ProcurementOrderDetail>,
    enabled: props.open && !creating,
  });

  const fromRequest = useQuery({
    queryKey: [props.queryKey, "from-request", props.fromRequestId],
    queryFn: async () => {
      const id = props.fromRequestId!;
      const [request, draft] = await Promise.all([
        props.requestApi!.get(id) as Promise<ProcurementRequestDetail>,
        props.requestApi!.poDraft!(id) as Promise<ProcurementPoDraft>,
      ]);
      return { request, draft };
    },
    enabled:
      props.open &&
      creating &&
      Boolean(props.fromRequestId) &&
      Boolean(props.requestApi?.poDraft),
  });

  /** Điền form từ đề nghị và bản nháp PO (dùng cho cả mở từ PR lẫn chọn PR trong drawer) */
  const applyRequest = (
    request: ProcurementRequestDetail,
    draft: ProcurementPoDraft,
  ) => {
    const next = orderFormFromRequestDraft(request, draft);
    setForm(next);
    setInitial(next);
    setRequestLabel(request.requestNo);
  };

  /**
   * Chọn đề nghị trong drawer PO (tạo mới). Bỏ chọn thì giữ dòng đã nạp nhưng gỡ liên kết PR,
   * để dòng trở lại dạng lập tay.
   */
  const pickRequest = (requestId: string | null) => {
    if (!requestId) {
      setRequestLabel("");
      setForm((current) => ({
        ...current,
        requestId: null,
        lines: current.lines.map((l) => ({ ...l, requestLineId: null })),
      }));
      return;
    }
    const api = props.requestApi;
    if (!api?.poDraft) return;
    void Promise.all([
      api.get(requestId) as Promise<ProcurementRequestDetail>,
      api.poDraft(requestId) as Promise<ProcurementPoDraft>,
    ])
      .then(([request, draft]) => applyRequest(request, draft))
      .catch((error) =>
        showProcurementError(
          error,
          t("v2.procurement.errors.requestLoad", "Không tải được đề nghị mua"),
        ),
      );
  };

  React.useEffect(() => {
    if (!props.open) return;
    setErrors({});
    if (detail.data) {
      const next = orderFormFromDetail(detail.data);
      setForm(next);
      setInitial(next);
    } else if (creating && fromRequest.data) {
      applyRequest(fromRequest.data.request, fromRequest.data.draft);
    } else if (creating) {
      const empty = newForm();
      setForm(empty);
      setInitial(empty);
      setRequestLabel("");
    }
  }, [props.open, detail.data, creating, fromRequest.data]);
  useDefaultBranchSeed(
    props.open && creating,
    props.defaultBranch,
    setForm,
    setInitial,
  );

  const status = detail.data?.status ?? "DRAFT";
  // Chỉ sửa được khi đã tải xong và là nháp; trước khi tải, status mặc định không đáng tin
  const editable = creating || (Boolean(detail.data) && status === "DRAFT");
  const viewing = !editable || mode === "view";
  const dirty = isProcurementFormDirty(form, initial);

  const setField = <K extends keyof ProcurementOrderFormValue>(
    key: K,
    value: ProcurementOrderFormValue[K],
  ) => setForm((current) => ({ ...current, [key]: value }));

  /** Kiểm tra trường bắt buộc; trả về false và báo lỗi nếu còn thiếu. */
  const validateForm = (): boolean => {
    const next = validateOrderForm(form, branchOptional, itemCodeRequired);
    setErrors(next);
    if (!hasOrderFormErrors(next)) return true;
    showProcurementWarning(
      t("v2.procurement.drawer.missingInfo", "Thiếu thông tin"),
      t(
        "v2.procurement.drawer.fillRequired",
        "Vui lòng điền các trường bắt buộc",
      ),
    );
    return false;
  };

  const { saveDraft, confirmSubmit, saving } = useProcurementOrderSave({
    api: props.api,
    queryKey: props.queryKey,
    documentId: props.documentId,
    branchOptional,
    form,
    validate: validateForm,
    onSaved: props.onSaved,
    onClose: props.onClose,
  });

  /** Hiện nút Tạo mới / Cập nhật thay cho gửi duyệt khi khóa duyệt PO đang tắt. */
  const directConfirm = Boolean(
    props.directConfirm &&
    props.approval?.configured &&
    !props.approval.enabled,
  );

  /** Hủy sửa: tạo mới thì đóng; đơn cũ có thay đổi thì hỏi trước, rồi về chế độ xem. */
  const cancelEdit = () => {
    if (creating) props.onClose();
    else if (dirty) setDiscardOpen(true);
    else setMode("view");
  };

  const confirmDiscard = () => {
    setForm(initial);
    setErrors({});
    setDiscardOpen(false);
    setMode("view");
  };

  return {
    form,
    setField,
    errors,
    creating,
    viewing,
    dirty,
    /** Chi nhánh tùy chọn được sửa khi nháp; PO lập từ PR vẫn khóa theo PR trong section */
    branchLocked: branchOptional ? false : !creating,
    branchOptional,
    itemCodeRequired,
    invoicePicker,
    canPickRequest,
    requestLabel: requestLabel || detail.data?.requestNo || "",
    requestApi: props.requestApi,
    pickRequest,
    /** Dòng do PR điền sẵn: không thêm, không xóa. PR không có dòng thì nhập tự do. */
    linesLocked: isOrderLinesLocked(form),
    editable,
    mode,
    setMode,
    status,
    detail: detail.data,
    loading: detail.isFetching || fromRequest.isFetching,
    saving,
    submit: saveDraft,
    directConfirm,
    confirmSubmit,
    cancelEdit,
    discardOpen,
    closeDiscard: () => setDiscardOpen(false),
    confirmDiscard,
  };
}
