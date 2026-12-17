import type { Meta, StoryObj } from "@storybook/react";
import "../../../employees.locale";
import { EmployeeImportReview } from "./EmployeeImportReview";
import { reviewPreviewFixture, reviewTwoErrorsFixture } from "./reviewFixtures";

const t = (_key: string, fallback?: string) => fallback ?? _key;
const noop = () => undefined;

const meta: Meta<typeof EmployeeImportReview> = {
  title: "Core/Employees/EmployeeImportReview",
  component: EmployeeImportReview,
  tags: ["autodocs"],
  args: {
    preview: reviewPreviewFixture,
    t,
    skippedRows: [],
    rowNames: {},
    branchOptions: [{ value: "ĐT", label: "ĐT · Đào Trí" }],
    cellValue: () => undefined,
    editCell: noop,
    setSkipped: noop,
  },
};

export default meta;
type Story = StoryObj<typeof EmployeeImportReview>;

export const CoLoi: Story = {};
export const ChiCanhBao: Story = {
  args: {
    preview: { ...reviewPreviewFixture, errorCount: 0, errors: [] },
  },
};
export const CoDongBoQua: Story = {
  args: {
    skippedRows: [131],
    rowNames: { 131: "Trần Đình Thu" },
    preview: { ...reviewPreviewFixture, errorCount: 0, errors: [] },
  },
};
export const DangKiemTraLai: Story = { args: { checking: true } };
export const NhieuLoiChonNhieu: Story = {
  args: { preview: reviewTwoErrorsFixture },
};
