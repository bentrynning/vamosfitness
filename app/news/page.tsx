import { getPublishedPosts } from "@/lib/posts";
import Updates from "../components/updates";
import Download from "../components/download";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Latest updates",
  description: "New training programs, app releases and the latest from Vamos Football Fitness.",
};

export default async function NewsPage() {
  const posts = await getPublishedPosts();
  return (
    <>
      <section className="wrap page-heading"><p className="eyebrow">THE VAMOS NOTICEBOARD</p><h1>NEW WORK.<br /><em className="accent">NEW POSSIBILITIES.</em></h1><p>Fresh programs, app updates and more reasons to get your next session in.</p></section>
      <section className="wrap section training-section"><Updates posts={posts} /></section>
      <Download />
    </>
  );
}
