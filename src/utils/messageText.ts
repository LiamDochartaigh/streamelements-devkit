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

const nameOf = (img: Element) => img.getAttribute('title') || img.getAttribute('alt') || '';

function urlsOf(img: Element): MessageEmote['urls'] {
    const src = img.getAttribute('src') ?? '';
    const sizes = (img.getAttribute('srcset') ?? '').split(',').map(entry => entry.trim().split(/\s+/)[0]).filter(Boolean);
    return { 1: sizes[0] ?? src, 2: sizes[1] ?? sizes[0] ?? src, 4: sizes[2] ?? sizes[1] ?? src };
}

const PROVIDERS: [string, RegExp][] = [['twitch', /emoticons\/v2\/([^/]+)\//], ['ffz', /frankerfacez\.com\/emot(?:e|icon)\/([^/]+)/], ['7tv', /7tv\.app\/emote\/([^/]+)/], ['bttv', /betterttv\.net\/emote\/([^/]+)/]];

function readEmote(img: Element): Omit<MessageEmote, 'start' | 'end'> {
    const name = nameOf(img);
    const urls = urlsOf(img);
    for (const [type, pattern] of PROVIDERS) {
        const id = pattern.exec(urls[1])?.[1];
        if (id) return { type, name, id, gif: false, urls };
    }
    return { type: 'twitch', name, id: name, gif: false, urls };
}

// What a message box leaves behind that a chat message never has: line breaks, and non-breaking spaces at the ends of words.
export const cleanHtml = (html: string) => html.replace(/<br\s*\/?>/gi, '').replace(/&nbsp;|\u00a0/g, ' ').trim();

// Reads a message written as HTML into what Twitch sends: the text with emotes by name, and where each one is.
export function readMessage(html: string): { text: string; emotes: MessageEmote[] } {
    let text = '';
    const emotes: MessageEmote[] = [];
    const read = (node: Node) => {
        if (node.nodeType === 3) text += node.textContent;
        else if (node.nodeName === 'IMG') {
            const emote = readEmote(node as Element);
            if (!emote.name) return;
            const start = text.length;
            text += emote.name;
            emotes.push({ ...emote, start, end: text.length - 1 });
        }
        else node.childNodes.forEach(read);
    };
    read(new DOMParser().parseFromString(cleanHtml(html), 'text/html').body);
    return { text, emotes };
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const escapeHtml = (text: string) => text.replace(/[&<>"]/g, character => ESCAPES[character]);
