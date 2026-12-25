import { Copy, PackageSearch } from "lucide-react";
import {
  DrawerSection,
  V2Button,
  V2Stack,
  V2Switch,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageCaseEntryLines } from "../garage-case-entry/garage-case-entry-lines";
import type { GarageCaseEntryLineDraft } from "../garage-case-entry/garageCaseEntryLines.helper";
import { GarageCaseInvoiceBalanceBar } from "./GarageCaseInvoiceBalanceBar";
import type { GarageInvoiceBalance } from "./garageCaseInvoiceLines.helper";
import "./garageCaseInvoiceLines.locale";

export interface GarageCaseInvoiceLinesSectionProps {
  /** Giá trị công tắc đang hiển thị (có thể chưa lưu). */
  enabled: boolean;
  /** Có quyền sửa phiếu: bật/tắt chế độ và sửa bảng. */
  canEdit: boolean;
  toggling?: boolean;
  onToggle: (next: boolean) => void;
  drafts: GarageCaseEntryLineDraft[];
  balance: GarageInvoiceBalance;
  /** Khóa các dòng sai (thiếu tên và diễn giải, số âm, thuế > 100%, chiết khấu vượt thành tiền). */
  errors: readonly string[];
  loading?: boolean;
  /** Công tắc hoặc bảng khác dữ liệu đã lưu. */
  dirty: boolean;
  saving?: boolean;
  copying?: boolean;
  showTax?: boolean;
  onChange: (drafts: GarageCaseEntryLineDraft[]) => void;
  onAdd: () => void;
  onRemoveLine: (key: string, index: number) => void;
  onCopyFromActual: () => void;
  /** Mở danh sách món còn tồn trong kho hóa đơn; bỏ trống thì ẩn nút. */
  onPickFromInvoiceStock?: () => void;
  /** Bỏ trống thì ẩn nút (lưu bằng nút ở chân drawer). */
  onReset?: () => void;
  onSave?: () => void;
}

/**
 * Khối "Dịch vụ xuất hóa đơn" dưới bảng dịch vụ thực làm: công tắc bật chế độ, bảng sửa dòng,
 * thanh tổng so với tổng phiếu. Công tắc chỉ đổi bản nháp; nút Lưu gửi cờ cùng bộ dòng. Lưu khóa khi
 * không đổi gì, hoặc chế độ bật mà lệch tổng hay có dòng sai.
 */
export function GarageCaseInvoiceLinesSection(
  props: GarageCaseInvoiceLinesSectionProps,
) {
  const { t } = useV2Translation();
  const k = (key: string, fallback: string) =>
    t(`v2.garageCaseInvoiceLines.${key}`, fallback);
  const { enabled, canEdit, balance, errors, dirty, saving } = props;
  const editable = enabled && canEdit;
  const title = k("title", "Dịch vụ xuất hóa đơn");
  const saveBlocked = enabled && (!balance.matched || errors.length > 0);
  return (
    <DrawerSection
      collapsible
      sectionKey="invoice-lines"
      title={title}
      count={enabled ? props.drafts.length : undefined}
    >
      <V2Stack gap="sm" data-testid="garage-case-invoice-lines">
        <V2Stack gap="none">
          <V2Switch
            checked={enabled}
            disabled={!canEdit || props.toggling}
            onCheckedChange={props.onToggle}
            label={k("toggle", "Xuất hóa đơn theo hạng mục riêng")}
          />
          <V2Text variant="caption" className="text-muted-foreground">
            {k(
              "toggleHint",
              "Bật khi hạng mục trên hóa đơn khác dịch vụ thực làm. Tổng hóa đơn có thuế phải bằng tổng phiếu; tiền phiếu và công nợ vẫn theo dịch vụ thực làm.",
            )}
          </V2Text>
        </V2Stack>
        {enabled && props.loading ? (
          <V2Text variant="caption" className="text-muted-foreground">
            {k("loading", "Đang tải dịch vụ xuất hóa đơn")}
          </V2Text>
        ) : null}
        {enabled && !props.loading ? (
          <>
            {editable ? (
              <V2Stack gap="xs" className="flex-row flex-wrap">
                <V2Button
                  size="sm"
                  variant="outline"
                  leftIcon={<Copy className="size-3.5" />}
                  isLoading={props.copying}
                  disabled={props.copying || saving}
                  onClick={props.onCopyFromActual}
                >
                  {k("copyFromActual", "Sao chép từ dịch vụ thực làm")}
                </V2Button>
                {props.onPickFromInvoiceStock ? (
                  <V2Button
                    size="sm"
                    variant="outline"
                    leftIcon={<PackageSearch className="size-3.5" />}
                    disabled={saving}
                    onClick={props.onPickFromInvoiceStock}
                  >
                    {k("pickFromInvoiceStock", "Chọn từ kho hóa đơn")}
                  </V2Button>
                ) : null}
              </V2Stack>
            ) : null}
            <GarageCaseEntryLines
              title={title}
              testId="garage-case-invoice-lines-table"
              drafts={props.drafts}
              errors={errors}
              showTax={props.showTax ?? true}
              onChange={editable ? props.onChange : undefined}
              onAdd={editable ? props.onAdd : undefined}
              onRemoveLine={props.onRemoveLine}
              invalidMessage={k(
                "invalidLine",
                "Cần tên hoặc diễn giải; số không âm; thuế suất tối đa 100%; chiết khấu không vượt thành tiền",
              )}
            />
            <GarageCaseInvoiceBalanceBar balance={balance} />
          </>
        ) : null}
        {canEdit &&
        (enabled || dirty) &&
        (saveBlocked || props.onSave || props.onReset) ? (
          <V2Stack
            gap="xs"
            className="flex-row flex-wrap items-center justify-end"
          >
            {saveBlocked ? (
              <V2Text variant="caption" className="text-destructive">
                {balance.matched
                  ? k("invalidLines", "Có dòng chưa hợp lệ")
                  : k(
                      "saveBlocked",
                      "Tổng hóa đơn phải bằng tổng phiếu mới lưu được",
                    )}
              </V2Text>
            ) : null}
            {props.onReset ? (
              <V2Button
                size="sm"
                variant="outline"
                disabled={!dirty || saving}
                onClick={props.onReset}
              >
                {k("reset", "Hoàn tác")}
              </V2Button>
            ) : null}
            {props.onSave ? (
              <V2Button
                size="sm"
                isLoading={saving}
                disabled={!dirty || saveBlocked || saving}
                onClick={props.onSave}
              >
                {k("save", "Lưu dịch vụ hóa đơn")}
              </V2Button>
            ) : null}
          </V2Stack>
        ) : null}
      </V2Stack>
    </DrawerSection>
  );
}
