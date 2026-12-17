import type { Meta } from "@storybook/react";
import React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2CameraInput } from "./V2CameraInput";

const meta: Meta<typeof V2CameraInput> = {
  title: "Components/Atoms/V2CameraInput",
  component: V2CameraInput,
  tags: ["autodocs"],
};
export default meta;

export const WithTrigger = () => {
  const ref = React.useRef<HTMLInputElement>(null);
  const [names, setNames] = React.useState<string[]>([]);
  return (
    <div className="flex flex-col gap-2">
      <V2Button variant="outline" onClick={() => ref.current?.click()}>
        Chụp ảnh
      </V2Button>
      <V2CameraInput
        ref={ref}
        onFiles={(files) => setNames(files.map((f) => f.name))}
      />
      {names.join(", ")}
    </div>
  );
};
