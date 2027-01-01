import type { Meta, StoryObj } from "@storybook/react";
import { reconciliationGarageWebLocale } from "../../reconciliationGarageWeb.locale";
import { INITIAL_GARAGE_RECON_UI } from "../../domain/garageReconUi.type";
import { GarageReconToolbar } from "./GarageReconToolbar";

const { page } = reconciliationGarageWebLocale.vi;
const TEXT: Record<string, string> = {
  ...(page as unknown as Record<string, string>),
  ...Object.fromEntries(
    Object.entries(page.verdicts).map(([key, value]) => [
      `verdicts.${key}`,
      value,
    ]),
  ),
};
const k = (key: string, vars: Record<string, unknown> = {}) =>
  (TEXT[key.replace("page.", "")] ?? key).replace(/\{\{(\w+)\}\}/g, (_, name) =>
    String(vars[name]),
  );
const noop = () => undefined;

const meta: Meta<typeof GarageReconToolbar> = {
  title: "Modules/CasesGarage/GarageReconToolbar",
  component: GarageReconToolbar,
  args: {
    title: "Đối soát garage",
    subtitle: "01/12/2026 - 31/12/2026 · Số liệu lúc 21:40 31/12/26",
    ui: INITIAL_GARAGE_RECON_UI,
    setUi: noop,
    filter: "verdict",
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
type Story = StoryObj<typeof GarageReconToolbar>;

export const Default: Story = {};
export const SaveError: Story = { args: { draftStatus: "error" } };
export const Checking: Story = { args: { checking: true } };
export const ViewOnly: Story = {
  args: { canFill: false, filled: 0, draftStatus: "clean" },
};
