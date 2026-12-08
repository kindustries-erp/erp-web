import * as React from "react";
import {
  hasRequestFormErrors,
  validateRequestForm,
  type ProcurementRequestFormErrors,
  type ProcurementRequestFormValue,
} from "../../../form/procurementRequest.form";
import type { ProcurementDrawerProps } from "../../../procurement.drawer.type";

/**
 * Kiểm lỗi form đề nghị. Chưa gửi lần nào thì không hiện lỗi; sau đó lỗi tính theo form
 * hiện tại, nên sửa xong là ô nhập và thanh tiến độ hết đỏ ngay.
 */
export function useProcurementRequestValidation(
  form: ProcurementRequestFormValue,
  props: ProcurementDrawerProps,
) {
  const [attempted, setAttempted] = React.useState(false);
  const [filesDemanded, setFilesDemanded] = React.useState(false);
  const headerRequired = Boolean(props.headerRequired);
  const check = () =>
    validateRequestForm(
      form,
      Boolean(props.branchOptional),
      Boolean(props.linesOptional),
      headerRequired,
    );
  const errors: ProcurementRequestFormErrors = attempted ? check() : {};

  return {
    errors,
    headerRequired,
    filesDemanded,
    /** Gửi duyệt ở họ bắt buộc tệp: bật hiển thị lỗi thiếu tệp. */
    demandFiles: () => setFilesDemanded(Boolean(props.attachmentsRequired)),
    resetValidation: React.useCallback(() => {
      setAttempted(false);
      setFilesDemanded(false);
    }, []),
    /** true khi form hợp lệ; đồng thời bật hiển thị lỗi. */
    validate: () => {
      setAttempted(true);
      return !hasRequestFormErrors(check());
    },
  };
}
