import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { businessPartnerLinksApi } from "../businessPartnerLinksApi";
import type { BusinessPartnerLinkPayloadDto } from "../dtos/businessPartner.dto";

type Translate = (key: string, fallback?: string) => string;

const linkKeys = {
  list: (partnerId: string) =>
    ["v2-business-partner-links", partnerId] as const,
  search: (search: string) =>
    ["v2-business-partner-links", "search", search] as const,
};

export function useBusinessPartnerLinksQuery(partnerId: string) {
  return useQuery({
    queryKey: linkKeys.list(partnerId),
    queryFn: () => businessPartnerLinksApi.list(partnerId),
  });
}

/** Tìm đối tác để liên kết; chỉ gọi khi ô chọn đang mở */
export function useBusinessPartnerLinkSearchQuery(
  search: string,
  enabled: boolean,
) {
  return useQuery({
    queryKey: linkKeys.search(search),
    queryFn: () => businessPartnerLinksApi.search(search),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    enabled,
  });
}

/** Tạo hoặc gỡ liên kết; xong thì tải lại danh sách liên kết của đối tác */
export function useBusinessPartnerLinkMutations(
  partnerId: string,
  t: Translate,
) {
  const queryClient = useQueryClient();
  const done = async (title: string) => {
    await queryClient.invalidateQueries({
      queryKey: linkKeys.list(partnerId),
    });
    useV2ToastStore.getState().showToast({ variant: "success", title });
  };
  const failed = (error: unknown, fallback: string) =>
    useV2ToastStore.getState().showToast({
      variant: "destructive",
      title: fallback,
      description: extractV2ApiError(error, fallback),
    });

  const create = useMutation({
    mutationFn: (payload: BusinessPartnerLinkPayloadDto) =>
      businessPartnerLinksApi.create(partnerId, payload),
    onSuccess: () =>
      done(t("v2.partners.links.createSuccess", "Đã liên kết đối tác")),
    onError: (error) =>
      failed(
        error,
        t("v2.partners.links.createError", "Không thể liên kết đối tác"),
      ),
  });
  const remove = useMutation({
    mutationFn: (linkId: string) =>
      businessPartnerLinksApi.remove(partnerId, linkId),
    onSuccess: () =>
      done(t("v2.partners.links.removeSuccess", "Đã gỡ liên kết")),
    onError: (error) =>
      failed(
        error,
        t("v2.partners.links.removeError", "Không thể gỡ liên kết"),
      ),
  });
  return { create, remove };
}
