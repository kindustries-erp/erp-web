import { useState, useEffect, useCallback, useMemo } from "react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import {
  fetchV2Profile,
  updateV2Profile,
  type V2ProfileData,
  type V2UpdateProfilePayload,
} from "@/v2/modules/auth/api/v2AuthApi";
import type {
  ProfileEditForm,
  ProfileViewData,
} from "../V2UserProfileDrawer.type";

function toForm(data: V2ProfileData | null): ProfileEditForm {
  return {
    fullName: data?.fullName ?? data?.employee?.fullName ?? "",
    phone: data?.phone ?? data?.employee?.phone ?? "",
    notes: data?.notes ?? data?.employee?.notes ?? "",
  };
}

export function toViewData(data: V2ProfileData | null): ProfileViewData {
  const emp = data?.employee ?? null;
  return {
    employeeCode: emp?.employeeCode ?? "—",
    fullName: data?.fullName ?? emp?.fullName ?? data?.email ?? "—",
    email: data?.email ?? emp?.email ?? "—",
    phone: data?.phone ?? emp?.phone ?? "—",
    department: emp?.departmentLabel ?? emp?.department ?? "—",
    position: emp?.jobTitle || "—",
    roleName: data?.roleName ?? "—",
    notes: data?.notes ?? emp?.notes ?? "",
    status: (emp?.status ?? data?.status ?? "ACTIVE").toLowerCase(),
    hasLinkedEmployee: Boolean(emp),
  };
}

export function useV2UserProfileDrawer(
  open: boolean,
  onClose: () => void,
  initialProfile?: V2ProfileData | null,
) {
  const impersonation = useAuthStore((s) => s.impersonation);
  const stopImpersonationAction = useAuthStore(
    (s) => s.stopImpersonationAction,
  );
  const bootstrapAction = useAuthStore((s) => s.bootstrapAction);

  const [profile, setProfile] = useState<V2ProfileData | null>(
    initialProfile ?? null,
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ProfileEditForm>(() =>
    toForm(initialProfile ?? null),
  );

  useEffect(() => {
    if (!open) return;
    if (initialProfile) {
      setProfile(initialProfile);
      setForm(toForm(initialProfile));
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchV2Profile()
      .then((data) => {
        if (cancelled) return;
        setProfile(data);
        setForm(toForm(data));
      })
      .catch(() => {
        if (!cancelled) setError("loadFail");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, initialProfile]);

  const setField = useCallback(
    <K extends keyof ProfileEditForm>(key: K, value: ProfileEditForm[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const handleToggleEdit = useCallback(() => {
    setEditing((prev) => {
      if (prev) setForm(toForm(profile));
      return !prev;
    });
    setError(null);
  }, [profile]);

  const handleClose = useCallback(() => {
    setEditing(false);
    setError(null);
    setForm(toForm(profile));
    onClose();
  }, [profile, onClose]);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setError(null);
    const payload: V2UpdateProfilePayload = {
      fullName: form.fullName.trim() || null,
      phone: form.phone.trim() || null,
      notes: form.notes.trim() || null,
    };
    try {
      await updateV2Profile(payload);
      const fresh = await fetchV2Profile();
      setProfile(fresh);
      setForm(toForm(fresh));
      setEditing(false);
      await bootstrapAction().catch(() => undefined);
    } catch {
      setError("updateFail");
    } finally {
      setSaving(false);
    }
  }, [form, bootstrapAction]);

  const handleStopImpersonation = useCallback(() => {
    stopImpersonationAction("manual");
    handleClose();
  }, [stopImpersonationAction, handleClose]);

  const viewData = useMemo(() => toViewData(profile), [profile]);

  return {
    profile,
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
  };
}
