import type { GarageCustomerRecord } from "@/v2/core/garage-customers";
import {
  V2DrawerFieldGrid,
  V2InfoHint,
  V2Stack,
  V2Switch,
  V2Text,
  type V2DrawerFieldItem,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
import type { GarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import {
  applyGarageCaseQuoteChange,
  createGarageCaseQuoteDraft,
  isGarageCaseInsurerNameMissing,
  type GarageCaseQuoteDraft,
  type GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import "../garageCaseEntry.locale";
import { GarageCaseInsurerSelect } from "./GarageCaseInsurerSelect";

/** Phần form nhập liệu section cần (khớp `GarageCaseEntryForm`). */
export interface GarageCaseEntryInsurerForm {
  draft: { header: GarageCaseHeaderDraft; quote: GarageCaseQuoteDraft };
  errors: { quote: readonly GarageCaseQuoteKey[] } | null;
  onHeaderChange: (draft: GarageCaseHeaderDraft) => void;
  onQuoteChange: (draft: GarageCaseQuoteDraft) => void;
}

export interface GarageCaseEntryInsurerProps {
  record: GarageCaseDetail;
  /** Có form là đang sửa; bỏ trống là chỉ xem. */
  form?: GarageCaseEntryInsurerForm;
}

/** Chọn bên bảo hiểm: điền MST/địa chỉ bảo hiểm (xuất hóa đơn) nếu đang trống. */
export function fillGarageCaseInsurerHeader(
  header: GarageCaseHeaderDraft,
  insurer: Pick<GarageCustomerRecord, "taxCode" | "address">,
): GarageCaseHeaderDraft {
  return {
    ...header,
    insurerTaxCode: header.insurerTaxCode || insurer.taxCode || "",
    insurerAddress: header.insurerAddress || insurer.address || "",
  };
}

/**
 * Nhóm Bảo hiểm cuối phần Thông tin khách hàng: công tắc Xe bảo hiểm; bật thì chọn Bên bảo hiểm (bắt buộc),
 * chưa có thì tạo mới.
 */
export function GarageCaseEntryInsurer({
  record,
  form,
}: GarageCaseEntryInsurerProps) {
  const { t } = useV2Translation();
  const values = form?.draft.quote ?? createGarageCaseQuoteDraft(record);
  const quoteErrors = form?.errors?.quote ?? [];
  const editing = Boolean(form);
  const change = (key: GarageCaseQuoteKey, next: string | boolean) =>
    form?.onQuoteChange(applyGarageCaseQuoteChange(values, key, next));

  const insuranceLabel = t(
    "v2.garageCaseEntry.quote.fields.isInsuranceVehicle",
    "Xe bảo hiểm",
  );
  const fields: V2DrawerFieldItem[] = [
    {
      key: "isInsuranceVehicle",
      label: insuranceLabel,
      render: () => (
        <V2Stack gap="sm" className="min-h-8 flex-row items-center">
          {editing ? (
            <V2Switch
              aria-label={insuranceLabel}
              checked={values.isInsuranceVehicle}
              onCheckedChange={(on) => change("isInsuranceVehicle", on)}
            />
          ) : (
            <V2Text variant="body" weight="medium">
              {values.isInsuranceVehicle
                ? t("v2.garageCaseEntry.quote.yes", "Có")
                : t("v2.garageCaseEntry.quote.no", "Không")}
            </V2Text>
          )}
          <V2InfoHint
            ariaLabel={insuranceLabel}
            content={t(
              "v2.garageCaseEntry.insuranceSection.toggleHint",
              "Bật nếu phiếu có bảo hiểm thanh toán (miễn thường, giảm trừ & BH trả)",
            )}
          />
        </V2Stack>
      ),
    },
  ];

  if (values.isInsuranceVehicle) {
    const label = t(
      "v2.garageCaseEntry.quote.fields.insurerName",
      "Bên bảo hiểm",
    );
    // Lỗi từ lần Lưu trước tắt ngay khi đã chọn tên.
    const invalid =
      quoteErrors.includes("insurerName") &&
      isGarageCaseInsurerNameMissing(values);
    const name = String(values.insurerName ?? "");
    fields.push({
      key: "insurerName",
      label,
      required: editing,
      className: "sm:col-span-2",
      error: invalid
        ? t("v2.garageCaseEntry.required", "Bắt buộc nhập")
        : undefined,
      render: () =>
        editing ? (
          <GarageCaseInsurerSelect
            value={name}
            label={label}
            error={invalid}
            onClear={() => change("insurerName", "")}
            onPick={(insurer) => {
              change("insurerName", insurer.name);
              if (form)
                form.onHeaderChange(
                  fillGarageCaseInsurerHeader(form.draft.header, insurer),
                );
            }}
          />
        ) : (
          <V2Text variant="body" className="min-h-8 content-center">
            {name || "—"}
          </V2Text>
        ),
    });
  }

  return (
    <V2Stack
      gap="sm"
      className="mt-3 border-t border-border/60 pt-3"
      data-testid="garage-case-entry-insurer"
    >
      <V2DrawerFieldGrid columns={3} fields={fields} />
    </V2Stack>
  );
}
