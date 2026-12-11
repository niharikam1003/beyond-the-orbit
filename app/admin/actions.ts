"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "../../lib/supabase/server";
import { isPortfolioAdmin } from "../../lib/portfolio/data";
import type { PortfolioContent } from "../../lib/portfolio/types";

export async function savePortfolioContent(content: PortfolioContent) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !(await isPortfolioAdmin(user.id))) return { error: "You are not authorized to edit this portfolio." };
  const { error } = await supabase.from("portfolio_content").upsert({ id: 1, content, updated_at: new Date().toISOString() });
  if (error) return { error: "Could not save portfolio content. Check that the database migration and admin access are configured." };
  revalidatePath("/");
  revalidatePath("/cinematic");
  revalidatePath("/admin");
  return { error: null };
}
