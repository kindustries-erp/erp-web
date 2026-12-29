import * as React from "react";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import type { CashflowFormSectionProps } from "./CashflowVoucherFormLayout.type";

/** Một nhóm của form dòng tiền, dùng ở cột trái lẫn cột phải của drawer. */
export const CashflowFormSectionBox: React.FC<CashflowFormSectionProps> = ({
  section,
  title,
  titleExtra,
  testIdPrefix = "cashflow-form-section",
  children,
}) => (
  <DrawerSection
    title={title}
    titleExtra={titleExtra}
    collapsible
    sectionKey={section}
    className="mb-0"
  >
    <div data-testid={`${testIdPrefix}-${section}`}>{children}</div>
  </DrawerSection>
);
CashflowFormSectionBox.displayName = "CashflowFormSectionBox";
