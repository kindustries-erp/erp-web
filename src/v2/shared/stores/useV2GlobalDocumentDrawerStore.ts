import { create } from "zustand";
import { canOpenMiniViewDoc } from "@/v2/shared/context/miniViewPermissions";
import type { MiniViewDocType } from "./useV2MiniViewStore";
import { useV2ToastStore } from "./useV2ToastStore";

export interface GlobalDocumentDrawerRequest {
  slotId: string;
  docType: MiniViewDocType;
  recordId: string;
  tabKey?: string;
  extraProps?: Record<string, unknown>;
}

export interface OpenGlobalDocumentInput {
  docType: MiniViewDocType;
  recordId: string;
  tabKey?: string;
  extraProps?: Record<string, unknown>;
}

interface GlobalDocumentDrawerStoreState {
  openDocuments: GlobalDocumentDrawerRequest[];
  openGlobalDocument: (input: OpenGlobalDocumentInput) => boolean;
  closeGlobalDocument: (slotId: string) => void;
  resetGlobalDocuments: () => void;
}

export const useV2GlobalDocumentDrawerStore =
  create<GlobalDocumentDrawerStoreState>((set) => ({
    openDocuments: [],

    openGlobalDocument: (input) => {
      if (!canOpenMiniViewDoc(input.docType, input.tabKey)) {
        useV2ToastStore.getState().showToast({
          variant: "destructive",
          title: "Không có quyền truy cập",
          description: "Bạn không có quyền xem chi tiết chứng từ này.",
        });
        return false;
      }

      const slotId = `${input.docType}:${input.recordId}`;
      set((state) => {
        const existingIdx = state.openDocuments.findIndex(
          (item) => item.slotId === slotId,
        );
        const nextItem: GlobalDocumentDrawerRequest = {
          slotId,
          docType: input.docType,
          recordId: input.recordId,
          tabKey: input.tabKey,
          extraProps: input.extraProps,
        };
        if (existingIdx >= 0) {
          const updated = [...state.openDocuments];
          updated.splice(existingIdx, 1);
          updated.push(nextItem);
          return { openDocuments: updated };
        }
        return { openDocuments: [...state.openDocuments, nextItem] };
      });
      return true;
    },

    closeGlobalDocument: (slotId) =>
      set((state) => ({
        openDocuments: state.openDocuments.filter(
          (item) => item.slotId !== slotId,
        ),
      })),

    resetGlobalDocuments: () => set({ openDocuments: [] }),
  }));
