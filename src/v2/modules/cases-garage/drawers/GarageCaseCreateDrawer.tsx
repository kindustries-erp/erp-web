import * as React from "react";
import { ClipboardPlus } from "lucide-react";
import {
  buildGarageCaseDrawerPrintItems,
  GarageCaseCategoryField,
  GarageCaseEntryView,
  useGarageCaseSectionNav,
  type GarageCaseDetail,
} from "@/v2/core/cases-garage";
import {
  V2SectionNav,
  V2SectionNavVariant,
} from "@/v2/shared/components/molecules/v2-section-nav";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import {
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  GarageCasePrintFrame,
  useGarageCasePrint,
} from "../components/garage-case-print";
import { useCaseConfigOptionsQuery } from "../api/queries/useCaseConfigOptionsQuery";
import { useGarageCaseCreate } from "../hooks/useGarageCaseCreate";
import { buildGarageCaseEntryProgress } from "./GarageCaseDetailDrawer.helper";

/**
 * Phiếu ảo cho form nhập liệu: phiếu ERP (SĐT bắt buộc, không khóa field nào), chưa có dòng.
 * Form chỉ đọc `origin`, `overriddenFields`, `services`.
 */
const NEW_RECORD = {
  origin: "NATIVE",
  overriddenFields: [],
  services: [],
} as unknown as GarageCaseDetail;

export interface GarageCaseCreateDrawerProps {
  /** Phiếu tiếp nhận để điền sẵn và gắn khi lưu; null là phiếu độc lập. */
  fromReception: string | null;
  /** Phiếu dịch vụ được nhân bản: điền sẵn từ phiếu này, lưu thành phiếu mới. */
  cloneFrom?: string | null;
  /** Chi nhánh ERP đang chọn, gắn cho phiếu tạo từ phiếu tiếp nhận. */
  branchId?: string;
  onClose: () => void;
  /** Lưu xong: mở phiếu vừa tạo. */
  onCreated: (caseId: string) => void;
  /** Đầu công ty của bản in A4, ghép từ tầng app. */
  PrintHeader?: React.ComponentType;
}

/**
 * Drawer tạo phiếu dịch vụ, luôn ở chế độ tạo mới. Đầu phiếu gọn (biển số, tên, SĐT trước;
 * thông tin ít dùng thu vào "Thông tin khác") để bảng hạng mục nằm ngay bên dưới.
 */
export function GarageCaseCreateDrawer({
  fromReception,
  cloneFrom = null,
  branchId,
  onClose,
  onCreated,
  PrintHeader,
}: GarageCaseCreateDrawerProps) {
  const { t } = useV2Translation();
  const c = useGarageCaseCreate(fromReception, onCreated, cloneFrom, branchId);
  const title = t("v2.garageCasesPage.create.title", "Phiếu dịch vụ mới");
  // In báo giá ngay từ bản nháp, không cần lưu trước.
  const printer = useGarageCasePrint(NEW_RECORD, c.form?.draft);
  const configOptions = useCaseConfigOptionsQuery();
  // Thanh tiến độ giống drawer chi tiết khi sửa (luôn ở chế độ nhập nên validate theo bản nháp).
  const { isMobile } = useViewport();
  const sectionNav = useGarageCaseSectionNav(
    c.form ? buildGarageCaseEntryProgress(NEW_RECORD, c.form) : undefined,
    true,
  );
  const headerNav =
    !isMobile && sectionNav.items.length > 0 ? (
      <V2SectionNav
        variant={V2SectionNavVariant.HEADER}
        items={sectionNav.items}
        ariaLabel={t("v2.garageCaseEntry.progressNav", "Tiến độ phiếu")}
        scrollRootRef={sectionNav.scrollRootRef}
      />
    ) : undefined;

  return (
    <>
      <V2StandardDrawer
        id="garage-case-create"
        open
        onClose={onClose}
        icon={<ClipboardPlus className="h-4 w-4" />}
        title={title}
        subtitle={
          c.receptionNo
            ? t("v2.garageCasesPage.create.fromReception", {
                defaultValue: "Từ phiếu tiếp nhận {{no}}",
                no: c.receptionNo,
              })
            : c.cloneCode
              ? t("v2.garageCasesPage.create.fromClone", {
                  defaultValue: "Nhân bản từ phiếu {{code}}",
                  code: c.cloneCode,
                })
              : t(
                  "v2.garageCasesPage.create.hint",
                  "Nhập biển số, khách hàng và hạng mục rồi bấm Lưu",
                )
        }
        size={V2DrawerSize.LG}
        headerNav={headerNav}
        mode={V2DrawerMode.EDIT}
        loading={c.loading}
        error={c.loadError}
        confirmOnClose={c.dirty}
        actionDropdownItems={buildGarageCaseDrawerPrintItems(
          t,
          c.form ? { onPrint: printer.print } : undefined,
          true,
        )}
        actionDropdownTriggerLabel={t(
          "v2.garageCasePrint.menu.trigger",
          "In báo giá",
        )}
        actions={[
          {
            label: t("v2.garageCasesPage.create.cancel", "Hủy"),
            variant: "outline",
            onClick: onClose,
          },
          {
            label: t("v2.garageCasesPage.create.save", "Lưu"),
            variant: "primary",
            loading: c.saving,
            disabled: !c.form,
            onClick: c.save,
          },
        ]}
      >
        {c.form ? (
          <div
            ref={sectionNav.anchorRef}
            data-testid="garage-case-create-drawer"
          >
            <GarageCaseEntryView
              record={NEW_RECORD}
              form={c.form}
              quoteExtra={
                configOptions.data ? (
                  <GarageCaseCategoryField
                    record={NEW_RECORD}
                    categories={configOptions.data.categories}
                    value={c.categoryId}
                    onChange={c.setCategoryId}
                    disabled={c.saving}
                  />
                ) : null
              }
            />
          </div>
        ) : null}
      </V2StandardDrawer>
      <GarageCasePrintFrame printer={printer} PrintHeader={PrintHeader} />
    </>
  );
}
