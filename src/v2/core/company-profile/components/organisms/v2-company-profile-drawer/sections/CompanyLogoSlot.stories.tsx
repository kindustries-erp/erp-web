import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../../../../companyProfile.locale";
import { CompanyLogoSlot } from "./CompanyLogoSlot";

const SAMPLE_LOGO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="60"><rect width="160" height="60" rx="8" fill="green"/><text x="80" y="38" font-size="20" text-anchor="middle" fill="white">LOGO</text></svg>',
  );

interface SlotStoryProps {
  wide: boolean;
  hasLogo: boolean;
  uploading: boolean;
}

function SlotStory({ wide, hasLogo, uploading }: SlotStoryProps) {
  const [logoUrl, setLogoUrl] = React.useState(
    hasLogo ? SAMPLE_LOGO : undefined,
  );
  return (
    <CompanyLogoSlot
      title={wide ? "Logo chứng từ" : "Logo trên web"}
      hint="PNG, JPG, tối đa 5MB"
      accept="image/png,image/jpeg"
      logoUrl={logoUrl}
      wide={wide}
      uploading={uploading}
      onSelectFile={(file) => file && setLogoUrl(SAMPLE_LOGO)}
      onRemove={() => setLogoUrl(undefined)}
    />
  );
}

const meta: Meta<typeof SlotStory> = {
  title: "V2/Core/CompanyProfile/CompanyLogoSlot",
  component: SlotStory,
  args: { wide: false, hasLogo: true, uploading: false },
};
export default meta;

type Story = StoryObj<typeof SlotStory>;

export const WebLogo: Story = {};

export const DocumentLogo: Story = { args: { wide: true } };

export const Empty: Story = { args: { wide: true, hasLogo: false } };

export const Uploading: Story = { args: { uploading: true } };
