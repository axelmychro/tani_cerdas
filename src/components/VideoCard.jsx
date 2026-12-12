export default function VideoCard({ video }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-brand-800/10 bg-white">
      <div className="relative aspect-video bg-brand-800">
        {video.youtubeId ? (
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}`}
            title={video.title}
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="grid h-full place-items-center text-sm text-cream/70">Video segera ditambahkan</div>
        )}
      </div>
      <div className="p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-maroon">{video.source} · {video.duration}</p>
        <h3 className="mt-2 text-lg font-bold text-brand-900">{video.title}</h3>
        <p className="mt-2 rounded-lg bg-leaf-soft px-3 py-2 text-sm text-brand-800">
          <span className="font-bold">Ingat: </span>{video.takeaway}
        </p>
      </div>
    </article>
  );
}
