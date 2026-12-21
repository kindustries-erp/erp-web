import type { ComponentType } from "react";
import { V2Input } from "@/v2/shared/components";
import {
  applyGarageCaseAdvisor,
  getGarageCaseAdvisor,
  type GarageCaseAdvisor,
  type GarageCaseHeaderDraft,
} from "../garageCaseEntryHeader.helper";

/** Ô chọn cố vấn do module cung cấp (ví dụ chọn từ danh sách nhân viên). */
export interface GarageCaseAdvisorSelectProps {
  label: string;
  value: GarageCaseAdvisor | null;
  error: boolean;
  disabled: boolean;
  popoverAlign?: "start" | "center" | "end";
  onChange: (advisor: GarageCaseAdvisor | null) => void;
}

export interface GarageCaseAdvisorInputProps {
  label: string;
  draft: GarageCaseHeaderDraft;
  error: boolean;
  disabled: boolean;
  popoverAlign?: "start" | "center" | "end";
  /** Ô chọn của module; bỏ trống thì nhập tên tay (bỏ mã cũ). */
  select?: ComponentType<GarageCaseAdvisorSelectProps>;
  onChange: (draft: GarageCaseHeaderDraft) => void;
}

/** Ô Cố vấn dịch vụ: chọn một người thì gán cả tên và mã nhân viên vào bản nháp. */
export function GarageCaseAdvisorInput({
  label,
  draft,
  error,
  disabled,
  popoverAlign,
  select: Select,
  onChange,
}: GarageCaseAdvisorInputProps) {
  if (Select) {
    return (
      <Select
        label={label}
        value={getGarageCaseAdvisor(draft)}
        error={error}
        disabled={disabled}
        popoverAlign={popoverAlign}
        onChange={(advisor) => onChange(applyGarageCaseAdvisor(draft, advisor))}
      />
    );
  }
  return (
    <V2Input
      aria-label={label}
      sizeVariant="sm"
      value={draft.advisorName}
      error={error}
      disabled={disabled}
      onChange={(event) =>
        onChange(
          applyGarageCaseAdvisor(draft, { code: "", name: event.target.value }),
        )
      }
    />
  );
}
