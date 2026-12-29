import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "../../home.locale";
import { INTENTS_FIXTURE } from "../home-intent-list/HomeIntentList.fixture.data";
import { HomeIntentPicker } from "./HomeIntentPicker";

describe("HomeIntentPicker", () => {
  it("chưa chọn thì hiện gợi ý; chọn một câu thì báo id ra ngoài", async () => {
    const onChange = vi.fn();
    render(
      <HomeIntentPicker
        intents={INTENTS_FIXTURE}
        value={null}
        onChange={onChange}
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "Tôi muốn…" });
    expect(trigger).toHaveTextContent("Chọn việc bạn muốn làm");
    fireEvent.click(trigger);
    fireEvent.click(await screen.findByText(INTENTS_FIXTURE[1].question));
    expect(onChange).toHaveBeenCalledWith(INTENTS_FIXTURE[1].id);
  });

  it("đang chọn thì hiện câu đó", () => {
    render(
      <HomeIntentPicker
        intents={INTENTS_FIXTURE}
        value={INTENTS_FIXTURE[0].id}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByRole("combobox")).toHaveTextContent(
      INTENTS_FIXTURE[0].question,
    );
  });
});
