/** Cột hiển thị theo chế độ xem hệ thống của bảng khách garage. */
export const GARAGE_CUSTOMER_VIEW_VISIBILITY = {
  overview: {
    code: true,
    name: true,
    customerType: true,
    phone: true,
    email: false,
    address: true,
    birthDate: false,
    identityNumber: false,
    taxCode: false,
    createdAt: true,
  },
  all: {
    code: true,
    name: true,
    customerType: true,
    phone: true,
    email: true,
    address: true,
    birthDate: true,
    identityNumber: true,
    taxCode: true,
    createdAt: true,
  },
} as const;
