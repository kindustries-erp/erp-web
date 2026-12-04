import * as React from "react";
import {
  CheckTemplateFormModal,
  CheckTemplateSettings,
} from "@/v2/core/vehicle-receptions";
import { V2Loading } from "@/v2/shared/components/atoms/v2-loading";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import "../../receptionsGarage.locale";
import { useCheckSettingsPanel } from "./CheckSettingsPanel.hook";

/** Tab "Cấu hình tiếp nhận": thêm/bớt/sắp xếp khối, hạng mục, góc chụp. */
export const CheckSettingsPanel: React.FC = () => {
  const s = useCheckSettingsPanel();
  const { t } = s;
  return (
    <div
      className="min-h-0 flex-1 overflow-y-auto p-1"
      data-testid="check-settings-panel"
    >
      {s.loading || !s.tree ? (
        <V2Loading />
      ) : (
        <CheckTemplateSettings
          tree={s.tree}
          busy={s.busy}
          onAddSection={s.openAddSection}
          onAddItem={s.openAddItem}
          onAddAngle={s.openAddAngle}
          onEdit={s.openEdit}
          onDelete={s.setDeleteTarget}
          onMove={(row, siblings, delta) => void s.move(row, siblings, delta)}
        />
      )}
      {s.formState && (
        <CheckTemplateFormModal
          open
          kind={s.formState.kind}
          section={s.formState.section}
          row={s.formState.row}
          saving={s.saving}
          onSubmit={(form) => void s.submit(form)}
          onClose={s.closeForm}
        />
      )}
      <V2ConfirmModal
        open={!!s.deleteTarget}
        variant="danger"
        title={t("v2.receptionsGarage.confirm.templateDeleteTitle")}
        message={t("v2.vehicleReceptions.settings.deleteConfirm", {
          name: s.deleteTarget?.name ?? "",
        })}
        confirmLabel={t("v2.receptionsGarage.actions.delete")}
        cancelLabel={t("v2.receptionsGarage.actions.close")}
        isLoading={s.busy}
        onConfirm={() => void s.confirmDelete()}
        onCancel={() => s.setDeleteTarget(null)}
        onOpenChange={(o) => !o && s.setDeleteTarget(null)}
      />
    </div>
  );
};
CheckSettingsPanel.displayName = "CheckSettingsPanel";
