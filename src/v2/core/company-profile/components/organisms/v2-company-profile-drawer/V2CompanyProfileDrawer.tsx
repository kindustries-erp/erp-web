import "../../../companyProfile.locale";
import {
  V2AlertBanner,
  V2Image,
  V2Stack,
  V2StandardDrawer,
  V2Text,
} from "@/v2/shared/components";
import { Building2 } from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { CompanyProfileFieldKey } from "../../../domain/company-profile.enum";
import { CompanyAccrualAccounts } from "./sections/CompanyAccrualAccounts";
import { CompanyAccountingSection } from "./sections/CompanyAccountingSection";
import { CompanyContactEdit } from "./sections/CompanyContactEdit";
import { CompanyContactView } from "./sections/CompanyContactView";
import { CompanyGeneralEdit } from "./sections/CompanyGeneralEdit";
import { CompanyGeneralView } from "./sections/CompanyGeneralView";
import { CompanyLogoSection } from "./sections/CompanyLogoSection";
import { CompanyNotesSection } from "./sections/CompanyNotesSection";
import { useV2CompanyProfileDrawer } from "./V2CompanyProfileDrawer.hook";
import type { V2CompanyProfileDrawerProps } from "./V2CompanyProfileDrawer.type";

export function V2CompanyProfileDrawer({
  open,
  onClose,
  profile,
  loading = false,
  saving = false,
  uploadingLogo = false,
  canEdit = true,
  apiBaseUrl = "",
  accountOptions,
  onSave,
  onUploadLogo,
}: V2CompanyProfileDrawerProps) {
  const { t } = useV2Translation();
  const {
    editing,
    form,
    fieldErrors,
    submitError,
    logoUrls,
    setField,
    handleToggleEdit,
    handleClose,
    handleSave,
    handleLogoFile,
  } = useV2CompanyProfileDrawer({
    open,
    profile,
    apiBaseUrl,
    onClose,
    onSave,
    onUploadLogo,
  });

  const headerIcon = (
    <div className="w-8 h-8 rounded-full overflow-hidden border border-border bg-background flex items-center justify-center shrink-0">
      <V2Image
        src={logoUrls[CompanyProfileFieldKey.LOGO]}
        alt={form.companyName || t("v2.companyProfile.title")}
        className="w-full h-full object-contain"
        containerClassName="w-full h-full flex items-center justify-center bg-primary text-primary-foreground"
        fallbackIcon={<Building2 className="w-4 h-4 text-primary-foreground" />}
      />
    </div>
  );

  const actions = editing
    ? [
        {
          label: t("v2.companyProfile.cancel"),
          variant: "secondary" as const,
          disabled: saving || uploadingLogo,
          onClick: handleToggleEdit,
        },
        {
          label: t("v2.companyProfile.saveChanges"),
          primary: true,
          disabled: saving || uploadingLogo,
          loading: saving,
          onClick: () => void handleSave(),
        },
      ]
    : [
        {
          label: t("v2.companyProfile.close"),
          variant: "secondary" as const,
          onClick: handleClose,
        },
      ];

  return (
    <V2StandardDrawer
      open={open}
      mode={editing ? "edit" : "view"}
      onClose={handleClose}
      onToggleEdit={canEdit && !editing ? handleToggleEdit : undefined}
      onCancelEdit={canEdit && editing ? handleToggleEdit : undefined}
      confirmOnCancelEdit={editing}
      icon={headerIcon}
      title={profile?.companyName || t("v2.companyProfile.title")}
      subtitle={profile?.taxCode || t("v2.companyProfile.subtitleFallback")}
      layout="1-column"
      size="sm"
      loading={loading}
      confirmOnClose={editing}
      actions={actions}
      leftPanel={
        <V2Stack gap="md">
          {/* Không đưa vào prop `error` của drawer: prop đó thay cả form bằng màn báo lỗi. */}
          {submitError && (
            <div className="sticky top-0 z-10 rounded-lg bg-background">
              <V2AlertBanner className="px-3 py-2">{submitError}</V2AlertBanner>
            </div>
          )}
          {editing && (
            <CompanyLogoSection
              logoUrls={logoUrls}
              uploading={uploadingLogo}
              onSelectFile={(field, file) => void handleLogoFile(field, file)}
              onRemoveLogo={(field) => setField(field, "")}
            />
          )}
          {editing ? (
            <>
              <CompanyGeneralEdit
                form={form}
                errors={fieldErrors}
                onChange={setField}
              />
              <CompanyContactEdit
                form={form}
                errors={fieldErrors}
                onChange={setField}
              />
            </>
          ) : (
            <>
              <CompanyGeneralView data={form} />
              <CompanyContactView data={form} />
            </>
          )}
          <CompanyAccountingSection
            value={form.accountingRegime}
            editing={editing}
            onChange={setField}
          />
          <CompanyAccrualAccounts
            form={form}
            errors={fieldErrors}
            editing={editing}
            options={accountOptions}
            onChange={setField}
          />
          <CompanyNotesSection
            editing={editing}
            form={form}
            onChange={setField}
          />
          {!profile && !loading && (
            <V2Text variant="caption" color="muted">
              {t("v2.companyProfile.subtitleFallback")}
            </V2Text>
          )}
        </V2Stack>
      }
    />
  );
}
