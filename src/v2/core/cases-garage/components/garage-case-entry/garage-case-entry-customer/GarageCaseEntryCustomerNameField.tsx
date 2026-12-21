import * as React from "react";

import { GarageCustomerType } from "@/v2/core/garage-customers";
import { V2CreatableField } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { applyGarageCaseCustomer } from "../garageCaseEntryHeader.helper";
import {
  GarageCaseEntryNameInput,
  type GarageCaseEntryNameInputProps,
} from "../garage-case-entry-header/GarageCaseEntryNameInput";
import {
  GarageCaseCustomerCreateDrawer,
  useCanCreateGarageCaseCustomer,
} from "../garage-case-customer-create";

/**
 * Ô Khách hàng của phiếu: nút + rồi ô gợi ý tên. Bấm + (theo quyền tạo khách) mở form khách điền sẵn tên và
 * SĐT đang nhập; tạo xong gắn khách đó vào phiếu (tên, SĐT, mã). Ô bị khóa thì không có nút +.
 */
export function GarageCaseEntryCustomerNameField(
  props: GarageCaseEntryNameInputProps,
) {
  const { t } = useV2Translation();
  const [creating, setCreating] = React.useState(false);
  const canCreate = useCanCreateGarageCaseCustomer();
  const { record, draft, onChange, disabled } = props;

  return (
    <V2CreatableField
      createLabel={t("v2.garageCaseEntry.customerCreate", "Thêm khách hàng")}
      onCreate={canCreate && !disabled ? () => setCreating(true) : undefined}
    >
      <GarageCaseEntryNameInput {...props} />
      {creating && (
        <GarageCaseCustomerCreateDrawer
          initialForm={{
            name: draft.customerName.trim(),
            phoneLocal: draft.customerPhone,
            customerType: GarageCustomerType.INDIVIDUAL,
          }}
          onClose={() => setCreating(false)}
          onCreated={(customer) => {
            setCreating(false);
            onChange(applyGarageCaseCustomer(record, draft, customer));
          }}
        />
      )}
    </V2CreatableField>
  );
}
