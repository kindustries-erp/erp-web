import { FileText } from "lucide-react";
import { DrawerSection, V2Badge, V2Button } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { GarageCaseDetail } from "../../../cases";
import { GarageCasePreviousNoteHint } from "../../garage-case-completion-note/GarageCasePreviousNoteHint";
import type { GarageCaseHeaderKey } from "../garageCaseEntryHeader.helper";
import { createGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryCustomer } from "../garage-case-entry-customer";
import { GarageCaseEntryHeader } from "../garage-case-entry-header";
import { GarageCaseEntryInsurer } from "../garage-case-entry-insurer";
import type { GarageCaseEntryForm } from "../garage-case-entry-view/GarageCaseEntryView.type";
import "../garageCaseEntry.locale";

const PLATE_KEYS: ReadonlySet<string> = new Set(["licensePlate"]);
const CUSTOMER_KEYS: ReadonlySet<string> = new Set([
  "customerPhone",
  "customerName",
]);
/** Hàng thứ hai của khung đầu phiếu. */
const VEHICLE_ID_KEYS: readonly ReadonlySet<string>[] = [
  new Set(["chassisNumber"]),
  new Set(["engineNumber"]),
];
const TAX_KEYS: ReadonlySet<string> = new Set(["taxCode"]);
const ADDRESS_KEYS: ReadonlySet<string> = new Set(["customerAddress"]);

export interface GarageCaseEntryTopBarProps {
  record: GarageCaseDetail;
  form?: GarageCaseEntryForm;
  onRevertField?: (key: GarageCaseHeaderKey) => void;
  /** Mở drawer "Thông tin khác". */
  onOpenMore: () => void;
  /** Số ô đã có dữ liệu trong "Thông tin khác". */
  moreCount: number;
  /** "Thông tin khác" có ô sai sau lần bấm Lưu. */
  moreError: boolean;
}

/**
 * Khung đầu phiếu. Hàng một: biển số, SĐT, tên khách, xe bảo hiểm và bên bảo hiểm. Hàng hai: số khung, số máy,
 * MST và địa chỉ khách. Ô còn lại nằm ở "Thông tin khác".
 */
export function GarageCaseEntryTopBar({
  record,
  form,
  onRevertField,
  onOpenMore,
  moreCount,
  moreError,
}: GarageCaseEntryTopBarProps) {
  const { t } = useV2Translation();
  const quote = form?.draft.quote ?? createGarageCaseQuoteDraft(record);
  const previousNote = form?.plateLookup?.previousNote;
  const customerProps = {
    record,
    headerDraft: form?.draft.header,
    quoteDraft: form?.draft.quote,
    headerErrors: form?.errors?.header,
    quoteErrors: form?.errors?.quote,
    onHeaderChange: form?.onHeaderChange,
    onQuoteChange: form?.onQuoteChange,
    onRevertHeader: onRevertField,
  };
  return (
    <DrawerSection
      hideHeader
      collapsible={false}
      sectionKey="customer"
      className="shrink-0"
    >
      <div
        className="flex flex-wrap items-start gap-x-3 gap-y-2"
        data-testid="garage-case-entry-top-bar"
      >
        <div className="w-full sm:w-44">
          <GarageCaseEntryHeader
            record={record}
            draft={form?.draft.header}
            errors={form?.errors?.header}
            includeKeys={PLATE_KEYS}
            onChange={form?.onHeaderChange}
            onRevert={onRevertField}
            plateLookup={form?.plateLookup}
          />
        </div>
        <div className="w-full min-w-0 sm:w-auto sm:min-w-[24rem] sm:flex-[2]">
          <GarageCaseEntryCustomer
            {...customerProps}
            includeKeys={CUSTOMER_KEYS}
            lookup={form?.plateLookup}
          />
        </div>
        <div
          className={cn(
            "w-full min-w-0 sm:w-auto",
            quote.isInsuranceVehicle && "sm:min-w-[22rem] sm:flex-1",
          )}
        >
          <GarageCaseEntryInsurer record={record} form={form} />
        </div>
        <V2Button
          type="button"
          size="sm"
          variant="outline"
          className={cn(
            "w-full sm:ml-auto sm:mt-5 sm:w-auto",
            moreError && "border-destructive text-destructive",
          )}
          leftIcon={<FileText className="size-3.5" />}
          aria-invalid={moreError || undefined}
          onClick={onOpenMore}
        >
          {t("v2.garageCaseEntry.moreInfo", "Thông tin khác")}
          {moreError ? (
            <V2Badge variant="destructive" size="xs" className="ml-1.5">
              {t("v2.garageCaseEntry.moreInfoError", "Có ô sai")}
            </V2Badge>
          ) : moreCount > 0 ? (
            <V2Badge variant="outline" size="xs" className="ml-1.5">
              {moreCount}
            </V2Badge>
          ) : null}
        </V2Button>
      </div>
      <div
        className="mt-2 flex flex-wrap items-start gap-x-3 gap-y-2"
        data-testid="garage-case-entry-top-bar-extra"
      >
        {/* Rộng bằng ô Biển số xe để hai hàng thẳng cột. */}
        {VEHICLE_ID_KEYS.map((keys) => (
          <div key={[...keys][0]} className="w-full sm:w-44">
            <GarageCaseEntryHeader
              record={record}
              draft={form?.draft.header}
              errors={form?.errors?.header}
              quoteDraft={form?.draft.quote}
              quoteErrors={form?.errors?.quote}
              includeKeys={keys}
              onChange={form?.onHeaderChange}
              onQuoteChange={form?.onQuoteChange}
              onRevert={onRevertField}
            />
          </div>
        ))}
        <div className="w-full sm:w-44">
          <GarageCaseEntryCustomer {...customerProps} includeKeys={TAX_KEYS} />
        </div>
        <div className="w-full min-w-0 sm:w-auto sm:min-w-[16rem] sm:flex-1">
          <GarageCaseEntryCustomer
            {...customerProps}
            includeKeys={ADDRESS_KEYS}
          />
        </div>
      </div>
      {previousNote && (
        <GarageCasePreviousNoteHint
          note={previousNote}
          onOpenCase={form?.plateLookup?.onOpenCase}
        />
      )}
    </DrawerSection>
  );
}
