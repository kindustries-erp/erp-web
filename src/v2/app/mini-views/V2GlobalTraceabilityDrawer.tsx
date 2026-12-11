import * as React from "react";

export const LazyTraceabilityCanvasGlobalDrawer = React.lazy(() =>
  Promise.all([
    import("@/v2/shared/components/organisms/v2-document-traceability"),
    import("@/v2/modules/cases-garage/components/garage-case-linked-docs-panel"),
    import("@/v2/modules/cases-garage/api/queries/useCaseDetailQueries"),
    import("@/v2/modules/cases-garage/hooks/useGarageCaseDocumentSelection"),
    import("@/v2/modules/cases-garage/drawers/GarageCaseDocumentOverlay"),
    import("@/v2/app/composition/GarageCaseSourceDocumentViewer"),
    import("@/v2/modules/bank-statements/components/organisms/cash-traceability-section"),
  ]).then(
    ([
      trace,
      linkedPanel,
      caseQueries,
      caseDocSel,
      caseOverlay,
      sourceViewer,
      cashTrace,
    ]) => ({
      default: function GlobalTraceabilityCanvasDrawer({
        recordId,
        extraProps,
        onClose,
      }: {
        recordId: string;
        extraProps?: Record<string, unknown>;
        onClose: () => void;
      }) {
        const sourceType =
          (extraProps?.sourceType as string | undefined) ?? "garage_case";
        const isCash =
          sourceType === "cash_transaction" ||
          sourceType === "bank_transaction";
        const detail = caseQueries.useCaseDetailQuery(isCash ? "" : recordId);
        const selection = caseDocSel.useGarageCaseDocumentSelection(recordId);

        if (isCash) {
          return (
            <trace.V2TraceabilityDrawer
              open
              onClose={onClose}
              miniView={{
                docType: "traceability_canvas",
                recordId,
                width: 520,
                height: 380,
                extraProps: { sourceType },
              }}
            >
              <cashTrace.CashTraceabilitySection
                transactionId={recordId}
                editMode={false}
                direction="OUT"
                existingInvoiceIds={[]}
                maxAvailableAmount={0}
              />
            </trace.V2TraceabilityDrawer>
          );
        }

        return (
          <>
            <caseOverlay.GarageCaseDocumentOverlay
              document={selection.document}
              onClose={selection.close}
              SourceDocumentViewer={sourceViewer.GarageCaseSourceDocumentViewer}
            />
            <trace.V2TraceabilityDrawer
              open
              onClose={onClose}
              docCode={detail.data?.caseCode}
              miniView={
                detail.data
                  ? {
                      docType: "traceability_canvas",
                      recordId: detail.data.id,
                      title: detail.data.caseCode,
                      subtitle: [
                        detail.data.licensePlate,
                        detail.data.customerName,
                      ]
                        .filter(Boolean)
                        .join(" · "),
                      width: 520,
                      height: 380,
                      extraProps: { sourceType: "garage_case" },
                    }
                  : undefined
              }
            >
              <linkedPanel.GarageCaseLinkedDocsPanel
                caseId={recordId}
                editing={false}
                onOpenDocument={selection.open}
              />
            </trace.V2TraceabilityDrawer>
          </>
        );
      },
    }),
  ),
);
