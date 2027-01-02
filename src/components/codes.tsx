import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { useCollection, useSettings } from "@/content/hooks";
import { externalHref } from "@/lib/format";
import { img } from "@/lib/image";
import { ourCodes, type Code } from "@/lib/codes";
import { JOURNAL_ID } from "@/content/types";

/** Our discount codes as tickets. Shown in a lesson where "[codes]" is written on its own line. */
export function CodeTickets() {
  const promos = useSettings("propFirmCards");
  const brokers = useCollection("brokers");
  const codes = promos.ready && !brokers.isLoading ? ourCodes(promos.data, brokers.items) : [];
  if (!codes.length) return null;
  return (
    <aside aria-labelledby="codes-title" className="mx-auto my-12 max-w-[940px] rounded-[var(--radius-panel)] bg-navy p-5 sm:p-8">
      <h2 id="codes-title" className="text-[1.6rem] font-semibold text-white">Our codes</h2>
      <p className="mt-1.5 text-white/75">Tap one to copy it, then paste it at checkout.</p>
      <ul className={`mt-6 grid gap-4 ${codes.length > 2 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        {codes.map((c) => <Ticket key={c.id} c={c} />)}
      </ul>
      <p className="mt-5 text-sm text-white/65">We may earn a commission when you use these. Offers can change, so check the price before you pay.</p>
    </aside>
  );
}

function Ticket({ c }: { c: Code }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(c.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this code:", c.code);
    }
  };
  return (
    <li className="flex flex-col rounded-2xl bg-white">
      <div className="flex flex-1 items-center gap-3.5 p-5">
        {c.logo && <img src={img(c.logo, 128)} alt="" loading="lazy" decoding="async" className="h-13 w-13 shrink-0 rounded-xl bg-white object-contain ring-1 ring-line" />}
        <div className="min-w-0">
          <h3 className="text-[1.1rem] leading-snug font-semibold text-navy">{c.name}</h3>
          {c.offer && <p className="text-[15px] leading-snug font-semibold text-[#0b7a4f]">{c.offer}</p>}
        </div>
      </div>
      <div aria-hidden="true" className="relative mx-5 border-t-2 border-dashed border-line before:absolute before:top-[-11px] before:left-[-30px] before:h-5 before:w-5 before:rounded-full before:bg-navy after:absolute after:top-[-11px] after:right-[-30px] after:h-5 after:w-5 after:rounded-full after:bg-navy" />
      <div className="p-5">
        <button onClick={copy} aria-label={`Copy the ${c.name} code ${c.code}`} className="flex w-full items-center justify-between gap-3 rounded-[var(--radius-control)] bg-amber px-4 py-3 text-navy-deep transition-colors hover:bg-amber-deep">
          <span className="text-[1.15rem] font-bold tracking-wide">{c.code}</span>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold" role="status">{copied ? <><Check size={16} />Copied</> : <><Copy size={16} />Copy</>}</span>
        </button>
        {c.url && <a href={externalHref(c.url)} target="_blank" rel={c.id === JOURNAL_ID ? "noopener noreferrer" : "noopener noreferrer sponsored"} className="mt-2 flex min-h-11 items-center justify-center gap-1.5 text-[15px] font-semibold text-navy underline-offset-4 hover:underline">Open {c.name}<ExternalLink size={15} /></a>}
      </div>
    </li>
  );
}
