import { Link2Off } from "lucide-react";
import {
  DrawerSection,
  V2Badge,
  V2Button,
  V2Combobox,
  V2ConfirmModal,
  V2Text,
} from "@/v2/shared/components";
import { useBusinessPartnerLinksSection } from "./BusinessPartnerLinksSection.hook";

export interface BusinessPartnerLinksSectionProps {
  partnerId: string;
  canUpdate: boolean;
}

/**
 * Mục Đối tác liên kết trong drawer: nối các bản ghi của cùng một đối tượng (tạo trùng ở hai thời điểm,
 * vừa là khách vừa là nhà cung cấp) hoặc có liên quan. Liên kết không gộp dữ liệu và gỡ được.
 */
export function BusinessPartnerLinksSection({
  partnerId,
  canUpdate,
}: BusinessPartnerLinksSectionProps) {
  const state = useBusinessPartnerLinksSection(partnerId);
  const { t } = state;
  const typeLabel = (type: string) =>
    type === "SAME_ENTITY"
      ? t("v2.partners.links.sameEntity", "Cùng một đối tượng")
      : t("v2.partners.links.related", "Có liên quan");

  return (
    <DrawerSection
      title={t("v2.partners.links.title", "Đối tác liên kết")}
      count={state.items.length}
      titleExtra={
        canUpdate && !state.adding ? (
          <V2Button
            variant="outline"
            size="sm"
            onClick={() => state.setAdding(true)}
          >
            {t("v2.partners.links.add", "Thêm liên kết")}
          </V2Button>
        ) : undefined
      }
    >
      <div className="space-y-2">
        {state.adding && (
          <div className="grid gap-2 sm:grid-cols-[1fr_180px_auto_auto]">
            <V2Combobox
              options={state.options}
              value={state.relatedId}
              onValueChange={state.setRelatedId}
              onSearchChange={state.setSearch}
              loading={state.searching}
              placeholder={t("v2.partners.links.pick", "Chọn đối tác")}
              searchPlaceholder={t(
                "v2.partners.picker.searchPlaceholder",
                "Tìm theo tên hoặc MST",
              )}
              aria-label={t("v2.partners.links.pick", "Chọn đối tác")}
            />
            <V2Combobox
              searchable={false}
              clearable={false}
              value={state.linkType}
              onValueChange={(v) =>
                state.setLinkType(
                  v === "SAME_ENTITY" ? "SAME_ENTITY" : "RELATED",
                )
              }
              options={[
                { value: "RELATED", label: typeLabel("RELATED") },
                { value: "SAME_ENTITY", label: typeLabel("SAME_ENTITY") },
              ]}
              aria-label={t("v2.partners.links.type", "Loại liên kết")}
            />
            <V2Button
              size="sm"
              disabled={!state.relatedId || state.saving}
              onClick={state.submit}
            >
              {t("v2.partners.links.confirm", "Liên kết")}
            </V2Button>
            <V2Button variant="ghost" size="sm" onClick={state.reset}>
              {t("v2.common.cancel", "Hủy")}
            </V2Button>
          </div>
        )}
        {!state.loading && state.items.length === 0 && !state.adding && (
          <V2Text className="text-sm text-muted-fg">
            {t("v2.partners.links.empty", "Chưa liên kết với đối tác nào")}
          </V2Text>
        )}
        {state.items.map((link) => (
          <div
            key={link.id}
            className="flex items-center gap-2 rounded-md border border-border px-2 py-1.5"
          >
            <div className="min-w-0 flex-1">
              <V2Text className="truncate text-sm font-medium">
                {link.partner.name}
              </V2Text>
              <V2Text className="truncate font-mono text-xs text-muted-fg">
                {[link.partner.code, link.partner.taxCode]
                  .filter(Boolean)
                  .join(" · ")}
              </V2Text>
            </div>
            <V2Badge variant="secondary" size="xs">
              {typeLabel(link.linkType)}
            </V2Badge>
            {canUpdate && (
              <V2Button
                variant="ghost"
                size="icon-sm"
                aria-label={t("v2.partners.links.remove", "Gỡ liên kết")}
                onClick={() => state.setRemoveTarget(link)}
              >
                <Link2Off className="h-4 w-4" />
              </V2Button>
            )}
          </div>
        ))}
      </div>
      <V2ConfirmModal
        open={Boolean(state.removeTarget)}
        title={t("v2.partners.links.remove", "Gỡ liên kết")}
        message={`${t("v2.partners.links.removeMessage", "Gỡ liên kết với")} ${state.removeTarget?.partner.name ?? ""}?`}
        confirmLabel={t("v2.partners.links.remove", "Gỡ liên kết")}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        variant="danger"
        isLoading={state.removing}
        onConfirm={state.confirmRemove}
        onCancel={() => state.setRemoveTarget(null)}
      />
    </DrawerSection>
  );
}
