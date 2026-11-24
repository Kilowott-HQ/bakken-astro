/**
 * Minimal, dependency-free Portable Text -> HTML renderer for the block types this site uses:
 * paragraphs, h2-h6, blockquote, bullet/number lists (nested by level), decorators
 * (strong, em, underline, code, strike-through) and link annotations.
 * All text is HTML-escaped; only http(s), mailto, tel and site-relative hrefs are emitted.
 */
export interface PtSpan {
  _type: 'span';
  _key?: string;
  text?: string;
  marks?: string[];
}

export interface PtBlock {
  _type: string;
  _key?: string;
  style?: string;
  listItem?: string;
  level?: number;
  markDefs?: Array<{ _type: string; _key: string; href?: string }>;
  children?: PtSpan[];
}

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c]);

const DECORATORS: Record<string, string> = {
  strong: 'strong',
  em: 'em',
  underline: 'u',
  code: 'code',
  'strike-through': 's',
};

function safeHref(href: string | undefined): string | null {
  if (!href) return null;
  const h = href.trim();
  if (/^(https?:|mailto:|tel:)/i.test(h) || h.startsWith('/') || h.startsWith('#')) return h;
  return null;
}

function renderSpan(span: PtSpan, markDefs: PtBlock['markDefs']): string {
  let html = escapeHtml(span.text ?? '').replace(/\n/g, '<br>');
  const marks = span.marks ?? [];
  // Decorators inside, link annotations outermost.
  for (const m of marks) {
    const tag = DECORATORS[m];
    if (tag) html = `<${tag}>${html}</${tag}>`;
  }
  for (const m of marks) {
    if (DECORATORS[m]) continue;
    const def = markDefs?.find((d) => d._key === m);
    if (def?._type !== 'link') continue;
    const href = safeHref(def.href);
    if (!href) continue;
    const external = /^https?:/i.test(href);
    html = external
      ? `<a href="${escapeHtml(href)}" rel="noopener noreferrer" target="_blank">${html}</a>`
      : `<a href="${escapeHtml(href)}">${html}</a>`;
  }
  return html;
}

const inline = (b: PtBlock) => (b.children ?? []).map((s) => renderSpan(s, b.markDefs)).join('');

const BLOCK_TAGS: Record<string, string> = {
  normal: 'p',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  h6: 'h6',
  h1: 'h2', // never a second h1 inside content
  blockquote: 'blockquote',
};

export function portableTextToHtml(blocks: ReadonlyArray<PtBlock> | null | undefined): string {
  if (!blocks?.length) return '';
  let out = '';
  // Stack of open lists: [tag, level]
  const stack: Array<{ tag: 'ul' | 'ol'; level: number }> = [];
  const closeTo = (level: number) => {
    while (stack.length && stack[stack.length - 1].level > level) out += `</li></${stack.pop()!.tag}>`;
  };

  for (const block of blocks) {
    if (block._type !== 'block') continue;
    if (block.listItem) {
      const tag = block.listItem === 'number' ? 'ol' : 'ul';
      const level = block.level ?? 1;
      closeTo(level);
      const top = stack[stack.length - 1];
      if (top && top.level === level && top.tag !== tag) {
        out += `</li></${stack.pop()!.tag}>`;
      }
      const cur = stack[stack.length - 1];
      if (!cur || cur.level < level) {
        out += `<${tag}><li>`;
        stack.push({ tag, level });
      } else {
        out += '</li><li>';
      }
      out += inline(block);
      continue;
    }
    closeTo(0);
    const tag = BLOCK_TAGS[block.style ?? 'normal'] ?? 'p';
    out += `<${tag}>${inline(block)}</${tag}>`;
  }
  closeTo(0);
  return out;
}
