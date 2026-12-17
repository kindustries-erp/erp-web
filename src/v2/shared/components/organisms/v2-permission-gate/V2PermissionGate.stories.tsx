import type { Meta, StoryObj } from "@storybook/react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { V2PermissionGate } from "./V2PermissionGate";

const meta: Meta<typeof V2PermissionGate> = {
  title: "Components/Organisms/V2PermissionGate",
  component: V2PermissionGate,
  parameters: { layout: "centered" },
};

export default meta;
type Story = StoryObj<typeof V2PermissionGate>;

export const DeniedByDefault: Story = {
  args: {
    permission: {
      collection: V2ErpResource.ADMIN_USERS,
      action: V2ErpAction.MANAGE,
    },
    onGoHome: () => {},
    children: <V2Text>Protected Content</V2Text>,
  },
};

export const NoRequirementAllowed: Story = {
  args: {
    children: <V2Text>Public Authenticated Content</V2Text>,
  },
};
