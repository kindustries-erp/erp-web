import { CustomerPhoneInput } from "@/v2/core/garage-customers";
import type { GarageCaseDetail } from "../../../cases";
import {
  applyGarageCaseCustomer,
  applyGarageCasePhone,
  type GarageCaseHeaderDraft,
} from "../garageCaseEntryHeader.helper";

export interface GarageCaseEntryPhoneInputProps {
  record: Pick<GarageCaseDetail, "origin">;
  draft: GarageCaseHeaderDraft;
  label: string;
  error: boolean;
  onChange: (draft: GarageCaseHeaderDraft) => void;
}

/** Ô SĐT khách ở đầu phiếu dịch vụ: gợi ý và tra khách garage, chọn thì điền mã và tên. */
export function GarageCaseEntryPhoneInput({
  record,
  draft,
  label,
  error,
  onChange,
}: GarageCaseEntryPhoneInputProps) {
  return (
    <CustomerPhoneInput
      label={label}
      phoneLocal={draft.customerPhone}
      customerId={draft.customerId || null}
      customerCode={draft.customerCode}
      error={error}
      onPhoneChange={(local) =>
        onChange(applyGarageCasePhone(record, draft, local))
      }
      onCustomerResolved={(customer) =>
        onChange(applyGarageCaseCustomer(record, draft, customer))
      }
    />
  );
}
