import * as React from "react";
import { ClipboardPlus } from "lucide-react";
import {
  CasesGarageDrawer,
  GARAGE_CASE_GENERAL_HEADER_KEYS,
  GarageCaseEntryView,
  type GarageCaseDetail,
} from "@/v2/core/cases-garage";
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
 * Drawer tạo phiếu dịch vụ: dùng chung shell `CasesGarageDrawer` (2 cột XL) với drawer chi tiết.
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
        edit={{
          editing: true,
          dirty: c.dirty,
          saving: c.saving,
          onCancel: onClose,
          onSave: c.save,
        }}
        print={c.form ? { onPrint: printer.print } : undefined}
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
              />
            </div>
          ) : null,
        }}
        rightPanel={
          c.form ? (
            <CasesGarageCreateSidePanel
              record={NEW_RECORD}
              caseCode={c.caseCode}
              onCaseCodeChange={c.setCaseCode}
              headerDraft={c.form.draft.header}
              headerErrors={c.form.errors?.header}
              onHeaderChange={c.form.onHeaderChange}
              configDraft={c.config}
              onConfigChange={c.setConfig}
              saving={c.saving}
            />
          ) : null
        }
      />
      <GarageCasePrintFrame printer={printer} PrintHeader={PrintHeader} />
    </>
  );
}

export { CasesGarageCreateDrawer as GarageCaseCreateDrawer };
