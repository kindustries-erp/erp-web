import { createAiInvoiceApi } from "@/v2/core/ai-hub";

/** API trợ lý AI của garage (module ai-hub-garage, API v2). */
export const garageInvoiceAssistantApi = createAiInvoiceApi(
  "/api/v2/ai-hub-garage",
);
