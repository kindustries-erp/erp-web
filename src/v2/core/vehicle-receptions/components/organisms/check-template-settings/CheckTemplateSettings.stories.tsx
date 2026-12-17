import type { Meta, StoryObj } from "@storybook/react";

import "../../../vehicle-receptions.locale";
import {
  CheckResultType,
  CheckTemplateKind,
} from "../../../domain/types/vehicleReception.types";
import { angle } from "../../../test/vehicleReception.fixtures";
import { CheckTemplateSettings } from "./CheckTemplateSettings";

const noop = () => undefined;

const meta: Meta<typeof CheckTemplateSettings> = {
  title: "Core/VehicleReceptions/CheckTemplateSettings",
  component: CheckTemplateSettings,
  tags: ["autodocs"],
  args: {
    tree: {
      sections: [
        {
          ...angle({
            id: "s1",
            code: "INTERIOR",
            name: "Kiểm tra nội thất",
            kind: CheckTemplateKind.SECTION,
            resultType: CheckResultType.OK_NG,
          }),
          items: [
            angle({
              id: "i1",
              code: "AC",
              name: "Máy lạnh",
              kind: CheckTemplateKind.ITEM,
            }),
          ],
        },
      ],
      photoAngles: [
        angle(),
        angle({ id: "a2", code: "DASHBOARD", name: "Taplo", isRequired: true }),
      ],
    },
    onAddSection: noop,
    onAddItem: noop,
    onAddAngle: noop,
    onEdit: noop,
    onDelete: noop,
    onMove: noop,
  },
};

export default meta;
type Story = StoryObj<typeof CheckTemplateSettings>;

export const Default: Story = {};
export const Busy: Story = { args: { busy: true } };
