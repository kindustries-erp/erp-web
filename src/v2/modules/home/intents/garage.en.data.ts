import type { HomeIntentContentMap } from "./homeIntent.type";

export const garageIntentsEn = {
  "garage-receive-car": {
    question: "Receive a vehicle and open a service ticket",
    keywords: ["vehicle reception", "service ticket", "repair order"],
    steps: [
      "Open “Garage Operations”.",
      "Create a new service ticket, pick the customer and vehicle, and record the vehicle condition on arrival.",
      "Add the labour and parts lines, then save. This ticket is the basis for issuing parts and collecting payment later.",
    ],
  },
  "garage-collect-payment": {
    question: "Collect from customers, pay for the workshop",
    keywords: ["receipt", "payment voucher", "garage debts"],
    steps: [
      "Open “Garage accounting”.",
      "Create a receipt or a payment and pick the related service ticket to settle its debt.",
      "Save the voucher. Customer and supplier debts update from it.",
    ],
  },
  "garage-check-stock": {
    question: "Check the workshop's parts stock",
    keywords: ["stock", "out of stock", "negative stock"],
    steps: [
      "Open “Garage Stock”.",
      "Search by part code or name; quickly filter items in stock, out of stock or negative.",
    ],
  },
  "garage-customer-care": {
    question: "Follow up with customers after the vehicle leaves",
    keywords: ["zalo", "thank-you message", "rating", "customer care"],
    steps: [
      "Open “Zalo customer care”.",
      "Review the messages sent and the ratings customers replied with; contact customers who gave a low rating.",
    ],
  },
} satisfies HomeIntentContentMap;
