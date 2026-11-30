// "Extra sections" the owner can add to any page, and the building blocks of brand-new pages.
// Edited in /admin: every page has an "Extra sections at the bottom" list, and /admin -> "New pages".
import { Rich, arr, link, linkProps, pad2, str } from "./lib/content";

type Card = { title?: string; body?: string; url?: string; image?: string; alt?: string };
export type Block = {
  type?: string;
  label?: string;
  heading?: string;
  body?: string;
  image?: string;
  alt?: string;
  caption?: string;
  button?: unknown;
  button2?: unknown;
  cards?: Card[];
  tone?: string;
  layout?: string;
  url?: string;
};

const TONES = new Set(["paper", "cream", "green", "red", "dark"]);
const tone = (b: Block) => (TONES.has(str(b.tone)) ? str(b.tone) : "paper");

/** Paragraphs: a blank line starts a new paragraph; Enter inside one is a line break. */
function Paragraphs({ text }: { text: unknown }) {
  return <>{str(text).split(/\n\s*\n/).filter(p => p.trim()).map((p, i) => <p key={i}><Rich text={p}/></p>)}</>;
}

function Buttons({ block }: { block: Block }) {
  const a = link(block.button);
  const b = link(block.button2);
  if (!a && !b) return null;
  return <div className="block-buttons">{a && <a className="pill pill-green" {...linkProps(a.url)}>{a.label} ↗</a>}{b && <a className="line-link" {...linkProps(b.url)}>{b.label} ↗</a>}</div>;
}

function BlockView({ block }: { block: Block }) {
  const t = tone(block);
  const label = str(block.label) && <div className="section-label">{str(block.label)}</div>;
  switch (str(block.type)) {
    case "image":
      if (!str(block.image)) return null;
      return <section className={`block block-image tone-${t}`} data-reveal>{label}<figure><img src={str(block.image)} alt={str(block.alt)}/>{str(block.caption) && <figcaption>{str(block.caption)}</figcaption>}</figure></section>;
    case "textImage":
      return <section className={`block block-text-image tone-${t}${str(block.layout) === "imageRight" ? " image-right" : ""}`} data-reveal>
        {str(block.image) && <div className="block-media"><img src={str(block.image)} alt={str(block.alt)}/></div>}
        <div className="block-copy">{label}{str(block.heading) && <h2><Rich text={block.heading}/></h2>}<Paragraphs text={block.body}/><Buttons block={block}/></div>
      </section>;
    case "cards": {
      const cards = arr<Card>(block.cards).filter(c => str(c.title));
      return <section className={`block block-cards tone-${t}`} data-reveal>
        {label}{str(block.heading) && <h2><Rich text={block.heading}/></h2>}<Paragraphs text={block.body}/>
        <div className="block-card-grid">{cards.map((c, i) => {
          const inner = <>{str(c.image) && <img src={str(c.image)} alt={str(c.alt)}/>}<span>{pad2(i)}</span><h3>{str(c.title)}</h3>{str(c.body) && <p>{str(c.body)}</p>}{str(c.url) && <b>↗</b>}</>;
          return str(c.url) ? <a key={i} {...linkProps(str(c.url))}>{inner}</a> : <article key={i}>{inner}</article>;
        })}</div>
        <Buttons block={block}/>
      </section>;
    }
    case "quote":
      return <section className={`block block-quote tone-${t}`} data-reveal>{label}<blockquote><Rich text={block.body}/></blockquote>{str(block.caption) && <p className="block-quote-by">{str(block.caption)}</p>}</section>;
    case "video": {
      const embed = videoEmbed(str(block.url));
      if (!embed) return null;
      return <section className={`block block-video tone-${t}`} data-reveal>{label}{str(block.heading) && <h2><Rich text={block.heading}/></h2>}<div className="block-video-frame"><iframe src={embed} title={str(block.heading) || "Video"} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen/></div>{str(block.caption) && <p>{str(block.caption)}</p>}</section>;
    }
    default: // "text"
      if (!str(block.heading) && !str(block.body)) return null;
      return <section className={`block block-text tone-${t}`} data-reveal>{label}{str(block.heading) && <h2><Rich text={block.heading}/></h2>}<div className="block-copy"><Paragraphs text={block.body}/><Buttons block={block}/></div></section>;
  }
}

/** YouTube or Vimeo link -> embeddable address; anything else is ignored. */
function videoEmbed(url: string) {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return "";
}

export function Blocks({ blocks }: { blocks: unknown }) {
  const list = arr<Block>(blocks);
  if (!list.length) return null;
  return <>{list.map((b, i) => <BlockView key={i} block={b}/>)}</>;
}
