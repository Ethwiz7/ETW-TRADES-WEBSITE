import { useRef, useState } from "react";
import { useSettings } from "@/content/hooks";
import { SectionHead, SectionPlaceholder, SocialIcon } from "@/components/ui";
import { externalHref, youtubeId } from "@/lib/format";
import { img } from "@/lib/image";

/** The YouTube channel: one large video, the rest beside it. The player only
    loads when someone presses play, so the page stays fast. */
export function Youtube() {
  const { data, ready } = useSettings("youtube");
  const [picked, setPicked] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  if (!ready) return <SectionPlaceholder tone="bg-mist" />;
  const videos = data.videos.flatMap((v) => { const id = youtubeId(v.url); return id ? [{ ...v, id }] : []; });
  if (!videos.length) return null;
  const at = Math.min(picked, videos.length - 1);
  const video = videos[at];
  const channel = externalHref(data.url);

  function play(index: number) {
    setPicked(index);
    setPlaying(true);
    const box = stage.current?.getBoundingClientRect();
    if (box && (box.top < 90 || box.top > window.innerHeight - 200)) stage.current?.scrollIntoView({ block: "center" });
  }

  return (
    <section id="youtube" className="bg-mist">
      <div className="shell py-20 md:py-28">
        <SectionHead center title={data.title} subtitle={data.subtitle} />

        <div className="mt-12 overflow-hidden rounded-[var(--radius-panel)] border border-line bg-white">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-4 px-5 py-5 sm:px-7">
            {data.avatar && <img src={img(data.avatar, 160)} alt="" width="56" height="56" loading="lazy" className="h-14 w-14 shrink-0 rounded-full object-cover" />}
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg leading-snug font-semibold text-navy">{data.name}</p>
              {data.handle && <p className="text-sm text-muted">{data.handle}</p>}
            </div>
            {channel && (
              <a href={channel} target="_blank" rel="noopener noreferrer" className="btn w-full bg-[#d90000] text-white hover:bg-[#b30000] sm:w-auto">
                <SocialIcon name="youtube" />{data.buttonLabel || "Subscribe"}
              </a>
            )}
          </div>

          <div className="grid border-t border-line lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
            <div className="p-5 sm:p-7">
              <div ref={stage} className="relative aspect-video overflow-hidden rounded-[var(--radius-media)] bg-navy-deep">
                {playing ? (
                  <iframe key={video.id} src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`} title={video.title} className="h-full w-full" allow="autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                ) : (
                  <button type="button" onClick={() => play(at)} aria-label={`Play: ${video.title}`} className="group block h-full w-full cursor-pointer">
                    <Thumb id={video.id} large />
                    <span className="absolute inset-0 m-auto grid h-14 w-20 place-items-center rounded-2xl bg-[#d90000] text-white transition-colors group-hover:bg-[#b30000]"><PlayMark className="h-7 w-7" /></span>
                  </button>
                )}
              </div>
              <h3 className="mt-5 text-xl leading-snug font-semibold text-navy">{video.title}</h3>
            </div>

            <ul className="border-t border-line p-3 sm:p-5 lg:border-t-0 lg:border-l">
              {videos.map((v, i) => (
                <li key={v.id}>
                  <button type="button" onClick={() => play(i)} aria-current={i === at ? "true" : undefined} className={`flex w-full cursor-pointer items-center gap-4 rounded-[var(--radius-media)] p-2.5 text-left transition-colors ${i === at ? "bg-mist" : "hover:bg-paper"}`}>
                    <span className="relative aspect-video w-[132px] shrink-0 overflow-hidden rounded-lg bg-navy-deep">
                      <Thumb id={v.id} />
                      {v.length && <span className="num absolute right-1.5 bottom-1.5 rounded bg-black/80 px-1.5 text-xs leading-5 font-medium text-white">{v.length}</span>}
                    </span>
                    <span className="line-clamp-3 text-[15px] leading-snug font-semibold text-navy">{v.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** YouTube's own picture. The large size is missing on some older uploads, and
    YouTube then answers with a 120px blank, so fall back to the standard one. */
function Thumb({ id, large = false }: { id: string; large?: boolean }) {
  const small = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
  const fallback = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  return (
    <img
      key={id}
      src={large ? `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` : small}
      alt=""
      loading="lazy"
      decoding="async"
      className="h-full w-full object-cover"
      onLoad={(e) => { const el = e.currentTarget; if (large && el.naturalWidth <= 120 && el.src !== fallback) el.src = fallback; }}
      onError={(e) => { const el = e.currentTarget; if (large && el.src !== fallback) el.src = fallback; }}
    />
  );
}

function PlayMark({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>;
}
