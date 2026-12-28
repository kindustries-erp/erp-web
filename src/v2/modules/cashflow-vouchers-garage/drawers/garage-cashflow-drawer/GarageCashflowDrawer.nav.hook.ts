import * as React from "react";
import {
  FileText,
  Paperclip,
  QrCode,
  StickyNote,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { isCashflowAccountNumberInvalid } from "@/v2/core/cashflow-vouchers";
import {
  garageVoucherNavKeys,
  garageVoucherSectionLabelKey,
  garageVoucherSectionStates,
  type GarageVoucherSectionInput,
} from "@/v2/core/cases-garage";
import {
  findV2ScrollParent,
  revealV2Section,
  V2SectionStatus,
  type V2SectionNavItem,
} from "@/v2/shared/components/molecules/v2-section-nav";
import { useV2OwnerFilesQuery } from "@/v2/shared/files";
import { garageCashflowFilesApi } from "../../api";
import type { useGarageCashflowForm } from "./GarageCashflowDrawer.form.hook";

type Translate = (key: string) => string;

/** Drawer thu chi: Bên trả + Đối tượng nằm đầu nhóm chuyển khoản (danh bạ lưu nhanh người trả/nhận). */
export const GARAGE_CASHFLOW_PARTNER_PLACEMENT = "transfer" as const;
type FormController = ReturnType<typeof useGarageCashflowForm>;

const SECTION_ICONS: Record<string, LucideIcon> = {
  info: FileText,
  splits: Wrench,
  partner: Users,
  transfer: QrCode,
  attachments: Paperclip,
  note: StickyNote,
};

/** Ô bắt buộc để tạo QR: phiếu thu cần tài khoản công ty, phiếu chi cần ngân hàng + số TK. */
function transferInput(
  form: FormController,
): GarageVoucherSectionInput["transfer"] {
  const { qr } = form;
  if (form.draft.voucherType === "RECEIPT")
    return { required: { companyAccount: !!qr.qrCompanyAccountId } };
  return {
    required: {
      bank: !!qr.qrBankBin,
      accountNumber: !!qr.qrAccountNumber?.trim(),
    },
    error: isCashflowAccountNumberInvalid(qr.qrAccountNumber),
  };
}

/** Số tệp của phiếu: tệp chờ tải khi tạo, hoặc danh sách tệp đã lưu (dùng chung cache với panel). */
function useGarageCashflowFileCount(
  recordId: string | null | undefined,
  pendingCount: number,
) {
  const api = React.useMemo(
    () => garageCashflowFilesApi(recordId ?? "_"),
    [recordId],
  );
  const files = useV2OwnerFilesQuery(api, !!recordId);
  return recordId ? (files.data?.items.length ?? 0) : pendingCount;
}

/**
 * Thanh mục lục của form tạo/sửa phiếu: mỗi nhóm có trạng thái (chưa có, chưa đủ, đã có, lỗi)
 * theo luật ở core; `requestReveal()` cuộn tới nhóm lỗi đầu tiên sau khi kiểm lỗi.
 */
export function useGarageCashflowSectionNav(
  t: Translate,
  form: FormController,
  recordId: string | null | undefined,
  pendingCount: number,
) {
  const attachmentCount = useGarageCashflowFileCount(recordId, pendingCount);
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const keys = garageVoucherNavKeys({ transfer: true, attachments: true });
  const states = garageVoucherSectionStates({
    draft: form.draft,
    errors: form.errors,
    splits: form.splits.items,
    splitError: form.splitError,
    transfer: transferInput(form),
    attachmentCount,
    partnerPlacement: GARAGE_CASHFLOW_PARTNER_PLACEMENT,
  });
  const firstError = keys.find(
    (key) => states[key].status === V2SectionStatus.ERROR,
  );

  // Kiểm lỗi cập nhật state rồi mới render: cuộn sau lần render đó, đọc nhóm lỗi mới nhất qua ref.
  const [tick, setTick] = React.useState(0);
  const latest = React.useRef(firstError);
  React.useLayoutEffect(() => {
    latest.current = firstError;
  });
  React.useEffect(() => {
    if (!tick || !latest.current || !bodyRef.current) return;
    // Nhóm Đối tượng ở cột phải, ngoài thân cột trái: tìm trong cả vùng cuộn của drawer.
    revealV2Section(
      latest.current,
      findV2ScrollParent(bodyRef.current) ?? bodyRef.current,
    );
  }, [tick]);

  const items: V2SectionNavItem[] = keys.map((key) => {
    const label = garageVoucherSectionLabelKey(
      key,
      GARAGE_CASHFLOW_PARTNER_PLACEMENT,
    );
    return {
      key,
      label: t(`v2.garageCaseVouchers.form.section.${label}`),
      shortLabel: t(`v2.garageCaseVouchers.form.sectionShort.${label}`),
      icon: SECTION_ICONS[key],
      status: states[key].status,
      progress: states[key].progress,
      hint:
        states[key].missing
          .map((code) => t(`v2.garageCaseVouchers.form.missing.${code}`))
          .join(", ") || undefined,
    };
  });

  return {
    bodyRef,
    items,
    attachmentCount,
    requestReveal: () => setTick((n) => n + 1),
  };
}
