import SectionHeader from "../components/SectionHeader";
import VideoCard from "../components/VideoCard";
import { videos } from "../data/content";

export default function Video() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <SectionHeader eyebrow="Belajar lewat video" title="Video Edukasi" desc="Video dari YouTube dan TikTok, masing-masing dengan satu poin penting untuk diingat." />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {videos.map((v) => <VideoCard key={v.id} video={v} />)}
      </div>
    </section>
  );
}
