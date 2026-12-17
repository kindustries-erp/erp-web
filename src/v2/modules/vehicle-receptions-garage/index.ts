import "./receptionsGarage.locale";

export {
  RECEPTIONS_TAB_KEY,
  useVehicleReceptionsTab,
} from "./pages/receptions-tab/useVehicleReceptionsTab";
export { CheckSettingsPanel } from "./pages/check-settings/CheckSettingsPanel";
export { VehicleCheckSettingsPage } from "./pages/check-settings/VehicleCheckSettingsPage";
export { ReceptionDrawer } from "./drawers/reception-drawer/ReceptionDrawer";
export { CaseReceptionLink } from "./components/case-reception-link";
export { useReceptionOpenParam } from "./hooks/useReceptionOpenParam";
export {
  useCreateCaseFromReceptionMutation,
  useReceptionCaseDraftQuery,
} from "./api/mutations/useReceptionCaseLink";
export type { ReceptionCaseDraft } from "./api/vehicleReceptionsGarageApi";
