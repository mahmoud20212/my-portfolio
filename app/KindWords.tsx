import { getPublishedReviews } from "@/lib/data";
import KindWordsClient from "./KindWordsClient";

export default async function KindWords() {
  const items = await getPublishedReviews();
  return <KindWordsClient items={items} />;
}
