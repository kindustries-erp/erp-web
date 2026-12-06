import type { Meta, StoryObj } from "@storybook/react";
import { DrawerSection } from "../v2-drawer-section";
import { V2SectionNav } from "./V2SectionNav";
import { V2SectionStatus, type V2SectionNavItem } from "./V2SectionNav.type";

const meta: Meta<typeof V2SectionNav> = {
  title: "Components/Molecules/V2SectionNav",
  component: V2SectionNav,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof V2SectionNav>;

const sections: V2SectionNavItem[] = [
  {
    key: "info",
    label: "Thông tin phiếu",
    shortLabel: "Thông tin",
    status: V2SectionStatus.COMPLETE,
  },
  {
    key: "partner",
    label: "Đối tượng và xe",
    shortLabel: "Đối tượng",
    status: V2SectionStatus.PARTIAL,
    progress: 0.5,
    hint: "thiếu số tiền dòng phiếu DV",
  },
  {
    key: "transfer",
    label: "Chuyển khoản & QR",
    shortLabel: "Chuyển khoản",
    status: V2SectionStatus.EMPTY,
  },
  { key: "attachments", label: "Đính kèm", status: V2SectionStatus.EMPTY },
  { key: "note", label: "Ghi chú", status: V2SectionStatus.EMPTY },
];

const withError = sections.map((s) =>
  s.key === "transfer"
    ? { ...s, status: V2SectionStatus.ERROR, hint: "số tài khoản sai" }
    : s,
);

const Scrollable = ({
  items,
  width,
}: {
  items: V2SectionNavItem[];
  width?: number;
}) => (
  <div
    style={width ? { width } : undefined}
    className="h-[420px] overflow-y-auto rounded-lg border bg-[color:var(--drawer-bg)] p-3"
  >
    <V2SectionNav items={items} ariaLabel="Mục lục phiếu" />
    {items.map((s) => (
      <DrawerSection key={s.key} title={s.label} sectionKey={s.key}>
        <div className="h-48 rounded bg-muted" />
      </DrawerSection>
    ))}
  </div>
);

/** Vạch nối giữa các mục, vòng tiến độ, ✓, pill trượt sau mục đang xem, ô tổng kết "1/5". */
export const WithStatuses: Story = {
  render: () => <Scrollable items={sections} />,
};

/** Có lỗi: vòng "!" đỏ, ô tổng kết thành nút "1 lỗi" (bấm cuộn tới nhóm lỗi). */
export const WithError: Story = {
  render: () => <Scrollable items={withError} />,
};

/** Không truyền trạng thái: chỉ số thứ tự, không có ô tổng kết. */
export const NumbersOnly: Story = {
  render: () => (
    <Scrollable items={sections.map(({ key, label }) => ({ key, label }))} />
  ),
};

/** Khung hẹp 380px: tự thu gọn, chỉ mục đang xem có chữ, tên đầy đủ ở tooltip. */
export const AutoCompact: Story = {
  render: () => <Scrollable items={sections} width={380} />,
};

/** Theme classic-dark: success và primary đổi sang teal theo token theme. */
export const ClassicDark: Story = {
  render: () => (
    <div className="theme-classic-dark dark bg-background p-2 text-foreground">
      <Scrollable items={withError} />
    </div>
  ),
};

/** Theme modern-dark. */
export const ModernDark: Story = {
  render: () => (
    <div className="theme-modern-dark dark bg-background p-2 text-foreground">
      <Scrollable items={sections} />
    </div>
  ),
};

/** Mobile 360px: mục cao 44px, tự thu gọn, hai mép mờ. */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => <Scrollable items={sections} width={360} />,
};
