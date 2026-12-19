import { Router, Request, Response } from "express";
import { supabase } from "../../lib/supabase.js";
import { calculateOutstandingClientBalances } from "../../lib/dashboardMetrics.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  const [projects, articles, contacts, recentContacts, contactDates, recentProjects, transactions, clientProjects, duePayouts, followUps, blockedProjects] = await Promise.all([
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase.from("articles").select("id", { count: "exact", head: true }),
    supabase.from("contact_requests").select("id", { count: "exact", head: true }),
    supabase.from("contact_requests").select("*").order("created_at", { ascending: false }).limit(5),
    supabase.from("contact_requests").select("created_at"),
    supabase.from("projects").select("*, translations:project_translations!project_translations_project_id_fkey(title, locale)").order("updated_at", { ascending: false }),
    supabase.from("financial_transactions").select("project_id, direction, status, amount, occurred_on").eq("currency","DZD"),
    supabase.from("client_projects").select("id, agreed_price, status,currency"),
    supabase.from("payout_schedules").select("amount_dzd, percent_of_payout, status, assignment:project_freelancers(pool_share_percent, project:client_projects(agreed_price,currency))").in("status", ["PLANNED", "DUE"]),
    supabase.from("contact_requests").select("id", { count: "exact", head: true }).not("lead_stage", "in", "(CLOSED,LOST)").lte("next_follow_up_at", new Date().toISOString()),
    supabase.from("client_projects").select("id", { count: "exact", head: true }).eq("status", "BLOCKED"),
  ]);

  const queryResults = [projects, articles, contacts, recentContacts, contactDates, recentProjects, transactions, clientProjects, duePayouts, followUps, blockedProjects];
  const failedQuery = queryResults.find((result) => result.error);
  if (failedQuery?.error) {
    return res.status(503).json({ error: "Dashboard data is temporarily unavailable" });
  }

  const newContacts = await supabase
    .from("contact_requests")
    .select("id", { count: "exact", head: true })
    .eq("status", "NEW").eq("from_contact_form",true);
  if (newContacts.error) return res.status(503).json({ error: "Dashboard data is temporarily unavailable" });

  const settledTransactions = transactions.data || [];
  const collectedIncome = settledTransactions.filter((t: any) => t.direction === "INCOME" && t.status === "SETTLED").reduce((sum: number, t: any) => sum + Number(t.amount || 0), 0);
  const settledExpenses = settledTransactions.filter((t: any) => t.direction === "EXPENSE" && t.status === "SETTLED").reduce((sum: number, t: any) => sum + Number(t.amount || 0), 0);
  const upcomingPayouts = (duePayouts.data || []).reduce((sum: number, payout: any) => {
    if(payout.amount_dzd!=null)return sum+Number(payout.amount_dzd);
    if(payout.assignment?.project?.currency!=="DZD")return sum;
    const price = Number(payout.assignment?.project?.agreed_price || 0);
    const poolShare = Number(payout.assignment?.pool_share_percent || 0);
    return sum + price * 0.4 * (poolShare / 100) * (Number(payout.percent_of_payout || 0) / 100);
  }, 0);

  const monthFormatter = new Intl.DateTimeFormat("en-GB", { month: "short" });
  const monthKey = (date: Date) => `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (5 - index), 1));
    return { key: monthKey(date), label: monthFormatter.format(date) };
  });
  const contactCounts = new Map(months.map((month) => [month.key, 0]));
  (contactDates.data || []).forEach((contact: any) => {
    const key = monthKey(new Date(contact.created_at));
    if (contactCounts.has(key)) contactCounts.set(key, (contactCounts.get(key) || 0) + 1);
  });
  const incomeTotals = new Map(months.map((month) => [month.key, 0]));
  settledTransactions.filter((transaction: any) => transaction.direction === "INCOME" && transaction.status === "SETTLED").forEach((transaction: any) => {
    const key = monthKey(new Date(transaction.occurred_on));
    if (incomeTotals.has(key)) incomeTotals.set(key, (incomeTotals.get(key) || 0) + Number(transaction.amount || 0));
  });
  const statusCounts = new Map<string, number>();
  (clientProjects.data || []).forEach((project: any) => statusCounts.set(project.status, (statusCounts.get(project.status) || 0) + 1));

  res.json({
    data: {
      stats: {
        totalProjects: projects.count || 0,
        totalArticles: articles.count || 0,
        totalContacts: contacts.count || 0,
        newContacts: newContacts.count || 0,
        collectedIncome,
        settledExpenses,
        outstandingClientBalances: calculateOutstandingClientBalances(clientProjects.data || [], settledTransactions),
        upcomingPayouts,
        followUpsDue: followUps.count || 0,
        blockedProjects: blockedProjects.count || 0,
      },
      recentContacts: recentContacts.data || [],
      recentProjects: (recentProjects.data || []).map((p) => ({
        id: p.id,
        name: (p.translations || []).find((t: any) => t.locale === "en")?.title || p.slug,
        status: p.status,
        featured: p.featured,
        updated: p.updated_at,
      })),
      analytics: {
        contactsTrend: months.map((month) => ({ label: month.label, value: contactCounts.get(month.key) || 0 })),
        incomeTrend: months.map((month) => ({ label: month.label, value: incomeTotals.get(month.key) || 0 })),
        projectStatus: Array.from(statusCounts.entries()).map(([label, value]) => ({ label, value })),
      },
    },
  });
});

export default router;
