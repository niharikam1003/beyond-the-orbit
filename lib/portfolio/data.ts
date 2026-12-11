import { unstable_noStore as noStore } from "next/cache";
import { createSupabaseServerClient } from "../supabase/server";
import { defaultPortfolioContent } from "./default-content";
import type { PortfolioContent } from "./types";

export async function getPortfolioContent(): Promise<PortfolioContent> {
  noStore();
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("portfolio_content").select("content").eq("id", 1).maybeSingle();
    if (error || !data?.content) return defaultPortfolioContent;
    const stored = data.content as Partial<PortfolioContent>;
    return {
      ...defaultPortfolioContent,
      ...stored,
      about: {
        ...defaultPortfolioContent.about,
        ...stored.about,
        contact: {
          email: { ...defaultPortfolioContent.about.contact.email, ...stored.about?.contact?.email },
          phone: { ...defaultPortfolioContent.about.contact.phone, ...stored.about?.contact?.phone },
          linkedin: { ...defaultPortfolioContent.about.contact.linkedin, ...stored.about?.contact?.linkedin },
          github: { ...defaultPortfolioContent.about.contact.github, ...stored.about?.contact?.github },
        },
      },
    };
  } catch {
    return defaultPortfolioContent;
  }
}

export type PortfolioAdminStatus = "admin" | "not-registered" | "migration-missing" | "registry-unavailable";

export async function getPortfolioAdminStatus(userId: string): Promise<PortfolioAdminStatus> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("portfolio_admins").select("user_id").eq("user_id", userId).maybeSingle();
    if (!error) return data ? "admin" : "not-registered";
    if (error.code === "PGRST205" || error.code === "42P01") return "migration-missing";
    return "registry-unavailable";
  } catch {
    return "registry-unavailable";
  }
}

export async function isPortfolioAdmin(userId: string) {
  return (await getPortfolioAdminStatus(userId)) === "admin";
}
