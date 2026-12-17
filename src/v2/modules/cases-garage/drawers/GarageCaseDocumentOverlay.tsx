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

/** Mở thẳng drawer chứng từ gốc khi có SourceDocumentViewer + bản gốc; fallback hộp tóm tắt khi chỉ xem. */
export function GarageCaseDocumentOverlay({
  document,
  onClose,
  SourceDocumentViewer,
}: GarageCaseDocumentOverlayProps) {
  const [source, setSource] = useState<GarageSourceDocument | null>(null);
  const resolved = document ? resolveGarageSourceDocument(document) : null;
  const directSource = SourceDocumentViewer && resolved ? resolved : null;
  const activeSource = directSource ?? source;

  const handleCloseSource = () => {
    setSource(null);
    if (directSource) onClose();
  };

  const openSource =
    SourceDocumentViewer && resolved
      ? () => {
          setSource(resolved);
          onClose();
        }
      : undefined;

  return (
    <>
      {!directSource && (
        <GarageCaseDocumentSummary
          document={document}
          onClose={onClose}
          onOpenSource={openSource}
        />
      )}
      {SourceDocumentViewer && activeSource && (
        <SourceDocumentViewer
          key={`${activeSource.kind}:${activeSource.id}`}
          document={activeSource}
          onClose={handleCloseSource}
        />
      )}
    </>
  );
}
