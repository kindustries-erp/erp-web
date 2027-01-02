import type { Meta, StoryObj } from "@storybook/react";
import { reconciliationVi } from "../../../locales/reconciliation.vi";
import { INITIAL_RECONCILIATION_FILTERS } from "../../../domain/types/reconciliationUi.types";
import { ReconciliationToolbar } from "./ReconciliationToolbar";

const TEXT: Record<string, unknown> = {
  ...reconciliationVi.page,
  "verdicts.all": "Mọi kết luận",
};
const k = (key: string, vars: Record<string, unknown> = {}) =>
  String(TEXT[key.replace("page.", "")] ?? key).replace(
    /\{\{(\w+)\}\}/g,
    (_, name) => String(vars[name]),
  );
const noop = () => undefined;

const meta: Meta<typeof ReconciliationToolbar> = {
  title: "V2/Core/Reconciliation/ReconciliationToolbar",
  component: ReconciliationToolbar,
  args: {
    title: "Đối soát garage",
    subtitle: "01/12/2026 - 31/12/2026 · Số liệu lúc 21:40 31/12/26",
    ui: INITIAL_RECONCILIATION_FILTERS,
    setUi: noop,
    filter: "verdict",
    verdicts: ["all"],
    canFill: true,
    filled: 3,
    draftStatus: "saved",
    savedAt: "2026-12-31T14:05:00.000Z",
    onSaveDraft: noop,
    canUndo: true,
    canRedo: false,
    onUndo: noop,
    onRedo: noop,
    formula: null,
    onAddRow: noop,
    refreshing: false,
    checking: false,
    onRefresh: noop,
    onCheck: noop,
    onHistory: noop,
    onClose: noop,
    k,
  },
};
export default meta;
type Story = StoryObj<typeof ReconciliationToolbar>;

export const Default: Story = {};
export const SaveError: Story = { args: { draftStatus: "error" } };
export const Checking: Story = { args: { checking: true } };
export const ViewOnly: Story = {
  args: { canFill: false, filled: 0, draftStatus: "clean" },
};
