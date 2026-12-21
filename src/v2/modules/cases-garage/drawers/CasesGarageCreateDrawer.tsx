import * as React from "react";
import { ClipboardPlus } from "lucide-react";
import {
  addGarageItemToLines,
  CasesGarageDrawer,
  GARAGE_CASE_GENERAL_HEADER_KEYS,
  GarageCaseEntryView,
  type GarageCaseDetail,
} from "@/v2/core/cases-garage";
import { useGarageItemQuickCreate } from "@/v2/modules/items-garage";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  GarageCasePrintFrame,
  useGarageCasePrint,
} from "../components/garage-case-print";
import { useGarageCaseCreate } from "../hooks/useGarageCaseCreate";
import { CasesGarageCreateSidePanel } from "./CasesGarageCreateSidePanel";
import { buildGarageCaseEntryProgress } from "./GarageCaseDetailDrawer.helper";

/**
 * Phiếu ảo cho form nhập liệu: phiếu ERP (SĐT bắt buộc, không khóa field nào), chưa có dòng.
 */
const NEW_RECORD = {
  origin: "NATIVE",
  overriddenFields: [],
  services: [],
  accountKey: null,
  classification: null,
} as unknown as GarageCaseDetail;

export interface CasesGarageCreateDrawerProps {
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
 * Drawer tạo phiếu dịch vụ: dùng chung shell `CasesGarageDrawer` (XL) với drawer chi tiết;
 * không dùng cột phải, Thông tin chung và Thuộc tính nằm trong lưới nhập liệu.
 */
export function CasesGarageCreateDrawer({
  fromReception,
  cloneFrom = null,
  branchId,
  onClose,
  onCreated,
  PrintHeader,
}: CasesGarageCreateDrawerProps) {
  const { t } = useV2Translation();
  const c = useGarageCaseCreate(fromReception, onCreated, cloneFrom, branchId);
  const title = t("v2.garageCasesPage.create.title", "Phiếu dịch vụ mới");
  const printer = useGarageCasePrint(NEW_RECORD, c.form?.draft);
  // Thêm mã hàng ngay trong phiếu: lưu xong thì điền mã vào dòng trống cuối (hoặc dòng mới).
  const quickItem = useGarageItemQuickCreate((item) =>
    c.form?.onLinesChange(
      addGarageItemToLines(c.form.draft.lines, item, `item-${Date.now()}`),
    ),
  );
  const subtitle = c.receptionNo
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
        );
  // Thông tin chung cạnh hàng đầu, Thuộc tính cạnh hàng dưới: bảng hạng mục trải hết chiều ngang.
  const sidePanel = (part: "top" | "bottom") =>
    c.form ? (
      <CasesGarageCreateSidePanel
        part={part}
        record={NEW_RECORD}
        caseCode={c.caseCode}
        onCaseCodeChange={c.setCaseCode}
        branch={c.branch}
        onBranchChange={c.setBranch}
        headerDraft={c.form.draft.header}
        headerErrors={c.form.errors?.header}
        onHeaderChange={c.form.onHeaderChange}
        configDraft={c.config}
        onConfigChange={c.setConfig}
        saving={c.saving}
      />
    ) : null;

  return (
    <>
      <CasesGarageDrawer
        id="case-garage-create"
        open
        createMode
        onClose={onClose}
        icon={<ClipboardPlus className="h-4 w-4" />}
        title={title}
        subtitle={subtitle}
        loading={c.loading}
        error={c.loadError}
        saveLabel={t("v2.garageCasesPage.create.save", "Lưu")}
        cancelLabel={t("v2.garageCasesPage.create.cancel", "Hủy")}
        saveDisabled={!c.form}
        extraActions={c.form && quickItem.action ? [quickItem.action] : []}
        edit={{
          editing: true,
          dirty: c.dirty,
          saving: c.saving,
          onCancel: onClose,
          onSave: c.save,
        }}
        print={
          c.form
            ? { onPrint: printer.print, insurance: printer.insurance }
            : undefined
        }
        entryProgress={
          c.form ? buildGarageCaseEntryProgress(NEW_RECORD, c.form) : undefined
        }
        panels={{
          entry: c.form ? (
            <div data-testid="case-garage-create-drawer">
              <GarageCaseEntryView
                record={NEW_RECORD}
                form={c.form}
                excludeHeaderKeys={GARAGE_CASE_GENERAL_HEADER_KEYS}
                topAside={sidePanel("top")}
                bottomAside={sidePanel("bottom")}
              />
            </div>
          ) : null,
        }}
      />
      {quickItem.overlay}
      <GarageCasePrintFrame printer={printer} PrintHeader={PrintHeader} />
    </>
  );
}

export { CasesGarageCreateDrawer as GarageCaseCreateDrawer };
