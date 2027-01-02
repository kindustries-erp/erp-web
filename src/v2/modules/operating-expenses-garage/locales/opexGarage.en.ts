import type { opexGarageVi } from "./opexGarage.vi";

export const opexGarageEn: typeof opexGarageVi = {
  page: {
    title: "Garage operating expenses",
    subtitle: "Expenses by period",
  },
  tabs: {
    all: "All",
    embedded: "Operating expenses",
    groupFilter: "Cost group",
  },
  actions: {
    create: "Add expense",
    view: "View details",
    edit: "Edit",
    duplicate: "Duplicate",
    delete: "Delete",
    export: "Export Excel",
    groupLookup: "Lookup",
    groupOperate: "Actions",
  },
  delete: {
    title: "Delete expense",
    message: "The expense will be soft-deleted from the list. Are you sure?",
  },
  payroll: {
    label: "Staff cost from payroll, {{year}}",
    monthColumn: "Month",
    amount: "Salary and insurance, without commission",
    total: "Total",
    empty: "no month locked yet",
    open: "Open payroll summary",
  },
  depreciation: {
    label: "Depreciation from the asset register, {{year}}",
    monthColumn: "Month",
    amount: "Amount",
    total: "Total",
    empty: "no month posted yet",
    open: "Open asset register",
  },
  drawer: {
    depreciationNotice:
      "From 01/2027 depreciation comes from the asset register. A manual line in this period is left out of profit and loss, so pick another type or delete the line.",
    viewTitle: "Expense details",
    createTitle: "Add expense",
    editTitle: "Edit expense",
    duplicateTitle: "Duplicate expense",
    save: "Save",
    cancel: "Cancel",
    sectionGeneral: "General",
    sectionAmount: "Amount",
    sectionRecurrence: "Monthly repeat",
    costGroup: "Cost group",
    v1Notice:
      "Copied from V1 earlier and no longer synced. Edits in V1 or here do not affect each other.",
    readOnlyNotice:
      "Recorded from a payment voucher; it can only be edited in Garage cashflow.",
    required: "Please fill in period, category, description and amount",
  },
  export: {
    title: "Export expense list to Excel",
    subtitle:
      "Create a file by period or by the table filters, and download files created earlier.",
    columnsTitle: "Columns in the file (fixed)",
    groupColumns: "Expense list",
    categoryCode: "Category code",
    fromVoucher: "From voucher",
    costGroupFilter: "Cost group",
    keyword: "Keyword",
    noKeyword: "None",
    columnFilters: "Column filters",
    columnFilterCount: "{{count}} columns",
    none: "None",
  },
  readOnlyReason: "Recorded from a payment voucher; edit it in Garage cashflow",
  toast: {
    listError: "Could not load expenses",
    created: "Expense added",
    updated: "Expense updated",
    deleted: "Expense deleted",
    recurring: "Applied: {{updated}} updated, {{created}} periods created",
    saveError: "Could not save the expense",
  },
};
