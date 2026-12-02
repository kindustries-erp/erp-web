import type * as React from "react";
import { useState } from "react";
import {
  GarageCaseDocumentSummary,
  resolveGarageSourceDocument,
  type GarageCaseDocumentRef,
  type GarageSourceDocument,
  type GarageSourceDocumentViewerProps,
} from "@/v2/core/cases-garage";

export interface GarageCaseDocumentOverlayProps {
  /** Chứng từ đang xem tóm tắt; null là đóng. */
  document: GarageCaseDocumentRef | null;
  onClose: () => void;
  /** Drawer chứng từ gốc, ghép từ tầng app; không có thì chỉ xem tóm tắt. */
  SourceDocumentViewer?: React.ComponentType<GarageSourceDocumentViewerProps>;
}

/** Hộp tóm tắt chứng từ, và drawer chứng từ gốc khi người dùng bấm mở. */
export function GarageCaseDocumentOverlay({
  document,
  onClose,
  SourceDocumentViewer,
}: GarageCaseDocumentOverlayProps) {
  const [source, setSource] = useState<GarageSourceDocument | null>(null);
  const resolved = document ? resolveGarageSourceDocument(document) : null;
  const openSource =
    SourceDocumentViewer && resolved
      ? () => {
          setSource(resolved);
          onClose();
        }
      : undefined;

  return (
    <>
      <GarageCaseDocumentSummary
        document={document}
        onClose={onClose}
        onOpenSource={openSource}
      />
      {SourceDocumentViewer && source && (
        <SourceDocumentViewer
          key={`${source.kind}:${source.id}`}
          document={source}
          onClose={() => setSource(null)}
        />
      )}
    </>
  );
}
