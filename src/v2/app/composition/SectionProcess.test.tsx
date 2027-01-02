import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SectionProcess } from "./SectionProcess";

const auth = vi.hoisted(() => ({
  employee: null as { email: string } | null,
  impersonation: null,
}));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector: (s: typeof auth) => unknown) => selector(auth),
}));
vi.mock("@/v2/modules/home", () => ({
  CompanyFlowPage: () => <div>company-flow</div>,
  SectionProcessPage: (props: {
    group: string | null;
    intentId: string | null;
    isAdmin: boolean;
    flowId: string | null;
    stepId: string | null;
    onIntentChange: (id: string | null) => void;
    onPositionChange: (p: { flowId: string; stepId: string | null }) => void;
  }) => (
    <div>
      {`${props.group}|${props.intentId}|${props.isAdmin ? "admin" : "staff"}`}
      <button type="button" onClick={() => props.onIntentChange("accrual")}>
        pick
      </button>
      <p>{`vị trí ${props.flowId}/${props.stepId}`}</p>
      <button
        type="button"
        onClick={() =>
          props.onPositionChange({ flowId: "sales", stepId: "netoff" })
        }
      >
        move
      </button>
      <button type="button" onClick={() => props.onIntentChange(null)}>
        clear
      </button>
    </div>
  ),
}));

const handlers = () => ({
  onNavigate: vi.fn(),
  onGoHome: vi.fn(),
  onOpenProcess: vi.fn(),
  onOpenCompany: vi.fn(),
});

const go = (url: string) => {
  window.history.pushState(null, "", url);
  window.dispatchEvent(new PopStateEvent("popstate"));
};

describe("SectionProcess", () => {
  beforeEach(() => {
    auth.employee = { email: "staff@example.com" };
    window.history.replaceState(null, "", "/workflow?group=accounting");
  });

  it("đọc group, intent trên URL và vai người đăng nhập", () => {
    render(<SectionProcess {...handlers()} />);
    expect(screen.getByText(/accounting\|null\|staff/)).toBeInTheDocument();
  });

  it("URL đổi thì trang đổi theo", () => {
    render(<SectionProcess {...handlers()} />);
    act(() => go("/workflow?group=accounting&intent=accrual"));
    expect(screen.getByText(/accounting\|accrual\|staff/)).toBeInTheDocument();
  });

  it("admin được nhận diện; chưa tải xong hồ sơ thì để trống", () => {
    auth.employee = { email: "admin@liouni.com" };
    const { unmount } = render(<SectionProcess {...handlers()} />);
    expect(screen.getByText(/accounting\|null\|admin/)).toBeInTheDocument();
    unmount();
    auth.employee = null;
    const { container } = render(<SectionProcess {...handlers()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("không có group: hiện sơ đồ toàn công ty; có group thì sang quy trình phân hệ", () => {
    window.history.replaceState(null, "", "/workflow");
    render(<SectionProcess {...handlers()} />);
    expect(screen.getByText("company-flow")).toBeInTheDocument();
    act(() => go("/workflow?group=accounting"));
    expect(screen.getByText(/accounting\|null\|staff/)).toBeInTheDocument();
  });

  it("đổi câu trên sơ đồ thì URL đổi theo, không thêm bước lịch sử", () => {
    render(<SectionProcess {...handlers()} />);
    const before = window.history.length;
    act(() => screen.getByText("pick").click());
    expect(window.location.search).toBe("?group=accounting&intent=accrual");
    expect(screen.getByText(/accounting\|accrual\|staff/)).toBeInTheDocument();
    act(() => screen.getByText("clear").click());
    expect(window.location.search).toBe("?group=accounting");
    expect(window.history.length).toBe(before);
  });

  it("lưu đồ và bước ghi lên URL, thay cho câu đang chọn và ngược lại", () => {
    window.history.replaceState(
      null,
      "",
      "/workflow?group=accounting&intent=accrual",
    );
    render(<SectionProcess {...handlers()} />);
    act(() => screen.getByText("move").click());
    expect(window.location.search).toBe(
      "?group=accounting&flow=sales&step=netoff",
    );
    expect(screen.getByText("vị trí sales/netoff")).toBeInTheDocument();
    act(() => screen.getByText("pick").click());
    expect(window.location.search).toBe("?group=accounting&intent=accrual");
  });
});
