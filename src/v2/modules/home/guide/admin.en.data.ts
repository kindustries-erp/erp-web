import type { HomeGuideMap } from "./homeGuide.type";

/** Phân hệ Quản trị và Cá nhân. */
export const adminGuideEn = {
  "employees-management": {
    purpose: "Employee records, the basis for creating login accounts.",
    steps: [
      "Click “Add employee” and fill in the form.",
      "For many people, import from Excel: download the template, fill it in, review the check result, then write the data.",
      "When someone leaves, use “Mark as left”.",
      "Create the login account on the user management page.",
    ],
    notes: [
      "Marking someone as left locks their login account.",
      "Deleting only hides the record from the list.",
    ],
  },
  "attendance-management": {
    purpose: "Monthly timesheet per branch, the input for payroll later on.",
    steps: [
      "Choose the month, then click “Open timesheet” on the branch you need.",
      "Click “Import Excel”: download the template with employees filled in, enter the days, review the check result, then import.",
      "To fix a single day, click its cell, choose a code and enter overtime hours.",
      "When the month is complete, click “Lock timesheet”.",
    ],
    notes: [
      "Each person can be recorded at only one branch per day.",
      "A locked timesheet cannot be edited until you reopen it with a reason.",
    ],
  },
  "payroll-finance": {
    purpose:
      "Monthly payroll per branch, calculated from timesheets and pay profiles.",
    steps: [
      "Statutory rates tab: accounting checks insurance and tax rates, then clicks “Approve”.",
      "Pay profiles tab: click a person to enter their salary, or “Import Excel” for the whole branch.",
      "Payroll tab: click a person to see the payslip and enter commission, bonus or advances.",
      "When nothing is left in the notice at the top, click “Lock payroll”.",
    ],
    notes: [
      "Lock the timesheet before locking payroll.",
      "Someone working at several branches is on one payroll only; the cost is split by the profile's percentages.",
      "Once locked, profile changes no longer affect that month.",
    ],
  },
  "social-insurance-finance": {
    purpose:
      "Monthly social insurance contributions per branch, taken from payroll and compared with the agency's C12 notice.",
    steps: [
      "Choose the month, then open a branch on the Overview tab.",
      "Changes tab: see who joined, left or changed base, to report to the agency.",
      "Contributions and C12 tab: download the template, fill in the C12 figures, then click “Import C12”.",
      "Click a row that differs to see details and note what was done.",
    ],
    notes: [
      "Lock payroll before comparing; figures can still change while it is open.",
      "Importing C12 again replaces the month and keeps notes.",
    ],
  },
  "my-payslips": {
    purpose: "Your own payslip for each month.",
    steps: [
      "Choose a month and review each item.",
      "Click “It is correct”, or “Something is wrong” and describe the problem.",
    ],
    notes: ["Only you and the payroll staff can see it."],
  },
  "file-attachments": {
    purpose: "Find any file attached to a document in the ERP.",
    steps: [
      "Filter by file type, module or upload date.",
      "Open a file to view or download it.",
      "Use “View related document” to open the document that holds the file.",
    ],
    notes: [
      "Deleted files are kept for the time set in the retention settings, then removed for good.",
    ],
  },
  approvals: {
    purpose:
      "One place for every document waiting for your approval: Garage purchase requests and orders, journal entries and Garage cash vouchers.",
    steps: [
      "Check the numbers on the tabs to see how many documents of each type are waiting.",
      "Click a row to open the document on its own page.",
      "Review the content and attachments, then click Approve or Reject there.",
      "Come back to the inbox: the row you handled is gone.",
    ],
    notes: [
      "You only see document types you are allowed to approve, and never documents you submitted yourself.",
      "Garage purchase orders only show up here when the company turns on approval for them.",
    ],
  },
  "admin-dashboard-v2": {
    purpose: "Key figures of the whole company on one page. Admins only.",
    steps: [
      "Choose month, quarter or year.",
      "Read the figures and compare them with the previous period.",
      "Click “Refresh” for the latest data.",
    ],
    notes: ["This page is read-only. Check wrong figures in their own module."],
  },
  loans: {
    purpose:
      "Track loans: repayment schedule, remaining balance and upcoming payments.",
    steps: [
      "Click “Add Loan” and enter the amount, interest rate and term.",
      "When a payment is due, record it; you can fill in the scheduled amount automatically.",
      "Check the forecast to see how much the next periods need.",
      "Use the simulation to try figures before you borrow.",
    ],
    notes: ["To repay everything early, use the full settlement action."],
  },
  "spreadsheet-personal": {
    purpose:
      "Each person's own spreadsheets, working like Excel inside the ERP.",
    steps: [
      "Open the “File” menu, then create a sheet or open a saved one.",
      "If you already have a file, import it from Excel or CSV.",
      "Save after editing; export to Excel to send it to others.",
    ],
    notes: [
      "If the same sheet is open in two places, you are told when a newer version exists. Read the message before you overwrite.",
    ],
  },
} satisfies HomeGuideMap;
