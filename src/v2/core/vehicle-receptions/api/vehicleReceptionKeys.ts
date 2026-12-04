/** Khóa react-query của họ phiếu tiếp nhận; module truyền tiền tố riêng. */
export const createVehicleReceptionKeys = (root: readonly string[]) => ({
  all: root,
  lists: () => [...root, "list"] as const,
  list: (params: unknown) => [...root, "list", params] as const,
  detail: (id: string) => [...root, "detail", id] as const,
  photo: (receptionId: string, photoId: string) =>
    [...root, "photo", receptionId, photoId] as const,
  templates: () => [...root, "templates"] as const,
});

export type VehicleReceptionKeys = ReturnType<
  typeof createVehicleReceptionKeys
>;
