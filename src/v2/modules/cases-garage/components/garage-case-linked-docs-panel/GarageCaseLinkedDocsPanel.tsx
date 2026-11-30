import {
  resolveGarageDocumentFromNode,
  type GarageCaseDocumentRef,
} from "@/v2/core/cases-garage";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DocumentTraceability } from "@/v2/shared/components/organisms/v2-document-traceability";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  useCaseLinkedInvoicesQuery,
  useCaseSettlementsQuery,
  useCaseTraceabilityQuery,
} from "../../api/queries/useCaseDetailQueries";

export interface GarageCaseLinkedDocsPanelProps {
  caseId: string;
  onOpenDocument: (document: GarageCaseDocumentRef) => void;
}

/** Sơ đồ chứng từ liên kết, chỉ xem; bấm nút thì xem tóm tắt, không mở màn hình khác. */
export function GarageCaseLinkedDocsPanel({
  caseId,
  onOpenDocument,
}: GarageCaseLinkedDocsPanelProps) {
  const { t } = useV2Translation();
  const graph = useCaseTraceabilityQuery(caseId);
  const settlements = useCaseSettlementsQuery(caseId);
  const invoices = useCaseLinkedInvoicesQuery(caseId);

  if (graph.error && !graph.data) {
    return (
      <V2Text variant="caption" color="muted" role="alert">
        {t("v2.garageCasesPage.drawer.graphFailed")}
      </V2Text>
    );
  }

  return (
    <V2DocumentTraceability
      rootId={caseId}
      graphData={graph.data ?? null}
      onOpenDocument={(node) => {
        const document = resolveGarageDocumentFromNode(
          node,
          settlements.data?.items ?? [],
          invoices.data?.items ?? [],
        );
        if (document) onOpenDocument(document);
      }}
    />
  );
}
