import * as React from "react";

import {
  V2AutocompleteInput,
  V2Badge,
  V2PhonePrefix,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useCustomerPhoneField } from "./CustomerPhoneField.hook";
import {
  CustomerPhoneStatus,
  type CustomerPhoneFieldProps,
} from "./CustomerPhoneField.type";

const k = (key: string) => `v2.garageCustomers.phoneField.${key}`;

export interface CustomerPhoneInputProps extends CustomerPhoneFieldProps {
  /** Tô đỏ ô nhập (nhãn và lời báo lỗi do nơi gọi lo). */
  error?: boolean;
}

/**
 * Ô nhập SĐT khách không kèm nhãn, để đặt trong lưới field có sẵn nhãn.
 * Tiền tố `+84` cố định, gợi ý khách từ 3 số, đủ 9 số thì tự gắn khách hoặc báo "Khách mới".
 */
export const CustomerPhoneInput: React.FC<CustomerPhoneInputProps> = (
  props,
) => {
  const { t } = useV2Translation();
  const f = useCustomerPhoneField(props);
  return (
    <div className="flex flex-col gap-1" data-testid="customer-phone-field">
      <V2AutocompleteInput
        aria-label={props.label}
        type="tel"
        inputMode="numeric"
        sizeVariant="sm"
        leftIcon={<V2PhonePrefix className="text-xs" />}
        inputClassName="pl-9 tabular-nums"
        placeholder={t(k("placeholder"))}
        value={props.phoneLocal}
        onChange={f.type}
        options={f.options}
        filterOptions={false}
        onSelect={f.pick}
        loading={f.loading}
        disabled={props.disabled}
        error={props.error}
      />
      <StatusLine status={f.status} code={props.customerCode} t={t} />
    </div>
  );
};
CustomerPhoneInput.displayName = "CustomerPhoneInput";

const StatusLine: React.FC<{
  status: CustomerPhoneStatus;
  code?: string | null;
  t: (key: string, fallback?: string) => string;
}> = ({ status, code, t }) => {
  if (status === CustomerPhoneStatus.EXISTING)
    return (
      <V2Badge variant="success" size="xs" className="w-fit">
        {[t(k("existing")), code].filter(Boolean).join(" · ")}
      </V2Badge>
    );
  if (status === CustomerPhoneStatus.NEW)
    return (
      <V2Badge variant="warning" size="xs" className="w-fit">
        {t(k("new"))}
      </V2Badge>
    );
  return (
    <V2Text variant="caption" color="muted">
      {status === CustomerPhoneStatus.CHECKING
        ? t(k("checking"))
        : t(k("hint"))}
    </V2Text>
  );
};
