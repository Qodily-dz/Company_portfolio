export type DashboardProject = { id: string; agreed_price: number | string | null; status: string; currency: string };
export type DashboardTransaction = { project_id: string | null; direction: string; status: string; amount: number | string | null };

export function calculateOutstandingClientBalances(projects: DashboardProject[], transactions: DashboardTransaction[]) {
  const activeProjects = projects.filter((project) => project.status !== "CANCELLED" && project.currency === "DZD");
  const activeProjectIds = new Set(activeProjects.map((project) => project.id));
  const agreedValue = activeProjects.reduce((sum, project) => sum + Number(project.agreed_price || 0), 0);
  const collected = transactions
    .filter((transaction) => transaction.direction === "INCOME" && transaction.status === "SETTLED" && transaction.project_id && activeProjectIds.has(transaction.project_id))
    .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);
  return Math.max(0, agreedValue - collected);
}
