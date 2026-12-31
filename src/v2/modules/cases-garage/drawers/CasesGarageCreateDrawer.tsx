import * as React from "react";
import { ClipboardPlus } from "lucide-react";
import {
  addGarageItemToLines,
  garageCaseNewLineTaxRate,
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
import {
  GarageCaseManagementPanel,
  GarageCaseOwnerFields,
} from "../components/garage-case-side-panel";
import { useGarageCaseVatRecord } from "../hooks/useGarageCaseVatRecord";
import { useGarageCaseCreate } from "../hooks/useGarageCaseCreate";
import { buildGarageCaseEntryProgress } from "./GarageCaseDetailDrawer.helper";

/**
 * Phiếu ảo cho form nhập liệu: phiếu ERP (SĐT bắt buộc, không khóa field nào), chưa có dòng.
 */
const NEW_RECORD = {
  origin: "NATIVE",
  overriddenFields: [],
  services: [],
  dataWarnings: [],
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
 * Drawer tạo phiếu dịch vụ: cùng shell `CasesGarageDrawer` và cùng bố cục một màn hình với drawer xem/sửa.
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
  const record = useGarageCaseVatRecord(
    NEW_RECORD,
    c.form?.draft.header.completedAt,
  );
  const title = t("v2.garageCasesPage.create.title", "Phiếu dịch vụ mới");
  const printer = useGarageCasePrint(record, c.form?.draft);
  // Thêm mã hàng ngay trong phiếu: lưu xong thì điền mã vào dòng trống cuối (hoặc dòng mới).
  const quickItem = useGarageItemQuickCreate((item) =>
    c.form?.onLinesChange(
      addGarageItemToLines(
        c.form.draft.lines,
        item,
        `item-${Date.now()}`,
        garageCaseNewLineTaxRate(c.form.draft, record),
      ),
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
  const configForm = {
    baseline: c.config,
    draft: c.config,
    saving: c.saving,
    onChange: c.setConfig,
  };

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
        print={c.form ? { onPrint: printer.print } : undefined}
        entryProgress={
          c.form ? buildGarageCaseEntryProgress(record, c.form) : undefined
        }
        panels={{
          entry: c.form ? (
            <div
              className="flex min-h-0 flex-1 flex-col"
              data-testid="case-garage-create-drawer"
            >
              <GarageCaseEntryView
                record={record}
                form={c.form}
                excludeHeaderKeys={GARAGE_CASE_GENERAL_HEADER_KEYS}
                quoteExtra={
                  <GarageCaseOwnerFields
                    record={record}
                    config={configForm}
                    header={{
                      draft: c.form.draft.header,
                      onChange: c.form.onHeaderChange,
                    }}
                  />
                }
                moreExtra={
                  <GarageCaseManagementPanel
                    record={record}
                    createConfig={{
                      caseCode: c.caseCode,
                      onCaseCodeChange: c.setCaseCode,
                      branch: c.branch,
                      onBranchChange: c.setBranch,
                      configDraft: c.config,
                      onConfigChange: c.setConfig,
                      saving: c.saving,
                    }}
                    headerEdit={{
                      origin: "NATIVE",
                      draft: c.form.draft.header,
                      errors: c.form.errors?.header,
                      onChange: c.form.onHeaderChange,
                    }}
                  />
                }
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
