import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { V2TableDateCell } from "./V2TableDateCell";

const DATE = "2026-12-07T15:04:00+07:00";
const TZ = "Asia/Ho_Chi_Minh";

describe("V2TableDateCell", () => {
  it("mặc định: ngày một dòng, giờ dòng dưới", () => {
    const { container } = render(<V2TableDateCell date={DATE} timeZone={TZ} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain("flex-col");
    expect(root.textContent).toBe("07/12/202615:04");
  });

  it("inline: ngày và giờ cùng một dòng, không xuống dòng", () => {
    const { container } = render(
      <V2TableDateCell date={DATE} timeZone={TZ} inline />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).not.toContain("flex-col");
    expect(root.className).toContain("whitespace-nowrap");
    expect(root.textContent).toBe("07/12/2026 15:04");
  });

  it("không có ngày thì hiện gạch", () => {
    const { container } = render(<V2TableDateCell date={null} inline />);
    expect(container.textContent).toBe("—");
  });
});
