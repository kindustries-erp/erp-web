import type * as React from "react";
import { FileText } from "lucide-react";
import { DrawerSection, V2Stack } from "@/v2/shared/components";
import {
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
import type { GarageCaseHeaderKey } from "../garageCaseEntryHeader.helper";
import { GarageCaseEntryCustomer } from "../garage-case-entry-customer";
import { GarageCaseEntryHeader } from "../garage-case-entry-header";
import type { GarageCaseEntryForm } from "../garage-case-entry-view/GarageCaseEntryView.type";
import "../garageCaseEntry.locale";

const TOP_BAR_CUSTOMER_KEYS: ReadonlySet<string> = new Set([
  "customerPhone",
  "customerName",
  "taxCode",
  "customerAddress",
]);

export interface GarageCaseEntryMoreDrawerProps {
  open: boolean;
  onClose: () => void;
  record: GarageCaseDetail;
  form?: GarageCaseEntryForm;
  onRevertField?: (key: GarageCaseHeaderKey) => void;
  /** Ô đầu phiếu không hiện ở phần xe (đã có ở hàng đầu, phần khách hoặc nhóm quản lý phiếu). */
  excludeHeaderKeys: ReadonlySet<string>;
  /** Nhóm quản lý phiếu (số chứng từ, chi nhánh, mốc ngày, ghi chú, thuộc tính), do tầng module ghép. */
  children?: React.ReactNode;
}

/**
 * Drawer "Thông tin khác" mở đè lên phiếu: giữ các ô ít nhập đã bỏ khỏi màn chính. Dùng chung bản nháp của phiếu
 * nên không có nút Lưu riêng; đóng lại rồi bấm Lưu phiếu.
 */
export function GarageCaseEntryMoreDrawer({
  open,
  onClose,
  record,
  form,
  onRevertField,
  excludeHeaderKeys,
  children,
}: GarageCaseEntryMoreDrawerProps) {
  const { t } = useV2Translation();
  return (
    <V2StandardDrawer
      id="garage-case-more-drawer"
      open={open}
      onClose={onClose}
      mode={form ? V2DrawerMode.EDIT : V2DrawerMode.VIEW}
      size={V2DrawerSize.LG}
      icon={<FileText className="h-4 w-4" />}
      title={t("v2.garageCaseEntry.moreInfo", "Thông tin khác")}
      subtitle={
        form
          ? t(
              "v2.garageCaseEntry.moreInfoHint",
              "Các ô này được lưu cùng phiếu khi bấm Lưu",
            )
          : undefined
      }
      actions={[
        {
          label: t("v2.garageCaseEntry.done", "Xong"),
          primary: true,
          onClick: onClose,
        },
      ]}
    >
      <V2Stack gap="none" data-testid="garage-case-entry-more">
        <DrawerSection
          title={t("v2.garageCaseEntry.customerTitle", "Thông tin khách hàng")}
        >
          <GarageCaseEntryCustomer
            record={record}
            headerDraft={form?.draft.header}
            quoteDraft={form?.draft.quote}
            headerErrors={form?.errors?.header}
            quoteErrors={form?.errors?.quote}
            excludeKeys={TOP_BAR_CUSTOMER_KEYS}
            onHeaderChange={form?.onHeaderChange}
            onQuoteChange={form?.onQuoteChange}
            onRevertHeader={onRevertField}
          />
        </DrawerSection>
        <DrawerSection
          title={t("v2.garageCaseEntry.headerTitle", "Thông tin xe")}
        >
          <GarageCaseEntryHeader
            record={record}
            draft={form?.draft.header}
            errors={form?.errors?.header}
            quoteDraft={form?.draft.quote}
            quoteErrors={form?.errors?.quote}
            excludeKeys={excludeHeaderKeys}
            onChange={form?.onHeaderChange}
            onQuoteChange={form?.onQuoteChange}
            onRevert={onRevertField}
          />
        </DrawerSection>
        {children}
      </V2Stack>
    </V2StandardDrawer>
  );
}
