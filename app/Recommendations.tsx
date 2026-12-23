import { getPublishedRecommendations } from "@/lib/data";
import RecommendationsClient from "./RecommendationsClient";

export default async function Recommendations() {
  const items = await getPublishedRecommendations();
  return <RecommendationsClient items={items} />;
}
