import "@/v2/modules/auth/authProfile.locale";
import { useState, useEffect } from "react";
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { Lock, UserSquare2 } from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  ProfileDrawerTabKey,
  V2UserProfileDrawerProps,
} from "./V2UserProfileDrawer.type";
import { useV2UserProfileDrawer } from "./hooks/useV2UserProfileDrawer";
import { useV2ChangePassword } from "./hooks/useV2ChangePassword";
import { ProfilePersonalView } from "./sections/ProfilePersonalView";
import { ProfilePersonalEdit } from "./sections/ProfilePersonalEdit";
import { ProfileWorkView } from "./sections/ProfileWorkView";
import { ProfileNotesSection } from "./sections/ProfileNotesSection";
import { ProfileImpersonationSection } from "./sections/ProfileImpersonationSection";
import { ProfileSecuritySection } from "./sections/ProfileSecuritySection";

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
  defaultTab = "profile",
  initialProfile,
}: V2UserProfileDrawerProps) {
  const { t } = useV2Translation();
  const [activeTab, setActiveTab] = useState<ProfileDrawerTabKey>(defaultTab);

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

  const passwordState = useV2ChangePassword(handleClose);

  useEffect(() => {
    if (open) {
      setActiveTab(defaultTab);
    } else {
      passwordState.reset();
    }
  }, [open, defaultTab, passwordState.reset]);

  const handleDrawerClose = () => {
    passwordState.reset();
    handleClose();
  };

  const avatarIcon = (
    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
      <V2Text variant="caption" className="font-bold text-primary-foreground">
        {getInitials(viewData.fullName)}
      </V2Text>
    </div>
  );

  const profileActions = editing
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
          onClick: handleDrawerClose,
        },
      ];

  const securityActions = passwordState.success
    ? []
    : [
        {
          label: t("v2.authProfile.cancel"),
          variant: "secondary" as const,
          disabled: passwordState.loading,
          onClick: handleDrawerClose,
        },
        {
          label: t("v2.authProfile.password.submit"),
          primary: true,
          disabled: !passwordState.canSubmit,
          loading: passwordState.loading,
          onClick: () => void passwordState.handleSubmit(),
        },
      ];

  const isSecurityTab = activeTab === "security";

  return (
    <V2StandardDrawer
      open={open}
      onClose={handleDrawerClose}
      mode={isSecurityTab || editing ? "edit" : "view"}
      onToggleEdit={isSecurityTab || editing ? undefined : handleToggleEdit}
      onCancelEdit={!isSecurityTab && editing ? handleToggleEdit : undefined}
      confirmOnCancelEdit={!isSecurityTab && editing}
      confirmOnClose={isSecurityTab ? passwordState.isDirty : editing}
      layout="1-column"
      size="sm"
      icon={avatarIcon}
      title={viewData.fullName}
      subtitle={`${viewData.employeeCode} · ${viewData.department} · ${viewData.roleName}`}
      tabs={[
        {
          key: "profile",
          label: t("v2.authProfile.tabs.profile"),
          icon: <UserSquare2 className="w-3.5 h-3.5" />,
        },
        {
          key: "security",
          label: t("v2.authProfile.tabs.security"),
          icon: <Lock className="w-3.5 h-3.5" />,
        },
      ]}
      activeTabKey={activeTab}
      onTabChange={(key) => setActiveTab(key as ProfileDrawerTabKey)}
      loading={loading}
      error={error ? t(`v2.authProfile.${error}`) : null}
      actions={isSecurityTab ? securityActions : profileActions}
    >
      {isSecurityTab ? (
        <ProfileSecuritySection
          state={passwordState}
          onClose={handleDrawerClose}
        />
      ) : (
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
      )}
    </V2StandardDrawer>
  );
}
