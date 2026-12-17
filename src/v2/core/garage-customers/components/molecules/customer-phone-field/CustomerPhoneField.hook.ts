import * as React from "react";

import type { V2ComboboxOption } from "@/v2/shared/components";
import {
  formatV2Phone,
  isV2PhoneComplete,
  toV2PhoneLocal,
} from "@/v2/shared/utils/v2Phone";
import { useCustomerPhoneSearch } from "../../../hooks/useCustomerPhoneSearch";
import {
  CustomerPhoneStatus,
  type CustomerPhoneFieldProps,
} from "./CustomerPhoneField.type";

/** Logic ô SĐT khách: gợi ý, tự gắn khách khi đủ số, trạng thái Khách cũ/Khách mới. */
export function useCustomerPhoneField({
  phoneLocal,
  customerId,
  onPhoneChange,
  onCustomerResolved,
  api,
}: CustomerPhoneFieldProps) {
  const search = useCustomerPhoneSearch(phoneLocal, api);
  const { match } = search;

  // Đủ số mà người dùng không chọn gợi ý: tra ra khách thì tự gắn.
  React.useEffect(() => {
    if (match && match.id !== customerId) onCustomerResolved(match);
  }, [match, customerId, onCustomerResolved]);

  const options = React.useMemo<V2ComboboxOption[]>(
    () =>
      search.suggestions.map((c) => ({
        value: c.id,
        label: `${formatV2Phone(c.phone)} · ${c.name}`,
        description: c.code,
      })),
    [search.suggestions],
  );

  const pick = (option: V2ComboboxOption) => {
    const customer = search.suggestions.find((c) => c.id === option.value);
    if (!customer) return;
    onPhoneChange(toV2PhoneLocal(customer.phone));
    onCustomerResolved(customer);
  };

  const complete = isV2PhoneComplete(phoneLocal);
  const status = customerId
    ? CustomerPhoneStatus.EXISTING
    : !complete
      ? CustomerPhoneStatus.INCOMPLETE
      : match === null
        ? CustomerPhoneStatus.NEW
        : CustomerPhoneStatus.CHECKING;

  return {
    options,
    pick,
    type: (text: string) => onPhoneChange(toV2PhoneLocal(text)),
    status,
    complete,
    loading: search.suggesting,
  };
}
