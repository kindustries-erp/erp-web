import "@/v2/modules/auth/authProfile.locale";
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2UserProfileDrawerProps } from "./V2UserProfileDrawer.type";
import { useV2UserProfileDrawer } from "./hooks/useV2UserProfileDrawer";
import { ProfilePersonalView } from "./sections/ProfilePersonalView";
import { ProfilePersonalEdit } from "./sections/ProfilePersonalEdit";
import { ProfileWorkView } from "./sections/ProfileWorkView";
import { ProfileNotesSection } from "./sections/ProfileNotesSection";
import { ProfileImpersonationSection } from "./sections/ProfileImpersonationSection";

function getInitials(name: string): string {
  const parts = name.split(" ").filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .slice(-2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

export function V2UserProfileDrawer({
  open,
  onClose,
  initialProfile,
}: V2UserProfileDrawerProps) {
  const { t } = useV2Translation();
  const {
    viewData,
    form,
    loading,
    saving,
    editing,
    error,
    impersonation,
    setField,
    handleToggleEdit,
    handleClose,
    handleSave,
    handleStopImpersonation,
  } = useV2UserProfileDrawer(open, onClose, initialProfile);

  const avatarIcon = (
    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
      <V2Text variant="caption" className="font-bold text-primary-foreground">
        {getInitials(viewData.fullName)}
      </V2Text>
    </div>
  );

  const actions = editing
    ? [
        {
          label: t("v2.authProfile.cancel"),
          variant: "secondary" as const,
          onClick: handleToggleEdit,
        },
        {
          label: t("v2.authProfile.saveChanges"),
          primary: true,
          disabled: saving,
          loading: saving,
          onClick: handleSave,
        },
      ]
    : [
        {
          label: t("v2.authProfile.close"),
          variant: "secondary" as const,
          onClick: handleClose,
        },
      ];

  return (
    <V2StandardDrawer
      open={open}
      onClose={handleClose}
      mode={editing ? "edit" : "view"}
      onToggleEdit={handleToggleEdit}
      confirmOnClose={editing}
      layout="1-column"
      size="sm"
      icon={avatarIcon}
      title={viewData.fullName}
      subtitle={`${viewData.employeeCode} · ${viewData.department} · ${viewData.roleName}`}
      loading={loading}
      error={error ? t(`v2.authProfile.${error}`) : null}
      actions={actions}
    >
      <V2Stack gap="md">
        {editing ? (
          <ProfilePersonalEdit
            data={viewData}
            form={form}
            onChange={setField}
          />
        ) : (
          <ProfilePersonalView data={viewData} />
        )}

        <ProfileWorkView data={viewData} />

        <ProfileNotesSection
          editing={editing}
          notes={editing ? form.notes : viewData.notes}
          onChange={(val) => setField("notes", val)}
        />

        {!editing && impersonation?.active && (
          <ProfileImpersonationSection
            actorEmail={impersonation.actor?.email}
            onStop={handleStopImpersonation}
          />
        )}
      </V2Stack>
    </V2StandardDrawer>
  );
}
