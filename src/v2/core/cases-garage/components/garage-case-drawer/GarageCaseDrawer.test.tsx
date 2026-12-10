import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../garageCases.locale";
import { GarageCaseDrawer } from "./GarageCaseDrawer";
import {
  GarageCaseDetailView,
  GarageCaseDrawerSection,
  GarageCaseQuoteMode,
  type GarageCaseDrawerEdit,
  type GarageCaseDrawerProps,
} from "./GarageCaseDrawer.type";

const props = (
  overrides: Partial<GarageCaseDrawerProps> = {},
): GarageCaseDrawerProps => ({
  open: true,
  onClose: vi.fn(),
  caseRecord: { caseCode: "PDV-01", statusName: "Kết thúc" },
  section: GarageCaseDrawerSection.DETAIL,
  onSectionChange: vi.fn(),
  detailView: GarageCaseDetailView.QUOTE,
  onDetailViewChange: vi.fn(),
  badges: { documents: 3, customerCases: 12 },
  panels: {
    quote: <p>noi-dung-bao-gia</p>,
    financials: <p>noi-dung-tai-chinh</p>,
    customer: <p>noi-dung-khach</p>,
  },
  rightPanel: <p>cot-phai</p>,
  financialsRightPanel: <p>cot-phai-tai-chinh</p>,
  ...overrides,
});

describe("GarageCaseDrawer: Nhập liệu / Xem phiếu", () => {
  const withEntry = (overrides: Partial<GarageCaseDrawerProps> = {}) =>
    props({
      panels: { ...props().panels, entry: <p>noi-dung-nhap-lieu</p> },
      onQuoteModeChange: vi.fn(),
      ...overrides,
    });

  it("mặc định mở Nhập liệu, bấm Xem phiếu thì báo đổi chế độ", () => {
    const onQuoteModeChange = vi.fn();
    render(<GarageCaseDrawer {...withEntry({ onQuoteModeChange })} />);
    expect(screen.getByText("noi-dung-nhap-lieu")).toBeTruthy();
    expect(screen.queryByText("noi-dung-bao-gia")).toBeNull();
    fireEvent.click(screen.getByText("Xem phiếu"));
    expect(onQuoteModeChange).toHaveBeenCalledWith(
      GarageCaseQuoteMode.DOCUMENT,
    );
  });

  it("chế độ Xem phiếu hiện phiếu báo giá", () => {
    render(
      <GarageCaseDrawer
        {...withEntry({ quoteMode: GarageCaseQuoteMode.DOCUMENT })}
      />,
    );
    expect(screen.getByText("noi-dung-bao-gia")).toBeTruthy();
    expect(screen.queryByText("noi-dung-nhap-lieu")).toBeNull();
  });

  it("chỉ hiện nút ở chế độ Chi tiết báo giá", () => {
    render(
      <GarageCaseDrawer
        {...withEntry({ detailView: GarageCaseDetailView.FINANCIALS })}
      />,
    );
    expect(screen.queryByText("Nhập liệu")).toBeNull();
  });

  it("không có bảng nhập liệu thì không có nút, hiện phiếu như cũ", () => {
    render(<GarageCaseDrawer {...props({ onQuoteModeChange: vi.fn() })} />);
    expect(screen.queryByText("Xem phiếu")).toBeNull();
    expect(screen.getByText("noi-dung-bao-gia")).toBeTruthy();
  });
});

describe("GarageCaseDrawer", () => {
  it("hiện số chứng từ, trạng thái, nội dung báo giá và cột phải", () => {
    render(<GarageCaseDrawer {...props()} />);
    expect(screen.getByText(/: PDV-01$/)).toBeTruthy();
    expect(screen.getByText("Kết thúc")).toBeTruthy();
    expect(screen.getByText("noi-dung-bao-gia")).toBeTruthy();
    expect(screen.getByText("cot-phai")).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("chế độ Tài chính dùng cột phải riêng", () => {
    render(
      <GarageCaseDrawer
        {...props({ detailView: GarageCaseDetailView.FINANCIALS })}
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

  it("tab khách hàng không còn chế độ xem của tab Chi tiết", () => {
    render(
      <GarageCaseDrawer
        {...props({ section: GarageCaseDrawerSection.CUSTOMER })}
      />,
    );
    expect(screen.getByText("noi-dung-khach")).toBeTruthy();
    expect(screen.queryByText("noi-dung-bao-gia")).toBeNull();
    expect(screen.queryByText(/Chứng từ liên kết|Linked documents/)).toBeNull();
  });

  it("báo đổi tab và đổi chế độ xem", () => {
    const value = props();
    render(<GarageCaseDrawer {...value} />);
    fireEvent.click(screen.getByText(/^Tài chính$|^Financials$/));
    expect(value.onDetailViewChange).toHaveBeenCalledWith(
      GarageCaseDetailView.FINANCIALS,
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
});
