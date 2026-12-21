import type * as React from "react";
import type { GarageCaseListItem } from "../../../cases";
import {
  GARAGE_CASE_HEADER_FIELDS,
  GarageCaseHeaderFieldKind,
  isGarageCaseHeaderLocked,
  type GarageCaseHeaderDraft,
  type GarageCaseHeaderKey,
} from "../../garage-case-entry/garageCaseEntryHeader.helper";
import {
  GarageCaseAdvisorInput,
  type GarageCaseAdvisorSelectProps,
} from "../../garage-case-entry/garage-case-entry-header/GarageCaseAdvisorInput";
import { GarageCaseEntryHeaderInput } from "../../garage-case-entry/garage-case-entry-header/GarageCaseEntryHeaderInput";

type Translate = (key: string, fallback: string) => string;

export interface GarageCaseGeneralHeaderEdit {
  origin: GarageCaseListItem["origin"];
  draft: GarageCaseHeaderDraft;
  errors?: readonly GarageCaseHeaderKey[];
  onChange: (draft: GarageCaseHeaderDraft) => void;
  /** Ô chọn Cố vấn dịch vụ của module; bỏ trống thì nhập tên tay. */
  advisorSelect?: React.ComponentType<GarageCaseAdvisorSelectProps>;
}

const FIELD_BY_KEY = new Map(GARAGE_CASE_HEADER_FIELDS.map((f) => [f.key, f]));

/** Ô sửa một field đầu phiếu trong Thông tin chung; không ở chế độ sửa thì `undefined`. */
export function renderGarageCaseGeneralEditInput(
  t: Translate,
  headerEdit: GarageCaseGeneralHeaderEdit | undefined,
  key: GarageCaseHeaderKey,
  fallbackLabel: string,
): React.ReactNode | undefined {
  if (!headerEdit) return undefined;
  const field = FIELD_BY_KEY.get(key);
  if (!field) return undefined;
  const common = {
    label: t(`v2.garageCaseEntry.fields.${key}`, fallbackLabel),
    error: Boolean(headerEdit.errors?.includes(key)),
    disabled: isGarageCaseHeaderLocked({ origin: headerEdit.origin }, key),
    popoverAlign: "end" as const,
  };
  if (field.kind === GarageCaseHeaderFieldKind.ADVISOR) {
    return (
      <GarageCaseAdvisorInput
        {...common}
        draft={headerEdit.draft}
        select={headerEdit.advisorSelect}
        onChange={headerEdit.onChange}
      />
    );
  }
  return (
    <GarageCaseEntryHeaderInput
      {...common}
      field={field}
      value={headerEdit.draft[key]}
      onChange={(next) =>
        headerEdit.onChange({ ...headerEdit.draft, [key]: next })
      }
    />
  );
}
