import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";

import "../../../vehicle-receptions.locale";
import { toChecklistDraft } from "../../../domain/rules/receptionChecklist.rule";
import { checkSections } from "../../../test/vehicleReception.fixtures";
import { ReceptionChecklist } from "./ReceptionChecklist";

const sections = checkSections();

const Interactive = (props: { editable: boolean }) => {
  const [draft, setDraft] = React.useState(() => toChecklistDraft(sections));
  return (
    <ReceptionChecklist
      sections={sections}
      draft={draft}
      onChange={setDraft}
      editable={props.editable}
      showSectionNotes
      onAddItemPhoto={() => undefined}
    />
  );
};

const meta: Meta<typeof Interactive> = {
  title: "Core/VehicleReceptions/ReceptionChecklist",
  component: Interactive,
  tags: ["autodocs"],
  args: { editable: true },
};

export default meta;
type Story = StoryObj<typeof Interactive>;

export const Editable: Story = {};
export const ReadOnly: Story = { args: { editable: false } };
