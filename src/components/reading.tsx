import { useEffect, useRef, useState, type RefObject } from "react";
import { ChevronUp } from "lucide-react";

/** A rounded bar under the header that fills as the reader moves through the article. */
export function ReadingProgress({ target }: { target: RefObject<HTMLElement | null> }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const el = target.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      const read = Math.min(Math.max(-rect.top + 120, 0), Math.max(total, 1));
      setProgress(total > 0 ? read / total : 1);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [target]);

  return (
    <div className="sticky top-[68px] z-30 lg:top-[88px] bg-paper/95 py-3 backdrop-blur-sm">
      <div className="mx-auto max-w-[940px] px-5 sm:px-0">
        <div className="h-2.5 overflow-hidden rounded-full bg-line/70" role="progressbar" aria-label="Reading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
          <div className="h-full rounded-full bg-[#6a96e0] transition-[width] duration-150 ease-out" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      </div>
    </div>
  );
}

/** Appears after scrolling down; takes the reader back to the top. */
export function BackToTop() {
  const [show, setShow] = useState(false);
  const ticking = useRef(false);
  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
        setShow(window.scrollY > 700);
        ticking.current = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className={`fixed right-5 bottom-5 z-30 grid h-11 w-11 place-items-center rounded-xl bg-[#6a96e0] text-white shadow-lg transition-all hover:bg-[#5683d1] ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}
    >
      <ChevronUp size={22} />
    </button>
  );
}
