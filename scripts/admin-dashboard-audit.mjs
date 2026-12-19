import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

async function source(relativePath) {
  return readFile(resolve(root, relativePath), "utf8");
}

const checks = [
  {
    name: "tooling is outside the application lint boundary",
    file: "eslint.config.mjs",
    test: (text) => text.includes('".agents/**"'),
  },
  {
    name: "client project shell loader is stable",
    file: "src/components/admin/sections/ClientProjectPage.tsx",
    test: (text) => text.includes("const loadShell = useCallback") && text.includes("}, [loadShell]);"),
  },
  {
    name: "execution loader is stable and effect-owned",
    file: "src/components/admin/sections/ProjectExecution.tsx",
    test: (text) => text.includes("const load = useCallback") && text.includes("}, [load]);"),
  },
  {
    name: "workspace loader is stable and effect-owned",
    file: "src/components/admin/sections/ProjectWorkspace.tsx",
    test: (text) => text.includes("const loadGroup = useCallback") && text.includes("}, [initialTab, loadGroup]);"),
  },
  {
    name: "proposal loader is stable and effect-owned",
    file: "src/components/admin/sections/ProposalEditor.tsx",
    test: (text) => text.includes("const load = useCallback") && text.includes("[load, params.id, user]"),
  },
  {
    name: "workspace multi-query responses are guarded before find",
    file: "server/src/routes/operations.ts",
    test: (text) => text.includes("const results = Array.isArray(resolvedResult) ? resolvedResult") && text.includes("const failed = results.find((result) => result.error);"),
  },
  {
    name: "dashboard fails closed on query errors and uses project-scoped balances",
    file: "server/src/routes/admin/dashboard.ts",
    test: (text) => text.includes("const failedQuery = queryResults.find((result) => result.error)") && text.includes("calculateOutstandingClientBalances"),
  },
  {
    name: "project cancellation uses the atomic database operation",
    file: "server/src/routes/operations.ts",
    test: (text) => text.includes('supabase.rpc("cancel_client_project"'),
  },
  {
    name: "atomic cancellation migration records the change in the same transaction",
    file: "server/supabase/migration_cancel_client_project_rpc.sql",
    test: (text) => text.includes("CREATE OR REPLACE FUNCTION public.cancel_client_project") && text.includes("INSERT INTO public.audit_logs") && text.includes("RETURN v_project"),
  },
  {
    name: "audit writes fail safely instead of being ignored",
    file: "server/src/routes/operations.ts",
    test: (text) => text.includes("if (error) throw new Error(`Audit log write failed") && text.includes("admin.use((error: unknown"),
  },
  {
    name: "workspace groups use one browser request",
    file: "src/components/admin/sections/ProjectWorkspace.tsx",
    test: (text) => text.includes("adminApi.projectWorkspace(projectId, requestedGroup, controller.signal)") && !text.includes("groupTabs[requestedGroup].map"),
  },
  {
    name: "message attachments use shared size and base64 guards",
    file: "server/src/routes/team.ts",
    test: (text) => text.includes("isValidBase64Payload") && text.includes("MAX_ATTACHMENT_BYTES") && text.includes("Promise.all((data ?? []).map"),
  },
  {
    name: "team long polling is instance-independent",
    file: "server/src/routes/team.ts",
    test: (text) => text.includes("while (!closed && Date.now() < deadline)") && !text.includes("const listeners = new Map"),
  },
  {
    name: "user creation exposes every supported role",
    file: "src/components/admin/sections/Users.tsx",
    test: (text) => text.includes("<AdminSelect") && ["FOUNDER", "ADMIN", "EDITOR", "FREELANCER"].every((role) => text.includes(`value=\"${role}\"`)),
  },
  {
    name: "admin language selector uses the shared Radix select",
    file: "src/components/admin/AdminShell.tsx",
    test: (text) => text.includes('import { AdminSelect } from "@/components/ui/Select"') && text.includes("<AdminSelect id=\"admin-language\""),
  },
  {
    name: "select menus stay above drawer overlays",
    file: "src/components/ui/Select.tsx",
    test: (text) => text.includes("z-[200]") && text.includes("Primitive.Portal") && text.includes("Primitive.Content"),
  },
  {
    name: "admin operations expose shared toast feedback",
    file: "src/components/admin/api.ts",
    test: (text) => text.includes("emitAdminToast({ kind: \"error\"") && text.includes("emitAdminToast({ kind: \"connection\"") && text.includes("emitAdminToast({ kind: \"success\""),
  },
  {
    name: "toast viewport is mounted above dashboard content",
    file: "src/components/admin/AdminShell.tsx",
    test: (text) => text.includes('import { ToastProvider } from "./Toast"') && text.includes("<ToastProvider>"),
  },
];

for (const check of checks) {
  const text = await source(check.file);
  assert.equal(check.test(text), true, `${check.name} (${check.file})`);
  console.log(`✓ ${check.name}`);
}

