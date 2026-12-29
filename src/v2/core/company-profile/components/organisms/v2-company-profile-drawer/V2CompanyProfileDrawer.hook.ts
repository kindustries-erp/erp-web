import { useCallback, useEffect, useMemo, useState } from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  V2_DEFAULT_ACCOUNTING_REGIME,
  type V2CompanyProfile,
  type V2UpdateCompanyProfilePayload,
  type V2UploadCompanyLogoResult,
} from "../../../domain/entities/company-profile.entity";
import {
  CompanyProfileFieldKey,
  type CompanyLogoField,
} from "../../../domain/company-profile.enum";
import {
  resolveCompanyLogoUrl,
  validateCompanyLogoFile,
} from "../../../domain/rules/company-logo.rules";
import {
  validateCompanyProfileForm,
  type CompanyProfileFormErrors,
  type CompanyProfileFormValues,
} from "../../../domain/rules/company-profile-form.rules";

function toFormValues(
  profile: V2CompanyProfile | null | undefined,
): CompanyProfileFormValues {
  return {
    [CompanyProfileFieldKey.COMPANY_NAME]: profile?.companyName ?? "",
    [CompanyProfileFieldKey.SHORT_NAME]: profile?.shortName ?? "",
    [CompanyProfileFieldKey.TAX_CODE]: profile?.taxCode ?? "",
    [CompanyProfileFieldKey.ADDRESS]: profile?.address ?? "",
    [CompanyProfileFieldKey.MOBI_PHONE]: profile?.mobiPhone ?? "",
    [CompanyProfileFieldKey.EMAIL]: profile?.email ?? "",
    [CompanyProfileFieldKey.NOTE]: profile?.note ?? "",
    [CompanyProfileFieldKey.LOGO]: profile?.logo ?? "",
    [CompanyProfileFieldKey.DOCUMENT_LOGO]: profile?.documentLogo ?? "",
    [CompanyProfileFieldKey.ACCOUNTING_REGIME]:
      profile?.accountingRegime ?? V2_DEFAULT_ACCOUNTING_REGIME,
    [CompanyProfileFieldKey.PURCHASE_ACCRUAL_ACCOUNT]:
      profile?.purchaseAccrualAccountId ?? "",
    [CompanyProfileFieldKey.SALE_ACCRUAL_ACCOUNT]:
      profile?.saleAccrualAccountId ?? "",
  };
}

export interface UseV2CompanyProfileDrawerParams {
  open: boolean;
  profile: V2CompanyProfile | null | undefined;
  apiBaseUrl: string;
  onClose: () => void;
  onSave: (payload: V2UpdateCompanyProfilePayload) => Promise<unknown>;
  onUploadLogo: (
    file: File,
    field: CompanyLogoField,
  ) => Promise<V2UploadCompanyLogoResult>;
}

export function useV2CompanyProfileDrawer({
  open,
  profile,
  apiBaseUrl,
  onClose,
  onSave,
  onUploadLogo,
}: UseV2CompanyProfileDrawerParams) {
  const { t } = useV2Translation();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<CompanyProfileFormValues>(() =>
    toFormValues(profile),
  );
  const [fieldErrors, setFieldErrors] = useState<CompanyProfileFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(toFormValues(profile));
      setFieldErrors({});
      setSubmitError(null);
      setEditing(false);
    }
  }, [open, profile]);

  const setField = useCallback(
    <K extends keyof CompanyProfileFormValues>(
      key: K,
      value: CompanyProfileFormValues[K],
    ) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      setFieldErrors((prev) => {
        if (!prev[key]) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });
    },
    [],
  );

  const handleToggleEdit = useCallback(() => {
    setForm(toFormValues(profile));
    setFieldErrors({});
    setSubmitError(null);
    setEditing((prev) => !prev);
  }, [profile]);

  const handleClose = useCallback(() => {
    setForm(toFormValues(profile));
    setFieldErrors({});
    setSubmitError(null);
    setEditing(false);
    onClose();
  }, [profile, onClose]);

  const handleSave = useCallback(async () => {
    const errors = validateCompanyProfileForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitError(null);
    try {
      await onSave({
        companyName: form.companyName.trim(),
        shortName: form.shortName.trim() || null,
        taxCode: form.taxCode.trim() || null,
        address: form.address.trim() || null,
        mobiPhone: form.mobiPhone.trim() || null,
        email: form.email.trim() || null,
        note: form.note.trim() || null,
        logo: form.logo.trim() || null,
        documentLogo: form.documentLogo.trim() || null,
        accountingRegime: form.accountingRegime,
        purchaseAccrualAccountId: form.purchaseAccrualAccountId || null,
        saleAccrualAccountId: form.saleAccrualAccountId || null,
      });
      setEditing(false);
    } catch {
      setSubmitError(t("v2.companyProfile.updateFail"));
    }
  }, [form, onSave, t]);

  const handleLogoFile = useCallback(
    async (field: CompanyLogoField, file: File | undefined) => {
      if (!file) return;
      const errKey = validateCompanyLogoFile(file, field);
      if (errKey) {
        setSubmitError(t(errKey));
        return;
      }
      setSubmitError(null);
      try {
        const uploaded = await onUploadLogo(file, field);
        setField(field, uploaded.url);
      } catch {
        setSubmitError(t("v2.companyProfile.uploadFail"));
      }
    },
    [onUploadLogo, setField, t],
  );

  const logoUrls = useMemo(
    () => ({
      [CompanyProfileFieldKey.LOGO]: resolveCompanyLogoUrl(
        form.logo,
        apiBaseUrl,
      ),
      [CompanyProfileFieldKey.DOCUMENT_LOGO]: resolveCompanyLogoUrl(
        form.documentLogo,
        apiBaseUrl,
      ),
    }),
    [form.logo, form.documentLogo, apiBaseUrl],
  );

  return {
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
  };
}
