export type WorkspaceRole = "ADMIN" | "EDITOR" | "FREELANCER";

export function normalizeWorkspaceRole(role: string): WorkspaceRole | null {
  if (role === "FOUNDER" || role === "ADMIN") return "ADMIN";
  if (role === "EDITOR" || role === "FREELANCER") return role;
  return null;
}

export function canAccessAdminPath(role: WorkspaceRole, path: string): boolean {
  if (role === "ADMIN") return true;
  if (role !== "EDITOR") return false;
  return /^\/(?:campaigns(?:\/[\w-]+(?:\/content)?)?|campaign-content(?:\/[\w-]+)?)$/.test(path);
}
