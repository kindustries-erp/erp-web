import * as React from "react";
import {
  CareFeedbackHandlingModal,
  CareOptOutCreateModal,
  CareOptOutRevokeModal,
  CareSendNowModal,
  careKey,
} from "@/v2/core/customer-care-garage";
import { V2ModulePage, V2PermissionGate } from "@/v2/shared/components";
import { V2ErpAction } from "@/v2/shared/types";
import { customerCareGarageConfig } from "../customerCareGarage.config";
import { useCustomerCareGaragePage } from "./CustomerCareGaragePage.hook";
import {
  buildCustomerCareTabs,
  CUSTOMER_CARE_PAGE_ICON,
} from "./CustomerCareGaragePage.tabs";

/** Trang Chăm sóc khách garage qua Zalo: bố cục và nối lõi `customer-care-garage`. */
function CustomerCareGarageContent() {
  const state = useCustomerCareGaragePage();
  const { t } = state;
  const tabs = React.useMemo(() => buildCustomerCareTabs(state), [state]);

  return (
    <V2ModulePage
      title={t(careKey("title"), "Chăm sóc khách qua Zalo")}
      description={t(careKey("description"))}
      icon={CUSTOMER_CARE_PAGE_ICON}
      tabs={tabs}
      overlays={
        <>
          <CareFeedbackHandlingModal
            feedback={state.handling}
            onClose={() => state.setHandling(null)}
          />
          <CareOptOutCreateModal
            open={state.createOptOut}
            onClose={() => state.setCreateOptOut(false)}
          />
          <CareOptOutRevokeModal
            target={state.revokeTarget}
            onClose={() => state.setRevokeTarget(null)}
          />
          <CareSendNowModal
            target={state.sendNowTarget}
            onClose={() => state.setSendNowTarget(null)}
          />
        </>
      }
    />
  );
}

export function CustomerCareGaragePage() {
  return (
    <V2PermissionGate
      permission={{
        collection: customerCareGarageConfig.permissionCollection,
        action: V2ErpAction.READ,
      }}
    >
      <CustomerCareGarageContent />
    </V2PermissionGate>
  );
}
