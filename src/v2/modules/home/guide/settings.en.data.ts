import type { HomeGuideMap } from "./homeGuide.type";

export const settingsGuideEn = {
  "settings-branch": {
    purpose: "Branch list, used on documents, bank accounts and cash funds.",
    steps: [
      "Click “Create new” and enter the branch code and name.",
      "Save, then check that the branch is active.",
      "Deactivate a branch when it closes.",
    ],
    notes: ["Create branches before bank accounts and cash funds."],
  },
  "settings-bank": {
    purpose: "The company's bank accounts, used when you import statements.",
    steps: [
      "Click “Create new” and enter the code, bank name and account number.",
      "Choose the branch and enter the opening balance.",
      "Save, then go to the Cashflow page to import statements.",
    ],
    notes: ["A wrong opening balance makes every later balance wrong."],
  },
  "settings-cash-fund": {
    purpose: "Sets up the company's cash funds.",
    steps: [
      "Click “Create new”, enter the fund name and choose the branch.",
      "Choose the cash account (starting with 111).",
      "Enter the opening balance and its date, then save.",
    ],
    notes: ["Daily cash receipts and payments belong on the Cashflow page."],
  },
  "sys-tags": {
    purpose: "Tags for marking and filtering data in your own way.",
    steps: [
      "Add a tag and give it a clear name.",
      "Attach the tag to data on the pages that support it.",
      "View the links of a tag to see where it is used.",
    ],
    notes: ["Check the links before you rename or delete a tag."],
  },
  "custom-fields": {
    purpose: "Adds the company's own fields to forms without programming.",
    steps: [
      "Create a custom field and choose the module it belongs to.",
      "Enter the field name, data type and whether it is required.",
      "Save, then open a form in that module to check it.",
    ],
    notes: [
      "System fields and fields that already hold data cannot be deleted.",
    ],
  },
  "users-management": {
    purpose: "Create and manage ERP login accounts.",
    steps: [
      "Click “Add account”, enter the email and link it to an employee.",
      "Assign roles so the person has the access they need.",
      "If a password is forgotten, use “Reset password”.",
      "Deactivate accounts that are no longer used.",
    ],
    notes: [
      "Passwords have 8 to 72 characters. Resetting a password signs the person out everywhere.",
    ],
  },
  permission: {
    purpose:
      "Create roles and set what each role can view, add, edit and delete.",
    steps: [
      "Click “Add Role” and name it after the job, for example Accountant.",
      "Open the permission matrix and tick the rights for each module.",
      "Check which users have the role.",
    ],
    notes: [
      "Changing a role affects everyone who has it.",
      "Give only the access the job needs.",
    ],
  },
  "vat-rate-settings": {
    purpose:
      "Sets the default VAT rate by date for service orders and invoices without VAT.",
    steps: [
      "Click “Add rate”, then pick the rate and its start date.",
      "Check the Status column to see which rate is in effect.",
    ],
    notes: ["Lines that already have a tax rate keep it."],
  },
  "vehicle-check-settings": {
    purpose:
      "Sets the checklist used when a vehicle enters the workshop. Admins only.",
    steps: [
      "Click “Add section” to create a group, for example exterior.",
      "Click “Add item” for each point to check.",
      "Click “Add angle” to set which photos are needed.",
      "Require photos for failed items if you need evidence.",
    ],
    notes: ["Try it with one vehicle before the whole workshop uses it."],
  },
  "email-inbox": {
    purpose: "Read emails and attachments received by the ERP. Admins only.",
    steps: [
      "Sync to get new emails.",
      "Open an email to read it and its attachments.",
    ],
    notes: [
      "If a new email is missing, sync again before you report a problem.",
    ],
  },
  "erp-activity-logs": {
    purpose: "See who did what in the system, and when.",
    steps: [
      "Filter by user, module or date range.",
      "Click “View Details” to see what changed.",
    ],
    notes: ["The log is read-only. Entries cannot be edited or deleted."],
  },
} satisfies HomeGuideMap;
