import * as React from "react";
import { isAxiosError } from "axios";
import type { CashflowVoucherQrFields } from "@/v2/core/cashflow-vouchers";
import type {
  GarageCaseVoucherDraft,
  GarageVoucherCaseSplitItem,
} from "@/v2/core/cases-garage";
import { useV2DebouncedValue } from "@/v2/shared/hooks/useV2DebouncedValue";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import {
  useGarageCashflowStatementCandidatesQuery,
  useGarageCashflowStatementLinkQuery,
  type GarageStatementLine,
} from "../../api";
import {
  asksForStatement,
  draftFromStatementLine,
  draftVoucherRef,
  isOverStatementLine,
} from "./garageCashflowStatementField.rule";

const FIRST_PAGE = { search: "", page: 1, pageSize: 10 };

export interface GarageCashflowStatementFieldInput {
  draft: GarageCaseVoucherDraft;
  items: GarageVoucherCaseSplitItem[];
  onDraftChange: (draft: GarageCaseVoucherDraft) => void;
  qr: CashflowVoucherQrFields;
  /** Tài khoản công ty đang là giá trị máy tự điền, chưa ai chọn. */
  qrUntouched: boolean;
  onQrChange: (qr: CashflowVoucherQrFields) => void;
  /** Phiếu đang sửa; bỏ trống khi tạo mới. */
  voucherId?: string;
  enabled: boolean;
}

/**
 * Ô "Sao kê" của form: dòng đang gắn hoặc vừa chọn, số dòng khớp. Không bắt buộc; `payload` chỉ có
 * `managementVoucherId` khi người dùng đổi.
 */
export function useGarageCashflowStatementField({
  draft,
  items,
  onDraftChange,
  qr,
  qrUntouched,
  onQrChange,
  voucherId,
  enabled,
}: GarageCashflowStatementFieldInput) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  // `undefined`: chưa đổi gì, giữ dòng đang gắn (nếu có).
  const [chosen, setChosen] = React.useState<
    GarageStatementLine | null | undefined
  >(undefined);
  const [picking, setPicking] = React.useState(false);
  const saved = useGarageCashflowStatementLinkQuery(
    enabled && voucherId ? voucherId : null,
  ).data;

  const wanted =
    enabled &&
    !draft.expected &&
    (!!saved?.linked || asksForStatement(draft, items));
  const ref = draftVoucherRef(draft, items, voucherId);
  // Gõ số tiền liên tục thì chờ ngừng gõ mới tìm; so bằng chuỗi vì `ref` là object mới mỗi lần render.
  const settledKey = useV2DebouncedValue(JSON.stringify(ref), 400);
  const line = chosen === undefined ? (saved?.line ?? null) : chosen;
  const candidates = useGarageCashflowStatementCandidatesQuery(
    JSON.parse(settledKey) as typeof ref,
    FIRST_PAGE,
    { enabled: wanted && !line && !!ref.amount, retry: false },
  );
  const denied =
    isAxiosError(candidates.error) && candidates.error.response?.status === 403;
  const visible = wanted && !denied;

  // Ô bị ẩn (đổi sang tiền mặt, phiếu dự kiến) hoặc đổi Thu/Chi: bỏ dòng vừa chọn và báo.
  const { voucherType } = draft;
  const lastType = React.useRef(voucherType);
  React.useEffect(() => {
    const switched = lastType.current !== voucherType;
    lastType.current = voucherType;
    if (!chosen || (visible && !switched)) return;
    setChosen(undefined);
    showToast({
      title: t("v2.garageCashflow.statementField.dropped", {
        code: chosen.voucherCode,
      }),
      variant: "warning",
    });
  }, [chosen, showToast, t, visible, voucherType]);

  const over = isOverStatementLine(draft.amount, line);
  return {
    visible,
    line,
    /** Đã gắn một dòng mà người này không xem được: chỉ báo, không cho đổi. */
    hiddenLine: chosen === undefined && !!saved?.linked && !saved.line,
    affectsPosting: !!saved?.affectsPosting,
    matchCount:
      ref.amount && candidates.data
        ? candidates.data.items.filter((c) => c.isMatch).length
        : null,
    over: visible && over,
    /** Tài khoản công ty trên phiếu khác tài khoản của dòng sao kê. */
    otherAccount:
      voucherType === "RECEIPT" &&
      !!line?.bankAccountId &&
      !!qr.qrCompanyAccountId &&
      qr.qrCompanyAccountId !== line.bankAccountId,
    voucherRef: ref,
    picking,
    openPicker: () => setPicking(true),
    closePicker: () => setPicking(false),
    choose: (next: GarageStatementLine) => {
      setChosen(next);
      setPicking(false);
      onDraftChange(draftFromStatementLine(draft, next));
      if (
        voucherType === "RECEIPT" &&
        next.bankAccountId &&
        (!qr.qrCompanyAccountId || qrUntouched)
      )
        onQrChange({ ...qr, qrCompanyAccountId: next.bankAccountId });
    },
    clear: () => setChosen(saved?.linked ? null : undefined),
    dirty: chosen !== undefined,
    payload:
      chosen === undefined ? {} : { managementVoucherId: chosen?.id ?? null },
  };
}

export type GarageCashflowStatementFieldController = ReturnType<
  typeof useGarageCashflowStatementField
>;
