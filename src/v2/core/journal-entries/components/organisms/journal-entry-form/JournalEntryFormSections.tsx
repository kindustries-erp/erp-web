import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DatePicker } from "@/v2/shared/components/molecules/v2-date-picker";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import {
  V2PostingLinesEditor,
  type PostingAccountOption,
} from "@/v2/shared/components/organisms/v2-posting-lines-editor";
import {
  journalBookLabel,
  type JournalEntry,
  type JournalEntryFormValue,
} from "../../../domain/journalEntry";
import { JournalStatusBadge } from "../../organisms/journal-entry-table";
import { JournalLineDimensions } from "./JournalLineDimensions";
import { JournalSiblingEntries } from "./JournalSiblingEntries";
import { JournalSourceLink } from "./JournalSourceLink";

type Translate = (key: string, fallback?: string) => string;

interface Props {
  entry: JournalEntry | undefined;
  form: JournalEntryFormValue;
  disabled: boolean;
  accounts: PostingAccountOption[];
  errorMessage: string;
  /** Tên chi nhánh theo id, để hiện chiều hạch toán của từng dòng */
  branchNames?: Map<string, string>;
  /** Mở bút toán cặp của cùng chứng từ */
  onOpenEntry?: (id: string) => void;
  t: Translate;
  setForm: (patch: Partial<JournalEntryFormValue>) => void;
}

export function JournalEntryFormSections(props: Props) {
  const { entry, form, disabled, t, setForm } = props;
  const notices = entry
    ? [
        ...entry.warnings.map((code) =>
          t(`v2.journalEntries.warnings.${code}`, code),
        ),
        ...(entry.isStale
          ? [
              t(
                "v2.journalEntries.staleNotice",
                "Chứng từ nguồn đã đổi so với lúc dựng bút toán",
              ),
            ]
          : []),
        ...(entry.statusReason ? [entry.statusReason] : []),
      ]
    : [];

  return (
    <div className="space-y-4">
      {entry && (
        <div className="flex flex-wrap items-center gap-2">
          <JournalStatusBadge status={entry.status} t={t} />
          <V2Text as="span">
            {[entry.entryNo, entry.subjectName].filter(Boolean).join(" · ")}
          </V2Text>
          <V2Text as="span" className="text-muted-foreground">
            {journalBookLabel(t, entry.invoiceFlag)}
          </V2Text>
          <JournalSourceLink entry={entry} t={t} />
        </div>
      )}
      {entry && (
        <JournalSiblingEntries
          entry={entry}
          t={t}
          onOpenEntry={props.onOpenEntry}
        />
      )}
      {notices.length > 0 && (
        <ul className="space-y-1 rounded-md border border-warning bg-warning-bg p-3">
          {notices.map((notice) => (
            <li key={notice}>
              <V2Text as="span">{notice}</V2Text>
            </li>
          ))}
        </ul>
      )}
      <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
        <DrawerField
          label={t("v2.journalEntries.columns.entryDate", "Ngày hạch toán")}
        >
          <V2DatePicker
            value={form.entryDate || null}
            onValueChange={(value) => setForm({ entryDate: value ?? "" })}
            disabled={disabled}
          />
        </DrawerField>
        <DrawerField
          label={t("v2.journalEntries.columns.description", "Diễn giải")}
        >
          <V2Input
            aria-label={t("v2.journalEntries.columns.description", "Diễn giải")}
            value={form.description}
            maxLength={1000}
            disabled={disabled}
            onChange={(event) => setForm({ description: event.target.value })}
          />
        </DrawerField>
      </div>
      <V2PostingLinesEditor
        lines={form.lines}
        accounts={props.accounts}
        onChange={(lines) => setForm({ lines })}
        disabled={disabled}
        autoBalance
      />
      <JournalLineDimensions
        lines={entry?.lines ?? []}
        branchNames={props.branchNames}
        t={t}
      />
      {props.errorMessage && (
        <V2Text as="p" className="text-destructive">
          {props.errorMessage}
        </V2Text>
      )}
    </div>
  );
}
