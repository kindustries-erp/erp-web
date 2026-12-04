import type { Meta, StoryObj } from "@storybook/react";
import { V2MultiUsers } from "./V2MultiUsers";

const meta: Meta<typeof V2MultiUsers> = {
  title: "Components/Molecules/V2MultiUsers",
  component: V2MultiUsers,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof V2MultiUsers>;

export const OneUser: Story = {
  args: {
    users: [{ id: "1", name: "Nhân viên test 1", email: "admin@liouni.com" }],
  },
};

export const TwoUsers: Story = {
  args: {
    users: [
      { id: "1", email: "admin@liouni.com" },
      { id: "2", email: "ngoc.n@greenwayauto.vn" },
    ],
  },
};

export const ThreeOrMoreUsers: Story = {
  args: {
    users: [
      { id: "1", name: "Minh Nguyễn", email: "minh@liouni.com" },
      { id: "2", email: "khoa.ha@greenwayauto.vn" },
      { id: "3", email: "huy.nn@greenwayauto.vn" },
      { id: "4", email: "son.tx@greenwayauto.vn" },
    ],
  },
};
