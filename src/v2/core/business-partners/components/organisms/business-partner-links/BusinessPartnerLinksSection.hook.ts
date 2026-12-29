import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  useBusinessPartnerLinkMutations,
  useBusinessPartnerLinkSearchQuery,
  useBusinessPartnerLinksQuery,
} from "../../../api/queries/useBusinessPartnerLinks";
import type {
  BusinessPartnerLink,
  PartnerLinkType,
} from "../../../domain/entities/businessPartner";

/** Trạng thái mục Liên kết: danh sách, form thêm và xác nhận gỡ */
export function useBusinessPartnerLinksSection(partnerId: string) {
  const { t } = useV2Translation();
  const links = useBusinessPartnerLinksQuery(partnerId);
  const [adding, setAdding] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [relatedId, setRelatedId] = React.useState<string | null>(null);
  const [linkType, setLinkType] = React.useState<PartnerLinkType>("RELATED");
  const [removeTarget, setRemoveTarget] =
    React.useState<BusinessPartnerLink | null>(null);
  const found = useBusinessPartnerLinkSearchQuery(search, adding);
  const { create, remove } = useBusinessPartnerLinkMutations(partnerId, t);

  const linkedIds = new Set(
    (links.data ?? []).map((link) => link.partner.id).concat(partnerId),
  );
  // Không gợi ý chính đối tác này và đối tác đã liên kết
  const options = (found.data ?? [])
    .filter((partner) => !linkedIds.has(partner.id))
    .map((partner) => ({
      value: partner.id,
      label: partner.name,
      description:
        [partner.code, partner.taxCode].filter(Boolean).join(" · ") ||
        undefined,
    }));

  const reset = () => {
    setAdding(false);
    setRelatedId(null);
    setSearch("");
    setLinkType("RELATED");
  };
  const submit = () => {
    if (!relatedId) return;
    create.mutate(
      { relatedPartnerId: relatedId, linkType },
      { onSuccess: reset },
    );
  };
  const confirmRemove = () => {
    if (!removeTarget) return;
    remove.mutate(removeTarget.id, {
      onSuccess: () => setRemoveTarget(null),
    });
  };

  return {
    t,
    items: links.data ?? [],
    loading: links.isLoading,
    adding,
    setAdding,
    options,
    searching: found.isFetching,
    setSearch,
    relatedId,
    setRelatedId,
    linkType,
    setLinkType,
    removeTarget,
    setRemoveTarget,
    saving: create.isPending,
    removing: remove.isPending,
    reset,
    submit,
    confirmRemove,
  };
}
