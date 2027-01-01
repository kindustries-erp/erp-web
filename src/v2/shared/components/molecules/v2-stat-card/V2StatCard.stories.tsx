import type { Meta, StoryObj } from "@storybook/react";
import { Wallet } from "lucide-react";
import { V2Progress } from "@/v2/shared/components/atoms/v2-progress";
import { V2Tone } from "@/v2/shared/constants/v2Tone";
import { V2StatCard } from "./V2StatCard";

const meta: Meta<typeof V2StatCard> = {
  title: "Components/Molecules/V2StatCard",
  component: V2StatCard,
  tags: ["autodocs"],
  args: {
    label: "Doanh thu tháng",
    value: "1.250.000.000",
    unit: "₫",
  },
};

export default meta;
type Story = StoryObj<typeof V2StatCard>;

export const Default: Story = {};

export const WithIconAndTrend: Story = {
  args: {
    icon: <Wallet className="h-4 w-4" />,
    trend: { direction: "up", label: "+12% so với tháng trước" },
  },
};

export const WithIconToneAndFooter: Story = {
  args: {
    icon: <Wallet className="h-4 w-4" />,
    iconTone: V2Tone.SUCCESS,
    valueClassName: "text-down-fg",
    footer: <V2Progress value={77} label="Đã thu" showValue />,
  },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Elevated: Story = { args: { elevated: true } };
