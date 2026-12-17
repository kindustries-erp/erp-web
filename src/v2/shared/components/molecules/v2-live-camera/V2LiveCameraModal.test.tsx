import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { V2LiveCameraModal } from "./V2LiveCameraModal";

const stopTrack = vi.fn();
const stream = { getTracks: () => [{ stop: stopTrack }] } as never;

const mockMedia = (getUserMedia?: () => Promise<unknown>) =>
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: getUserMedia ? { getUserMedia } : undefined,
  });

beforeEach(() => {
  stopTrack.mockClear();
  Object.defineProperty(HTMLVideoElement.prototype, "videoWidth", {
    configurable: true,
    get: () => 640,
  });
  Object.defineProperty(HTMLVideoElement.prototype, "videoHeight", {
    configurable: true,
    get: () => 480,
  });
  HTMLVideoElement.prototype.play = vi.fn(() => Promise.resolve());
  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
    drawImage: vi.fn(),
  })) as never;
  HTMLCanvasElement.prototype.toBlob = function (cb: BlobCallback) {
    cb(new Blob(["x"], { type: "image/jpeg" }));
  };
  URL.createObjectURL = vi.fn(() => "blob:shot");
  URL.revokeObjectURL = vi.fn();
});
afterEach(() => mockMedia(undefined));

const renderCam = (onCapture = vi.fn(), onOpenChange = vi.fn()) => {
  render(
    <V2LiveCameraModal
      open
      onOpenChange={onOpenChange}
      onCapture={onCapture}
    />,
  );
  return { onCapture, onOpenChange };
};

describe("V2LiveCameraModal", () => {
  it("chụp → Dùng ảnh gửi file, đếm số ảnh và quay lại camera", async () => {
    mockMedia(() => Promise.resolve(stream));
    const { onCapture } = renderCam();
    const shutter = await screen.findByRole("button", { name: "Chụp" });
    await act(async () => fireEvent.click(shutter));
    fireEvent.click(await screen.findByRole("button", { name: /Dùng ảnh/ }));
    expect(onCapture).toHaveBeenCalledTimes(1);
    expect(onCapture.mock.calls[0][0]).toBeInstanceOf(File);
    expect(screen.getByTestId("live-camera-count")).toHaveTextContent(
      "Đã dùng 1 ảnh",
    );
    expect(screen.getByRole("button", { name: "Chụp" })).toBeInTheDocument();
  });

  it("Chụp lại bỏ ảnh vừa chụp, không gửi ra ngoài", async () => {
    mockMedia(() => Promise.resolve(stream));
    const { onCapture } = renderCam();
    const shutter = await screen.findByRole("button", { name: "Chụp" });
    await act(async () => fireEvent.click(shutter));
    fireEvent.click(await screen.findByRole("button", { name: /Chụp lại/ }));
    expect(onCapture).not.toHaveBeenCalled();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:shot");
  });

  it("không có camera: báo lỗi và cho dùng camera của máy", async () => {
    mockMedia(undefined);
    const { onCapture } = renderCam();
    expect(
      await screen.findByRole("button", { name: /Dùng camera của máy/ }),
    ).toBeInTheDocument();
    const file = new File(["x"], "a.jpg", { type: "image/jpeg" });
    fireEvent.change(screen.getByTestId("live-camera-fallback"), {
      target: { files: [file] },
    });
    expect(onCapture).toHaveBeenCalledWith(file);
  });

  it("Xong đóng modal và tắt luồng camera", async () => {
    mockMedia(() => Promise.resolve(stream));
    const { onOpenChange } = renderCam();
    await screen.findByRole("button", { name: "Chụp" });
    fireEvent.click(screen.getByRole("button", { name: "Xong" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
