import type { WidgetEvents } from '@/se-types';
import type { Badge } from '@/types/widget-types';
import { nanoid } from 'nanoid';
import { v4 as uuidv4 } from 'uuid';
import { emotesIn } from './messageText';

type Listener = WidgetEvents['listener'];
type EventOf<L extends Listener> = Extract<WidgetEvents, { listener: L }>;
type SubTier = EventOf<'subscriber-latest'>['event']['tier'];

let previewMessagesCounter = 0;
let chatMessageIds: string[] = [];
let chatMessageUserIds: string[] = [];

// Use rendered text instead of message
const PREVIEW_CHAT_MESSAGES = [
    {
        name: "H0bbitguy",
        message: "I always find the best music from this stream. CatBag",
        renderedText: "I always find the best music from this stream. <img src=\"https://cdn.frankerfacez.com/emote/25927/1\"  class=\"emote\" />"
    },
    {
        name: "hlong110906",
        message: "Hey everyone, what's up? PogChamp.",
        renderedText: `Hey everyone, what's up? <img src="https://static-cdn.jtvnw.net/emoticons/v2/305954156/default/dark/1.0" srcset="https://static-cdn.jtvnw.net/emoticons/v2/305954156/default/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/305954156/default/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/305954156/default/dark/3.0 4x" title="PogChamp" class="emote">.`
    },
    {
        name: "Werewolfhero",
        message: "This stream is so much fun! Kappa",
        renderedText: `This stream is so much fun! <img src="https://static-cdn.jtvnw.net/emoticons/v2/25/static/dark/1.0" srcset="https://static-cdn.jtvnw.net/emoticons/v2/25/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/25/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/25/static/dark/3.0 4x" title="Kappa" class="emote">`
    },
    {
        name: "SzVoid1",
        message: "I love playing games with you all! <3",
        renderedText: `I love playing games with you all! <img src="https://static-cdn.jtvnw.net/emoticons/v2/9/static/dark/1.0" srcset="https://static-cdn.jtvnw.net/emoticons/v2/9/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/9/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/9/static/dark/3.0 4x" title="&lt;3" class="emote">`
    },
    {
        name: "Metropole_Kurios",
        message: "I'm learning so much from this stream!",
        renderedText: "I'm learning so much from this stream!"
    },
    {
        name: "dzparks",
        message: "I never miss a stream! Keep up the great work.",
        renderedText: "I never miss a stream! Keep up the great work."
    },
    {
        name: "noshwolf",
        message: "This chat is so friendly and welcoming! Keep it up! <3",
        renderedText: `This chat is so friendly and welcoming! Keep it up! <img src="https://static-cdn.jtvnw.net/emoticons/v2/9/static/dark/1.0" srcset="https://static-cdn.jtvnw.net/emoticons/v2/9/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/9/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/9/static/dark/3.0 4x" title="&lt;3" class="emote">`
    },
    {
        name: "Seven_clix",
        message: "OMG that 360 no-scope was straight PogChamp! Enemy didn’t even touch you EZ Clap! Meanwhile, I’m here stuck in the gulag like KEKW. Teach me your ways, oh sweaty one BibleThump. Honestly, you're carrying harder than a backpack on TriHard mode.",
        renderedText: `OMG that 360 no-scope was straight <img src="https://static-cdn.jtvnw.net/emoticons/v2/305954156/default/dark/1.0" srcset="https://static-cdn.jtvnw.net/emoticons/v2/305954156/default/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/305954156/default/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/305954156/default/dark/3.0 4x" title="PogChamp" class="emote">! Enemy didn’t even touch you <img src="https://cdn.7tv.app/emote/01GB9W6V0000098BZVD7GKTW0F/1x.webp" srcset="https://cdn.7tv.app/emote/01GB9W6V0000098BZVD7GKTW0F/1x.webp 1x, https://cdn.7tv.app/emote/01GB9W6V0000098BZVD7GKTW0F/2x.webp 2x, https://cdn.7tv.app/emote/01GB9W6V0000098BZVD7GKTW0F/4x.webp 4x" title="EZ" class="emote">Clap! Meanwhile, I’m here stuck in the gulag like KEKW. Teach me your ways, oh sweaty one BibleThump. Honestly, you're carrying harder than a backpack on <img src="https://static-cdn.jtvnw.net/emoticons/v2/120232/static/dark/1.0" srcset="https://static-cdn.jtvnw.net/emoticons/v2/120232/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/120232/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/120232/static/dark/3.0 4x" title="TriHard" class="emote">mode.`
    },
    {
        name: "unholyevelyn",
        message: " JinxLUL JinxLUL JinxLUL JinxLUL JinxLUL TwitchConHYPE TwitchConHYPE TwitchConHYPE TwitchConHYPE TwitchConHYPE NewRecord NewRecord NiceTry NiceTry NiceTry NiceTry FallWinning FallWinning FallWinning MechaRobot MechaRobot MechaRobot ImTyping ImTyping Shush Shush Shush",
        renderedText: `<img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/3.0 4x\" title=\"JinxLUL\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/3.0 4x\" title=\"JinxLUL\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/3.0 4x\" title=\"JinxLUL\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/3.0 4x\" title=\"JinxLUL\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_4e1c5651219a462894aefa8b6720efc5/static/dark/3.0 4x\" title=\"JinxLUL\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/3.0 4x\" title=\"TwitchConHYPE\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/3.0 4x\" title=\"TwitchConHYPE\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/3.0 4x\" title=\"TwitchConHYPE\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/3.0 4x\" title=\"TwitchConHYPE\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_13b6dd7f3a3146ef8dc10f66d8b42a96/animated/dark/3.0 4x\" title=\"TwitchConHYPE\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_53f6a6af8b0e453d874bbefee49b3e73/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_53f6a6af8b0e453d874bbefee49b3e73/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_53f6a6af8b0e453d874bbefee49b3e73/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_53f6a6af8b0e453d874bbefee49b3e73/static/dark/3.0 4x\" title=\"NewRecord\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_53f6a6af8b0e453d874bbefee49b3e73/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_53f6a6af8b0e453d874bbefee49b3e73/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_53f6a6af8b0e453d874bbefee49b3e73/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_53f6a6af8b0e453d874bbefee49b3e73/static/dark/3.0 4x\" title=\"NewRecord\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/3.0 4x\" title=\"NiceTry\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/3.0 4x\" title=\"NiceTry\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/3.0 4x\" title=\"NiceTry\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_1f524be9838146e3bc9e529c17f797d3/static/dark/3.0 4x\" title=\"NiceTry\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dee4ecfb7f0940bead9765da02c57ca9/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dee4ecfb7f0940bead9765da02c57ca9/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dee4ecfb7f0940bead9765da02c57ca9/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dee4ecfb7f0940bead9765da02c57ca9/static/dark/3.0 4x\" title=\"FallWinning\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dee4ecfb7f0940bead9765da02c57ca9/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dee4ecfb7f0940bead9765da02c57ca9/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dee4ecfb7f0940bead9765da02c57ca9/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dee4ecfb7f0940bead9765da02c57ca9/static/dark/3.0 4x\" title=\"FallWinning\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dee4ecfb7f0940bead9765da02c57ca9/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dee4ecfb7f0940bead9765da02c57ca9/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dee4ecfb7f0940bead9765da02c57ca9/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dee4ecfb7f0940bead9765da02c57ca9/static/dark/3.0 4x\" title=\"FallWinning\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_0be25a1663bd472495b91e0302cec166/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_0be25a1663bd472495b91e0302cec166/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_0be25a1663bd472495b91e0302cec166/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_0be25a1663bd472495b91e0302cec166/static/dark/3.0 4x\" title=\"MechaRobot\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_0be25a1663bd472495b91e0302cec166/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_0be25a1663bd472495b91e0302cec166/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_0be25a1663bd472495b91e0302cec166/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_0be25a1663bd472495b91e0302cec166/static/dark/3.0 4x\" title=\"MechaRobot\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_0be25a1663bd472495b91e0302cec166/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_0be25a1663bd472495b91e0302cec166/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_0be25a1663bd472495b91e0302cec166/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_0be25a1663bd472495b91e0302cec166/static/dark/3.0 4x\" title=\"MechaRobot\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_b0c6ccb3b12b4f99a9cc83af365a09f1/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_b0c6ccb3b12b4f99a9cc83af365a09f1/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_b0c6ccb3b12b4f99a9cc83af365a09f1/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_b0c6ccb3b12b4f99a9cc83af365a09f1/static/dark/3.0 4x\" title=\"ImTyping\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_b0c6ccb3b12b4f99a9cc83af365a09f1/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_b0c6ccb3b12b4f99a9cc83af365a09f1/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_b0c6ccb3b12b4f99a9cc83af365a09f1/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_b0c6ccb3b12b4f99a9cc83af365a09f1/static/dark/3.0 4x\" title=\"ImTyping\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_819621bcb8f44566a1bd8ea63d06c58f/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_819621bcb8f44566a1bd8ea63d06c58f/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_819621bcb8f44566a1bd8ea63d06c58f/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_819621bcb8f44566a1bd8ea63d06c58f/static/dark/3.0 4x\" title=\"Shush\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_819621bcb8f44566a1bd8ea63d06c58f/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_819621bcb8f44566a1bd8ea63d06c58f/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_819621bcb8f44566a1bd8ea63d06c58f/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_819621bcb8f44566a1bd8ea63d06c58f/static/dark/3.0 4x\" title=\"Shush\" class=\"emote\"><img src=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_819621bcb8f44566a1bd8ea63d06c58f/static/dark/1.0\" srcset=\"https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_819621bcb8f44566a1bd8ea63d06c58f/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_819621bcb8f44566a1bd8ea63d06c58f/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_819621bcb8f44566a1bd8ea63d06c58f/static/dark/3.0 4x\" title=\"Shush\" class=\"emote\">`
    },
    {
        name: "pinkybirb",
        message: "I love this channel so much! Kreygasm",
        renderedText: `I love this channel so much! <img src="https://static-cdn.jtvnw.net/emoticons/v2/41/static/dark/1.0" srcset="https://static-cdn.jtvnw.net/emoticons/v2/41/static/dark/1.0 1x, https://static-cdn.jtvnw.net/emoticons/v2/41/static/dark/2.0 2x, https://static-cdn.jtvnw.net/emoticons/v2/41/static/dark/3.0 4x" title="Kreygasm" class="emote">`
    },
];

export function ButtonClicked(field: string, value: string) {
    return {
        listener: "event:test",
        event: {
            listener: "widget-button",
            field: field,
            value: value,
        }
    } as WidgetEvents;
}

const pick = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const randomDisplayName = () => pick(PREVIEW_CHAT_MESSAGES).name;

export function GenerateRandomEvent() {
    const type = pick(['follower-latest', 'subscriber-latest', 'cheer-latest', 'tip-latest', 'raid-latest'] as const);
    const amounts: Partial<Record<Listener, number[]>> = {
        'cheer-latest': [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000],
        'tip-latest': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        'raid-latest': [5, 20, 50, 200],
    };
    return GenerateEvent(type, { tier: '1000', amount: amounts[type] && pick(amounts[type]!) });
}

export function GenerateKVStoreEvent(key: string, value: unknown) {
    return { listener: 'kvstore:update', event: { data: { key, value } } } as WidgetEvents;
}

export interface EventOptions {
    // Who did it. On a gift that is the gifter, never the receiver.
    name?: string;
    // Bits, dollars, raiders, or how many subs a bulk gift has.
    amount?: number;
    // On a sub, the months in total. More than 1 is a resub.
    months?: number;
    message?: string;
    tier?: SubTier;
    gifted?: boolean;
    bulkGifted?: boolean;
}

const DEFAULT_AMOUNT = 10;
const MAX_GIFTS = 100;

// Twitch events name viewers by their login, which is always lowercase.
const viewer = (displayName: string) => ({ name: displayName.toLowerCase(), displayName });

function amountOf(amount: unknown, fallback = DEFAULT_AMOUNT) {
    const value = Number(amount);
    return Number.isFinite(value) && value > 0 ? value : fallback;
}

// A bulk gift is several events: the gift itself, then one for each receiver.
export function GenerateEvent(type: Listener, opts: EventOptions = {}): WidgetEvents[] {
    const who = opts.name || randomDisplayName();
    const base = () => ({ _id: uuidv4(), activityId: uuidv4(), sessionTop: false });
    const amount = amountOf(opts.amount);
    const message = opts.message ?? '';

    switch (type) {
        case 'follower-latest':
            return [{ listener: type, event: { ...base(), ...viewer(who), type: 'follower', originalEventName: type } }];
        case 'cheer-latest':
            return [{ listener: type, event: { ...base(), ...viewer(who), amount: Math.ceil(amount), message, type: 'cheer', originalEventName: type } }];
        case 'tip-latest':
            // Tips carry the name as the tipper typed it.
            return [{ listener: type, event: { ...base(), name: who, displayName: who, amount, message, type: 'tip', originalEventName: type } }];
        case 'raid-latest':
            return [{ listener: type, event: { ...base(), ...viewer(who), amount: Math.ceil(amount), type: 'raid', originalEventName: type } }];
        case 'subscriber-latest':
            return GenerateSub(who, opts, message);
        default:
            return [];
    }
}

function GenerateSub(who: string, opts: EventOptions, message: string): WidgetEvents[] {
    const tier = opts.tier ?? '1000';
    const sub = (name: string, event: Partial<EventOf<'subscriber-latest'>['event']>): WidgetEvents => ({
        listener: 'subscriber-latest',
        event: {
            _id: uuidv4(), activityId: uuidv4(), sessionTop: false, type: 'subscriber', originalEventName: 'subscriber-latest',
            ...viewer(name), amount: 1, message: '', tier, ...event,
        }
    });
    const sender = who.toLowerCase();
    const receiver = () => {
        const others = PREVIEW_CHAT_MESSAGES.filter(({ name }) => name.toLowerCase() !== sender);
        return pick(others).name;
    };

    if (opts.bulkGifted) {
        const total = Math.min(MAX_GIFTS, Math.ceil(amountOf(opts.amount, 3)));
        const receivers = Array.from({ length: total }, () => sub(receiver(), {
            gifted: true, sender, communityGifted: true, isCommunityGift: true, playedAsCommunityGift: false,
        }));
        return [sub(who, { amount: total, gifted: true, bulkGifted: true, sender }), ...receivers];
    }
    if (opts.gifted) return [sub(receiver(), { gifted: true, sender })];
    return [sub(who, { amount: Math.ceil(amountOf(opts.months, 1)), message })];
}

// Undefined when there is no message left to delete.
export function GenerateDeleteMessageEvent(): WidgetEvents | undefined {
    if (!chatMessageIds.length) return undefined;
    const msgId = pick(chatMessageIds);
    chatMessageIds = chatMessageIds.filter(id => id !== msgId);
    return { listener: 'delete-message', event: { msgId } };
}

// Undefined when nobody has chatted.
export function GenerateBanEvent(): WidgetEvents | undefined {
    if (!chatMessageUserIds.length) return undefined;
    return { listener: 'delete-messages', event: { userId: pick(chatMessageUserIds) } };
}

// The same name always chats as the same user, or a ban would miss their other messages.
const userIds = new Map<string, string>();
function userIdOf(login: string) {
    if (!userIds.has(login)) userIds.set(login, `${Math.floor(Math.random() * 900_000_000) + 100_000_000}`);
    return userIds.get(login)!;
}

export function GenerateMessageEvent(opts: {
    name?: string;
    // What the viewer typed, with emotes by name.
    text: string;
    // The same as HTML, with emotes as images.
    renderedText: string;
    badges?: Badge[],
    tags?: Record<string, string>,
    displayColor?: string,
    userId?: string,
    channel?: string
}): EventOf<'message'> {
    const msgId = uuidv4();
    const name = opts.name || randomDisplayName();
    // Always starts with a capital, so mixing it up with nick shows while testing.
    const displayName = name.charAt(0).toUpperCase() + name.slice(1);
    const nick = name.toLowerCase();
    const userId = opts.userId || userIdOf(nick);
    const displayColor = opts.displayColor || '#FFFFFF';
    const badges = opts.badges ?? [];
    const time = Date.now();
    const emotes = emotesIn(opts.text, opts.renderedText);
    const has = (type: string) => badges.some(badge => badge.type === type) ? '1' : '0';

    chatMessageIds.push(msgId);
    if (!chatMessageUserIds.includes(userId)) chatMessageUserIds.push(userId);

    return {
        listener: 'message',
        event: {
            service: 'twitch',
            data: {
                time,
                tags: {
                    'badge-info': '',
                    badges: badges.map(badge => `${badge.type}/${badge.version}`).join(','),
                    color: displayColor,
                    'display-name': displayName,
                    emotes: emotes.map(({ id, start, end }) => `${id}:${start}-${end}`).join('/'),
                    'first-msg': '0',
                    flags: '',
                    id: msgId,
                    mod: has('moderator'),
                    'returning-chatter': '0',
                    'room-id': '135181000',
                    subscriber: has('subscriber'),
                    'tmi-sent-ts': `${time}`,
                    turbo: '0',
                    'user-id': userId,
                    'user-type': '',
                    ...opts.tags,
                },
                nick,
                userId,
                displayName,
                displayColor,
                badges,
                channel: opts.channel || 'test_channel',
                text: opts.text,
                isAction: false,
                emotes,
                msgId,
            },
            renderedText: opts.renderedText
        }
    };
}

export function GenerateChannelPointRedeem(opts: {
    redemption: string,
    amount: number,
    name?: string,
    message?: string,
}): EventOf<'event'> {
    const { name, displayName } = viewer(opts.name || randomDisplayName());
    const id = nanoid(24);
    const now = new Date().toISOString();
    return {
        listener: 'event',
        event: {
            type: 'channelPointsRedemption',
            provider: 'twitch',
            channel: '68020094ae0629c42e670e42',
            flagged: false,
            createdAt: now,
            updatedAt: now,
            expiresAt: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString(),
            data: {
                amount: Number(opts.amount) || 0,
                username: name,
                displayName,
                providerId: userIdOf(name),
                redemption: opts.redemption,
                quantity: 0,
                avatar: 'https://static-cdn.jtvnw.net/jtv_user_pictures/0f1e5ffe-9737-47fa-ad2a-ea9faba6f626-profile_image-300x300.png',
                ...(opts.message && { message: opts.message }),
            },
            _id: id,
            activityId: id,
            sessionEventsCount: 1
        }
    };
}

const MODERATOR_BADGE: Badge = {
    type: 'moderator',
    version: '1',
    url: 'https://static-cdn.jtvnw.net/badges/v1/3267646d-33f0-4b17-b3df-f923a41db1d0/3',
    description: 'Moderator'
};

export function GenerateRandomMessage() {
    const { name, message, renderedText } = PREVIEW_CHAT_MESSAGES[previewMessagesCounter];
    previewMessagesCounter = (previewMessagesCounter + 1) % PREVIEW_CHAT_MESSAGES.length;
    return GenerateMessageEvent({ name, text: message, renderedText, badges: [MODERATOR_BADGE] });
}
