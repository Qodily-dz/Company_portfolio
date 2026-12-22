import assert from "node:assert/strict";
import { calculateOutstandingClientBalances } from "../dist/lib/dashboardMetrics.js";
import { isValidBase64Payload, MAX_ATTACHMENT_BYTES } from "../dist/lib/attachmentLimits.js";
import { canAccessAdminPath, normalizeWorkspaceRole } from "../dist/lib/accessPolicy.js";

const projects = [
  { id: "active", agreed_price: 1000, status: "ACTIVE", currency: "DZD" },
  { id: "cancelled", agreed_price: 900, status: "CANCELLED", currency: "DZD" },
  { id: "eur", agreed_price: 5000, status: "ACTIVE", currency: "EUR" },
];
const transactions = [
  { project_id: "active", direction: "INCOME", status: "SETTLED", amount: 250 },
  { project_id: "cancelled", direction: "INCOME", status: "SETTLED", amount: 900 },
  { project_id: null, direction: "INCOME", status: "SETTLED", amount: 10000 },
];

assert.equal(calculateOutstandingClientBalances(projects, transactions), 750, "only settled income for active DZD projects counts toward the balance");
assert.equal(isValidBase64Payload("aGVsbG8="), true, "valid base64 is accepted");
assert.equal(isValidBase64Payload("not base64!"), false, "malformed base64 is rejected");
assert.equal(MAX_ATTACHMENT_BYTES, 10 * 1024 * 1024, "the attachment limit remains 10 MB");
assert.equal(normalizeWorkspaceRole("FOUNDER"), "ADMIN", "legacy founder accounts retain admin access");
assert.equal(normalizeWorkspaceRole("UNKNOWN"), null, "unknown roles are rejected");
for (const path of ["/campaigns", "/campaigns/abc-123", "/campaigns/abc-123/content", "/campaign-content", "/campaign-content/abc-123"]) {
  assert.equal(canAccessAdminPath("EDITOR", path), true, `editor may use ${path}`);
}
for (const path of ["/projects", "/users", "/finance", "/dashboard", "/client-projects", "/campaigns/abc-123/delete"]) {
  assert.equal(canAccessAdminPath("EDITOR", path), false, `editor is denied ${path}`);
  assert.equal(canAccessAdminPath("FREELANCER", path), false, `freelancer is denied ${path}`);
  assert.equal(canAccessAdminPath("ADMIN", path), true, `admin may use ${path}`);
}
console.log("✓ dashboard balance and attachment boundary regressions");
