import { Percent, Plus } from "lucide-react";
import { V2Button } from "@/v2/shared/components";
import { V2Loading } from "@/v2/shared/components/atoms/v2-loading";
import { V2AlertBanner } from "@/v2/shared/components/molecules/v2-alert-banner";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2ModulePage } from "@/v2/shared/components/templates/v2-module-page";
import { VatRateFormModal } from "./VatRateFormModal";
import { useVatRateSettingsPage } from "./VatRateSettingsPage.hook";
import { formatVatRateDay, VatRateTable } from "./VatRateTable";

/** Trang "Thuế suất VAT" trong Thiết lập chung: mức mặc định theo ngày hiệu lực. */
export function VatRateSettingsPage() {
  const s = useVatRateSettingsPage();
  const { tr } = s;
  const content = s.loading ? (
    <V2Loading />
  ) : s.failed ? (
    <V2AlertBanner>{tr("loadFailed")}</V2AlertBanner>
  ) : (
    <div className="max-w-3xl p-1" data-testid="vat-rate-settings">
      <VatRateTable
        rates={s.rates}
        canEdit={s.canEdit}
        tr={tr}
        onEdit={(row) => s.setForm({ row })}
        onDelete={s.setDeleting}
      />
    </div>
  );

  return (
    <V2ModulePage
      title={tr("title")}
      description={tr("description")}
      icon={<Percent className="h-4 w-4" />}
      actions={
        s.canEdit && (
          <V2Button
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => s.setForm({})}
          >
            {tr("add")}
          </V2Button>
        )
      }
      tabs={[{ key: "rates", label: tr("title"), kind: "dashboard", content }]}
      overlays={
        <>
          {s.form && (
            <VatRateFormModal
              row={s.form.row}
              rates={s.rates}
              saving={s.saving}
              tr={tr}
              onSubmit={(input) => void s.submit(input)}
              onClose={() => s.setForm(null)}
            />
          )}
          <V2ConfirmModal
            open={s.deleting !== null}
            variant="danger"
            title={tr("deleteTitle")}
            message={tr("deleteMessage", {
              rate: s.deleting?.rate ?? "",
              day: formatVatRateDay(s.deleting?.effectiveFrom ?? ""),
            })}
            confirmLabel={tr("delete")}
            cancelLabel={tr("cancel")}
            isLoading={s.removing}
            onConfirm={s.confirmDelete}
            onCancel={() => s.setDeleting(null)}
          />
        </>
      }
    />
  );
}
