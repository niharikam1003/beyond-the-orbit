import CinematicIntro from "./cinematic/scene";
import { getPortfolioContent } from "../lib/portfolio/data";

export const dynamic = "force-dynamic";

export default async function Home() {
  return <CinematicIntro portfolioContent={await getPortfolioContent()} />;
}
