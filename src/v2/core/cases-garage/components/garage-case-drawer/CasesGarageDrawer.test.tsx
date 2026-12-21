import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../garageCases.locale";
import { CasesGarageDrawer as GarageCaseDrawer } from "./CasesGarageDrawer";
import {
  GarageCaseDrawerSection,
  type GarageCaseDrawerEdit,
  type GarageCaseDrawerProps,
} from "./CasesGarageDrawer.type";

const props = (
  overrides: Partial<GarageCaseDrawerProps> = {},
): GarageCaseDrawerProps => ({
  open: true,
  onClose: vi.fn(),
  caseRecord: { caseCode: "PDV-01", statusName: "Kết thúc" },
  section: GarageCaseDrawerSection.DETAIL,
  onSectionChange: vi.fn(),
  badges: { documents: 3, customerCases: 12 },
  panels: {
    entry: <p>noi-dung-nhap-lieu</p>,
    financials: <p>noi-dung-tai-chinh</p>,
    customer: <p>noi-dung-khach</p>,
  },
  rightPanel: <p>cot-phai</p>,
  financialsRightPanel: <p>cot-phai-tai-chinh</p>,
  ...overrides,
});

describe("GarageCaseDrawer", () => {
  it("hiện số chứng từ, trạng thái, nội dung chi tiết và cột phải", () => {
    render(<GarageCaseDrawer {...props()} />);
    expect(screen.getByText(/: PDV-01$/)).toBeTruthy();
    expect(screen.getByText("Kết thúc")).toBeTruthy();
    expect(screen.getByText("noi-dung-nhap-lieu")).toBeTruthy();
    expect(screen.getByText("cot-phai")).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("main tab Tài chính dùng cột phải riêng", () => {
    render(
      <GarageCaseDrawer
        {...props({ section: GarageCaseDrawerSection.FINANCIALS })}
      />,
    );
    expect(screen.getByText("noi-dung-tai-chinh")).toBeTruthy();
    expect(screen.getByText("cot-phai-tai-chinh")).toBeTruthy();
    expect(screen.queryByText("cot-phai")).toBeNull();
  });

  it("hiện nút Chứng từ liên kết ở footer và gọi onOpenLinkedDocs khi bấm", () => {
    const onOpenLinkedDocs = vi.fn();
    render(
      <GarageCaseDrawer {...props({ onOpenLinkedDocs, linkedDocsCount: 3 })} />,
    );
    const btn = screen.getByRole("button", { name: "Chứng từ liên kết (3)" });
    fireEvent.click(btn);
    expect(onOpenLinkedDocs).toHaveBeenCalledTimes(1);
  });

  it("tab khách hàng không còn nội dung tab Chi tiết", () => {
    render(
      <GarageCaseDrawer
        {...props({ section: GarageCaseDrawerSection.CUSTOMER })}
      />,
    );
    expect(screen.getByText("noi-dung-khach")).toBeTruthy();
    expect(screen.queryByText("noi-dung-nhap-lieu")).toBeNull();
    expect(screen.queryByText(/Chứng từ liên kết|Linked documents/)).toBeNull();
  });

  it("báo đổi các main tab Tài chính và Lịch sử", () => {
    const value = props();
    render(<GarageCaseDrawer {...value} />);
    fireEvent.click(screen.getByText(/Tài chính|Financials/));
    expect(value.onSectionChange).toHaveBeenCalledWith(
      GarageCaseDrawerSection.FINANCIALS,
    );
    fireEvent.click(screen.getByText(/Lịch sử|History/));
    expect(value.onSectionChange).toHaveBeenCalledWith(
      GarageCaseDrawerSection.HISTORY,
    );
  });

  it("đang tải hiện khung chờ ở cả hai cột", () => {
    render(
      <GarageCaseDrawer {...props({ loading: true, caseRecord: undefined })} />,
    );
    expect(screen.getByTestId("garage-case-drawer-main-skeleton")).toBeTruthy();
    expect(screen.getByTestId("garage-case-drawer-side-skeleton")).toBeTruthy();
    expect(screen.queryByText("noi-dung-bao-gia")).toBeNull();
  });

  const editState = (over: Partial<GarageCaseDrawerEdit> = {}) => ({
    editing: false,
    dirty: false,
    saving: false,
    onStart: vi.fn(),
    onCancel: vi.fn(),
    onSave: vi.fn(),
    ...over,
  });
  const button = (name: RegExp) => screen.getByRole("button", { name });
  const SAVE = /^(Lưu thay đổi|Save changes)$/;
  const CANCEL = /^(Hủy|Cancel)$/;
  const CONFIRM = /Đóng không lưu|Close without saving/;

  it("menu In báo giá có khi xem và khi sửa (in bản nháp), không có khi không truyền print", () => {
    const print = { onPrint: vi.fn() };
    const PRINT = /^(In báo giá|Print quote)$/;
    const { rerender } = render(<GarageCaseDrawer {...props({ print })} />);
    expect(screen.getByRole("button", { name: PRINT })).toBeTruthy();
    rerender(
      <GarageCaseDrawer
        {...props({ print, edit: editState({ editing: true }) })}
      />,
    );
    expect(screen.getByRole("button", { name: PRINT })).toBeTruthy();
    rerender(<GarageCaseDrawer {...props()} />);
    expect(screen.queryByRole("button", { name: PRINT })).toBeNull();
  });

  it("có quyền thì có nút sửa; không có thì không", () => {
    const edit = editState();
    const { rerender } = render(<GarageCaseDrawer {...props({ edit })} />);
    fireEvent.click(button(/chế độ chỉnh sửa|edit mode/i));
    expect(edit.onStart).toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: SAVE })).toBeNull();
    rerender(
      <GarageCaseDrawer
        {...props({ edit: editState({ onStart: undefined }) })}
      />,
    );
    expect(
      screen.queryByRole("button", { name: /chế độ chỉnh sửa|edit mode/i }),
    ).toBeNull();
  });

  it("đang sửa: Lưu khóa khi chưa đổi gì, đổi rồi thì lưu và hủy được", () => {
    const clean = editState({ editing: true });
    const { rerender } = render(
      <GarageCaseDrawer {...props({ edit: clean })} />,
    );
    expect(button(SAVE)).toBeDisabled();
    const dirty = editState({ editing: true, dirty: true });
    rerender(<GarageCaseDrawer {...props({ edit: dirty })} />);
    fireEvent.click(button(SAVE));
    fireEvent.click(button(CANCEL));
    expect(dirty.onSave).toHaveBeenCalled();
    expect(dirty.onCancel).toHaveBeenCalled();
    rerender(
      <GarageCaseDrawer
        {...props({ edit: editState({ editing: true, saving: true }) })}
      />,
    );
    expect(button(CANCEL)).toBeDisabled();
  });

  it("còn thay đổi thì đóng phải xác nhận; chưa đổi gì thì đóng ngay", () => {
    const closeButton = () => button(/^(Đóng|Close( drawer)?)$/);
    const clean = props({ edit: editState({ editing: true }) });
    const { rerender } = render(<GarageCaseDrawer {...clean} />);
    fireEvent.click(closeButton());
    expect(clean.onClose).toHaveBeenCalledTimes(1);
    const dirty = props({ edit: editState({ editing: true, dirty: true }) });
    rerender(<GarageCaseDrawer {...dirty} />);
    fireEvent.click(closeButton());
    expect(dirty.onClose).not.toHaveBeenCalled();
    fireEvent.click(button(CONFIRM));
    expect(dirty.onClose).toHaveBeenCalledTimes(1);
  });

  it("lỗi tải thay nội dung bằng thông báo", () => {
    render(
      <GarageCaseDrawer
        {...props({ error: "Lỗi mạng", caseRecord: undefined })}
      />,
    );
    expect(screen.getByText("Lỗi mạng")).toBeTruthy();
    expect(screen.queryByText("noi-dung-bao-gia")).toBeNull();
  });

  it("tab Chi tiết gắn anchor scroll bên trong nội dung tab và header chỉ hiện badge trạng thái", () => {
    render(
      <GarageCaseDrawer
        {...props({
          statusChange: {
            status: "QUOTED",
            origin: "KGARA_SYNC",
            onChange: vi.fn(),
          },
          entryProgress: {
            headerDone: false,
            quoteDone: true,
            linesCount: 0,
          },
        })}
      />,
    );
    expect(screen.getByTestId("garage-case-drawer-detail-body")).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: /Trạng thái phiếu/i }),
    ).toBeNull();
    // Chế độ xem: không báo trạng thái partial/error như validate khi sửa
    const markers = document.querySelectorAll("[data-status]");
    expect(
      Array.from(markers).every((m) =>
        ["complete", "empty"].includes(m.getAttribute("data-status") ?? ""),
      ),
    ).toBe(true);
  });

  it("tab Chi tiết bật fillHeight: nội dung tab giãn hết chiều cao; tab khác thì không", () => {
    const { rerender } = render(<GarageCaseDrawer {...props()} />);
    const body = screen.getByTestId("garage-case-drawer-detail-body");
    expect(body.className).toContain("lg:flex-1");
    expect(body.closest(".flex-1.min-h-0.flex.flex-col")).toBeTruthy();
    rerender(
      <GarageCaseDrawer
        {...props({ section: GarageCaseDrawerSection.FINANCIALS })}
      />,
    );
    const financials = screen.getByText("noi-dung-tai-chinh");
    expect(financials.closest(".shrink-0")).toBeTruthy();
  });
});
