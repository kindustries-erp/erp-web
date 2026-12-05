/** Cột hiển thị theo chế độ xem hệ thống của bảng khách garage. */
export const GARAGE_CUSTOMER_VIEW_VISIBILITY = {
  overview: {
    code: true,
    name: true,
    phone: true,
    email: false,
    address: true,
    birthDate: false,
    taxCode: false,
    createdAt: true,
  },
  all: {
    code: true,
    name: true,
    phone: true,
    email: true,
    address: true,
    birthDate: true,
    taxCode: true,
    createdAt: true,
  },
} as const;
