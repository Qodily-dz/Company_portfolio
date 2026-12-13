import type { AdminCopy } from "../types";
const copy: AdminCopy = { title: "Finance", description: "Track cash movement and keep the ledger audit-ready.", labels: { record: "Record transaction", export: "Export", income: "Income", expenses: "Expenses", net: "Net movement", pending: "Pending", history: "Transaction history", csv: "Download CSV", pdf: "Print / Save PDF" }, statuses: { PLANNED: "Planned", PENDING: "Pending", SETTLED: "Settled", VOIDED: "Voided" }, errors: { load: "Failed to load finances." } };
export default copy;
