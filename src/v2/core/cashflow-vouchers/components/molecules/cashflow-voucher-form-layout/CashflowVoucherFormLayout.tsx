import * as React from "react";
import { CashflowFormSectionBox } from "./CashflowFormSectionBox";
import {
  CashflowFormSection,
  type CashflowVoucherFormLayoutProps,
} from "./CashflowVoucherFormLayout.type";

/** Lưới bốn ô của form dòng tiền; ô con dùng `CASHFLOW_FORM_FULL` để chiếm cả hàng. */
export const CASHFLOW_FORM_GRID =
  "grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 xl:grid-cols-4";
export const CASHFLOW_FORM_FULL = "sm:col-span-2 xl:col-span-4";
/** Ô rộng nửa hàng. */
export const CASHFLOW_FORM_HALF = "sm:col-span-1 xl:col-span-2";
/** Lưới một cột của nhóm Đối tượng ở cột phải. */
export const CASHFLOW_FORM_SIDE_GRID = "grid grid-cols-1 gap-3";

/**
 * Cột trái của form dòng tiền (sao kê, sổ quỹ, thu chi garage): chỉ định vị trí các nhóm,
 * nội dung do nơi gọi truyền vào. Nhóm Đối tượng đặt ở cột phải bằng `CashflowFormSectionBox`.
 */
export const CashflowVoucherFormLayout: React.FC<
  CashflowVoucherFormLayoutProps
> = ({
  titles,
  type,
  main,
  mainExtra,
  own,
  ownTitleExtra,
  attachments,
  note,
  testIdPrefix,
}) => {
  const S = CashflowFormSection;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <CashflowFormSectionBox
        section={S.INFO}
        title={titles.info}
        testIdPrefix={testIdPrefix}
      >
        <div className={CASHFLOW_FORM_GRID}>
          <div className={CASHFLOW_FORM_FULL}>{type}</div>
          {main}
          {mainExtra && <div className={CASHFLOW_FORM_FULL}>{mainExtra}</div>}
        </div>
      </CashflowFormSectionBox>
      <CashflowFormSectionBox
        section={S.OWN}
        title={titles.own}
        titleExtra={ownTitleExtra}
        testIdPrefix={testIdPrefix}
      >
        {own}
      </CashflowFormSectionBox>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <CashflowFormSectionBox
          section={S.ATTACHMENTS}
          title={titles.attachments}
          testIdPrefix={testIdPrefix}
        >
          {attachments}
        </CashflowFormSectionBox>
        <CashflowFormSectionBox
          section={S.NOTE}
          title={titles.note}
          testIdPrefix={testIdPrefix}
        >
          {note}
        </CashflowFormSectionBox>
      </div>
    </div>
  );
};
CashflowVoucherFormLayout.displayName = "CashflowVoucherFormLayout";
