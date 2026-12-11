import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabase/server";
import { getPortfolioAdminStatus, getPortfolioContent } from "../../lib/portfolio/data";
import { PortfolioEditor } from "./ui";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login?reason=session-missing");
  const adminStatus = await getPortfolioAdminStatus(user.id);
  if (adminStatus !== "admin") redirect(`/admin/login?reason=${adminStatus}`);
  return <PortfolioEditor initialContent={await getPortfolioContent()} email={user.email ?? "Admin"} />;
}
