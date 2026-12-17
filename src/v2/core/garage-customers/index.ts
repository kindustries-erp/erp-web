import "./garage-customers.locale";

export * from "./garage-customers.config.type";
export * from "./api/garageCustomerApi.type";
export * from "./api/garageCustomerKeys";
export * from "./api/garageCustomersApi";
export * from "./domain/garageCustomer";
export * from "./domain/garageCustomerRules";
export * from "./hooks/useCustomerPhoneSearch";
export * from "./hooks/useCustomerNameSearch";
export * from "./components/molecules/customer-phone-field";

// Trang hồ sơ khách garage: bảng, drawer, chứng từ của khách
import "./garageCustomersPage.locale";
export * from "./api/garageCustomerDocumentsApi";
export * from "./api/queries/useGarageCustomersQuery";
export * from "./api/queries/useGarageCustomerDocumentsQueries";
export * from "./api/mutations/useGarageCustomerMutations";
export {
  buildGarageCustomerColumns,
  GARAGE_CUSTOMER_VIEW_VISIBILITY,
  GARAGE_CUSTOMER_VIEW_VISIBILITY as garageCustomerViewVisibility,
} from "./components/organisms/garage-customer-table";
export * from "./components/organisms/garage-customer-form";
export * from "./components/organisms/garage-customer-vehicles";
export * from "./components/organisms/garage-customer-receptions";
export * from "./components/organisms/garage-customer-cases";
export * from "./components/organisms/garage-customer-debt";
export * from "./drawers/GarageCustomerDrawer.type";
export * from "./drawers/GarageCustomerDrawer.hook";
export * from "./drawers/GarageCustomerDrawer";
export * from "./hooks/useGarageCustomerListController";
