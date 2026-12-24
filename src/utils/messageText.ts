export interface MessageEmote {
    type: string;
    name: string;
    id: string;
    gif: boolean;
    urls: { 1: string; 2: string; 4: string };
    // Positions in the text. The end is the emote's last character, so "Kappa" on its own is 0 to 4.
    start: number;
    end: number;
}

const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html').body;
const nameOf = (img: Element) => img.getAttribute('title') || img.getAttribute('alt') || '';

// Chat text as Twitch sends it: emotes by name instead of images.
export function toPlainText(html: string): string {
    const read = (node: Node): string => {
        if (node.nodeType === 3) return node.textContent ?? '';
        if (node.nodeName === 'IMG') return nameOf(node as Element);
        return [...node.childNodes].map(read).join('');
    };
    // Editable areas write a space at the end of a line as a non-breaking one.
    return read(parse(html)).replace(/\u00a0/g, ' ').trim();
}

function urlsOf(img: Element): MessageEmote['urls'] {
    const src = img.getAttribute('src') ?? '';
    const sizes = (img.getAttribute('srcset') ?? '').split(',').map(entry => entry.trim().split(/\s+/)[0]).filter(Boolean);
    return { 1: sizes[0] ?? src, 2: sizes[1] ?? sizes[0] ?? src, 4: sizes[2] ?? sizes[1] ?? src };
}

// The emotes shown in renderedText, with where each one is in the text.
export function emotesIn(text: string, renderedText: string): MessageEmote[] {
    let from = 0;
    return [...parse(renderedText).querySelectorAll('img')].flatMap((img) => {
        const name = nameOf(img);
        const start = name ? text.indexOf(name, from) : -1;
        if (start === -1) return [];
        from = start + name.length;
        const urls = urlsOf(img);
        const id = /emoticons\/v2\/([^/]+)\//.exec(urls[1])?.[1] ?? name;
        return [{ type: 'twitch', name, id, gif: false, urls, start, end: from - 1 }];
    });
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const escapeHtml = (text: string) => text.replace(/[&<>"]/g, character => ESCAPES[character]);
