import type { Meta, StoryObj } from "@storybook/react";
import { Home, Users, Wrench } from "lucide-react";
import { V2BreadcrumbCascade } from "./V2BreadcrumbCascade";

const leaf = (id: string, label: string) => ({
  id,
  label,
  icon: Users,
  href: "#",
});

const meta: Meta<typeof V2BreadcrumbCascade> = {
  title: "Components/Molecules/V2BreadcrumbCascade",
  component: V2BreadcrumbCascade,
};
export default meta;
type Story = StoryObj<typeof V2BreadcrumbCascade>;

export const Sections: Story = {
  args: {
    menu: {
      section: {
        id: "breadcrumb-sections",
        items: [
          { ...leaf("overview", "Tổng quan"), icon: Home },
          {
            ...leaf("garage", "Garage"),
            icon: Wrench,
            children: [
              leaf("cashflow", "Thu chi garage"),
              {
                ...leaf("reports", "Báo cáo"),
                children: [leaf("profit", "Lợi nhuận")],
              },
            ],
          },
        ],
      },
      activeId: "garage",
      currentId: "cashflow",
      onNavigate: () => {},
    },
    onClose: () => {},
  },
};
