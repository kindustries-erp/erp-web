import * as React from "react";
import {
  findV2ScrollParent,
  revealV2Section,
} from "@/v2/shared/components/molecules/v2-section-nav";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  CashflowManualFieldError,
  CashflowManualForm,
} from "../cashflow-manual-drawer/CashflowManualDrawer.helper";
import {
  buildCashflowFormNav,
  cashflowErrorSection,
} from "./CashflowVoucherForm.nav";

/** Mục lục của form và vùng cuộn; `reveal` cuộn tới nhóm đang lỗi (kể cả nhóm ở cột phải). */
export function useCashflowFormNav(input: {
  form: CashflowManualForm | null;
  errorField?: CashflowManualFieldError | null;
  attachmentCount: number;
}) {
  const { t } = useV2Translation();
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const scrollRootRef = React.useMemo(
    () => ({
      get current() {
        return findV2ScrollParent(bodyRef.current);
      },
    }),
    [],
  );
  const { form } = input;
  return {
    bodyRef,
    scrollRootRef,
    items: form ? buildCashflowFormNav({ ...input, form, t }) : [],
    reveal: (error: CashflowManualFieldError) =>
      revealV2Section(
        cashflowErrorSection(error),
        scrollRootRef.current ?? bodyRef.current ?? undefined,
      ),
  };
}
