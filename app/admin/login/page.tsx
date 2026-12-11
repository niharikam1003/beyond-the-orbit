import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../../lib/supabase/server";
import { getPortfolioAdminStatus } from "../../../lib/portfolio/data";
import { AdminLogin } from "./ui";

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const status = await getPortfolioAdminStatus(user.id);
    if (status === "admin") redirect("/admin");
    return <AdminLogin notice={adminNotice(status, user.id)} />;
  }
  const { reason } = await searchParams;
  return <AdminLogin notice={reason === "session-missing" ? "Your sign-in completed, but the server did not receive an active session. Check that the site URL and Supabase Auth redirect URL use the same hostname, then sign in again." : undefined} />;
}

function adminNotice(status: "not-registered" | "migration-missing" | "registry-unavailable", userId: string) {
  if (status === "migration-missing") return `Your Supabase login is valid, but the portfolio admin table is missing. Run the SQL migration in supabase/migrations/20261211000000_portfolio_content.sql, then register this user UUID: ${userId}`;
  if (status === "registry-unavailable") return "Your Supabase login is valid, but the admin registry could not be checked. Confirm the migration is applied and the authenticated role has SELECT access to portfolio_admins.";
  return `Your Supabase login is valid, but this user is not registered as a portfolio admin. Add this user UUID to public.portfolio_admins in Supabase: ${userId}`;
}
