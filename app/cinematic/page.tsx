import CinematicIntro from "./scene";
import { getPortfolioContent } from "../../lib/portfolio/data";

export const dynamic = "force-dynamic";

export default async function CinematicPreviewPage() {
  return <CinematicIntro portfolioContent={await getPortfolioContent()} />;
}
