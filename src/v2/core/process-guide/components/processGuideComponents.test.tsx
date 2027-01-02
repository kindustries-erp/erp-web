import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  ProcessGuideBoard,
  ProcessGuideShot,
  ProcessGuideStepList,
  ProcessGuideViewer,
} from "..";
import { sampleBoard, sampleShot, sampleSteps } from "./processGuide.sample";

const [first, auto] = sampleSteps;

describe("ProcessGuideBoard", () => {
  it("hiện làn, giai đoạn, câu hỏi, nhánh và mở đúng bước khi bấm ô", () => {
    const onSelect = vi.fn();
    render(
      <ProcessGuideBoard
        {...sampleBoard}
        activeId="create"
        onSelect={onSelect}
      />,
    );
    for (const text of ["Nhân viên", "Kiểm", "Đúng chưa?", "Đúng"])
      expect(screen.getByText(text)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Bước 1: Tạo phiếu" }),
    ).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(
      screen.getByRole("button", { name: "Bước 3: Duyệt phiếu" }),
    );
    expect(onSelect).toHaveBeenCalledWith("approve");
  });
});

describe("ProcessGuideShot", () => {
  it("chỉ vẽ khung cho thao tác có chỗ bấm, số bắt đầu theo `first`", () => {
    render(<ProcessGuideShot shot={{ ...sampleShot, first: 3 }} />);
    const marks = screen.getAllByTestId("process-guide-mark");
    expect(marks).toHaveLength(1);
    expect(marks[0]).toHaveTextContent("3");
    // (600 - 400) / 400 và 120 / 400
    expect(marks[0]).toHaveStyle({ left: "50%", width: "30%" });
  });

  it("ảnh cả màn hình tính vị trí theo cỡ màn hình", () => {
    render(<ProcessGuideShot shot={sampleShot} full />);
    expect(screen.getByTestId("process-guide-mark")).toHaveStyle({
      left: "75%",
      width: "15%",
    });
  });
});

describe("ProcessGuideStepList", () => {
  it("xếp đủ các bước theo thứ tự, bấm thì mở đúng bước", () => {
    const onSelect = vi.fn();
    render(
      <ProcessGuideStepList
        steps={[first, { ...auto, outdated: true }]}
        onSelect={onSelect}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Đang cập nhật")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Bước 2: Ghi sổ" }));
    expect(onSelect).toHaveBeenCalledWith("save");
  });
});

describe("ProcessGuideViewer", () => {
  const Host = () => {
    const [stepId, setStepId] = React.useState<string | null>("create");
    return (
      <ProcessGuideViewer
        steps={sampleSteps}
        stepId={stepId}
        onChange={setStepId}
      />
    );
  };
  const heading = () => screen.getByRole("heading", { name: /^Bước/ });

  it("mũi tên đi từng thao tác, hết thì sang bước kế; lùi về thao tác cuối", () => {
    render(<Host />);
    const next = () => fireEvent.click(screen.getByText("Sau"));
    expect(screen.getByText("Thao tác 1/2")).toBeInTheDocument();
    next();
    expect(screen.getByText("Thao tác 2/2")).toBeInTheDocument();
    next();
    expect(heading()).toHaveTextContent("Bước 2: Ghi sổ");
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "ArrowLeft" });
    expect(heading()).toHaveTextContent("Bước 1: Tạo phiếu");
    expect(screen.getByText("Thao tác 2/2")).toBeInTheDocument();
  });

  it("bấm một thao tác thì chỉ đúng chỗ đó, bấm dải đầu khung thì nhảy bước", () => {
    render(<Host />);
    const action = (name: string) => screen.getByRole("button", { name });
    fireEvent.click(action("2 Nhập số tiền"));
    expect(action("2 Nhập số tiền")).toHaveAttribute("aria-current", "step");
    fireEvent.click(action("Bước 3: Duyệt phiếu"));
    expect(heading()).toHaveTextContent("Bước 3: Duyệt phiếu");
    expect(screen.getByText("Thao tác 1/2")).toBeInTheDocument();
  });

  it("bước đầu không lùi được, không chọn bước thì không mở", () => {
    const { rerender } = render(
      <ProcessGuideViewer
        steps={sampleSteps}
        stepId="create"
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: "Trước" })).toBeDisabled();
    rerender(
      <ProcessGuideViewer
        steps={sampleSteps}
        stepId={null}
        onChange={vi.fn()}
      />,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  const openFirst = (over: Partial<typeof first> = {}) =>
    render(
      <ProcessGuideViewer
        steps={[{ ...first, ...over }]}
        stepId="create"
        onChange={vi.fn()}
        exampleNote="Ví dụ: lập phiếu 01"
      />,
    );

  it("gom thao tác, kết quả, ví dụ, trường hợp hay gặp và nút mở trang", () => {
    const onOpen = vi.fn();
    openFirst({ open: { label: "Mở Phiếu", href: "/phieu", onOpen } });
    for (const text of ["Nhập số tiền", "→ Có phiếu mới", "100đ"])
      expect(screen.getByText(text)).toBeInTheDocument();
    expect(screen.getByText(/Nhập nhầm/)).toBeInTheDocument();
    expect(screen.getByText(/Ví dụ: lập phiếu 01/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Mở Phiếu" }));
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it("thiếu quyền thì khóa nút kèm lý do; màn hình đã đổi thì báo", () => {
    openFirst({
      outdated: true,
      open: {
        label: "Mở Phiếu",
        href: "/phieu",
        onOpen: vi.fn(),
        lockedReason: "Chưa có quyền",
      },
    });
    expect(screen.getByRole("button", { name: "Mở Phiếu" })).toBeDisabled();
    expect(screen.getByText("Chưa có quyền")).toBeInTheDocument();
    expect(screen.getByText(/Đang cập nhật/)).toBeInTheDocument();
    expect(screen.getByText("Nhập số tiền")).toBeInTheDocument();
  });
});
