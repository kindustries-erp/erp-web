import { V2Input, V2Switch, V2Textarea } from "@/v2/shared/components/atoms";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2_FIELD_SIZE_CLASS } from "@/v2/shared/utils/v2FieldSize";
import {
  POSTING_DIRECTIONS,
  POSTING_SCOPES,
  type PostingDirection,
  type PostingRuleFormValue,
  type PostingScope,
} from "../../../domain/postingRule";
import { PostingRuleLinesEditor } from "./PostingRuleLinesEditor";

export interface PostingRuleFormSectionsProps {
  form: PostingRuleFormValue;
  disabled: boolean;
  accounts: { value: string; label: string }[];
  classifications: Record<PostingScope, { value: string; label: string }[]>;
  errorMessage: string;
  t: (key: string, fallback?: string) => string;
  setForm: (patch: Partial<PostingRuleFormValue>) => void;
}

export function PostingRuleFormSections(props: PostingRuleFormSectionsProps) {
  const { form, t, disabled, setForm } = props;
  const label = (key: string, fallback: string) =>
    t(`v2.postingRules.columns.${key}`, fallback);
  const select = <T extends string>(
    key: "scope" | "direction",
    fallback: string,
    group: string,
    values: readonly T[],
    value: T,
    onValue: (next: T) => void,
  ) => (
    <DrawerField label={label(key, fallback)} required>
      <V2Combobox
        aria-label={label(key, fallback)}
        className={V2_FIELD_SIZE_CLASS}
        searchable={false}
        disabled={disabled}
        options={values.map((v) => ({
          value: v,
          label: t(`v2.postingRules.${group}.${v}`, v),
        }))}
        value={value}
        onValueChange={(v) => v && onValue(v as T)}
      />
    </DrawerField>
  );
  const codes = props.classifications[form.scope];

  return (
    <>
      <DrawerSection title={t("v2.postingRules.form.identity", "Điều kiện")}>
        <div className="grid gap-3 sm:grid-cols-2">
          {select<PostingScope>(
            "scope",
            "Áp dụng cho",
            "scopes",
            POSTING_SCOPES,
            form.scope,
            (scope) => setForm({ scope, classificationCode: "" }),
          )}
          {select<PostingDirection>(
            "direction",
            "Chiều",
            "directions",
            POSTING_DIRECTIONS,
            form.direction,
            (direction) => setForm({ direction }),
          )}
          <DrawerField
            label={label("classificationCode", "Phân loại")}
            required
            className="sm:col-span-2"
          >
            {codes.some((c) => c.value === form.classificationCode) ||
            !form.classificationCode ? (
              <V2Combobox
                aria-label={label("classificationCode", "Phân loại")}
                className={V2_FIELD_SIZE_CLASS}
                disabled={disabled}
                options={codes}
                value={form.classificationCode || null}
                onValueChange={(v) => setForm({ classificationCode: v ?? "" })}
              />
            ) : (
              <V2Input
                aria-label={label("classificationCode", "Phân loại")}
                className={V2_FIELD_SIZE_CLASS}
                disabled
                value={form.classificationCode}
              />
            )}
          </DrawerField>
          <DrawerField
            label={label("note", "Ghi chú")}
            className="sm:col-span-2"
          >
            <V2Textarea
              aria-label={label("note", "Ghi chú")}
              disabled={disabled}
              maxLength={500}
              value={form.note}
              onChange={(e) => setForm({ note: e.target.value })}
            />
          </DrawerField>
          <DrawerField label={label("isActive", "Trạng thái")}>
            <V2Switch
              aria-label={label("isActive", "Trạng thái")}
              disabled={disabled}
              checked={form.isActive}
              onCheckedChange={(isActive) => setForm({ isActive })}
            />
          </DrawerField>
        </div>
      </DrawerSection>
      <DrawerSection title={t("v2.postingRules.form.lines", "Dòng hạch toán")}>
        <PostingRuleLinesEditor
          lines={form.lines}
          accounts={props.accounts}
          allowMoney={form.scope === "CASHFLOW"}
          disabled={disabled}
          t={t}
          onChange={(lines) => setForm({ lines })}
        />
        {props.errorMessage && (
          <p role="alert" className="pt-2 text-xs text-destructive">
            {props.errorMessage}
          </p>
        )}
      </DrawerSection>
    </>
  );
}
