// Answers what a widget asks through SE_API, as StreamElements would.
export interface ApiRequest {
    request?: string;
    response?: string;
    key?: string;
    value?: unknown;
    message?: unknown;
    reload?: boolean;
}

export interface ApiHost {
    storage: Pick<Storage, 'getItem' | 'setItem'>;
    isEditorMode: boolean;
    onStoreSet: (key: string, value: unknown) => void;
    onSetField: (key: string, value: unknown, reload: boolean) => void;
}

const STORE_PREFIX = 'se-store:';
// Twitch's own. A channel's custom ones are not known here.
const CHEERS = ['4head', 'anon', 'bday', 'bitboss', 'charity', 'cheer', 'cheerwhal', 'corgo', 'dansgame', 'doodlecheer', 'elegiggle', 'failfish', 'frankerz',
    'goal', 'heyguys', 'holidaycheer', 'kappa', 'kreygasm', 'mrdestructoid', 'muxy', 'notlikethis', 'party', 'pjsalt', 'pride', 'ripcheer', 'seemsgood',
    'shamrock', 'showlove', 'streamlabs', 'swiftrage', 'trihard', 'uni', 'vohiyo'];
const CHEERMOTES = new RegExp(`(^|\\s)(${CHEERS.join('|')})[1-9]\\d*(?=\\s|$)`, 'gi');

export const saveToStore = (storage: ApiHost['storage'], key: string, value: unknown) => storage.setItem(STORE_PREFIX + key, JSON.stringify(value ?? null));

function readStore(storage: ApiHost['storage'], key: string) {
    const saved = storage.getItem(STORE_PREFIX + key);
    // Older versions of the kit saved every value as text under its bare key.
    const value = saved === null ? (key === 'devkit-cache' ? null : storage.getItem(key)) : JSON.parse(saved);
    const isObject = typeof value === 'object' && value !== null && !Array.isArray(value);
    // StreamElements answers with a stored object itself, and wraps anything else.
    return isObject ? value : { value };
}

export function answerRequest(data: ApiRequest, host: ApiHost): { handled: boolean; result?: unknown } {
    const key = String(data.key ?? '');
    switch (data.request) {
        case 'store_get':
            return { handled: true, result: readStore(host.storage, key) };
        case 'store_set':
            saveToStore(host.storage, key, data.value);
            host.onStoreSet(key, data.value ?? null);
            return { handled: true, result: { key, message: 'successfully updated key' } };
        case 'counter_get':
            return { handled: true, result: { id: key, count: 0 } };
        case 'sanitize': {
            // Widgets pass either the text or an object with it.
            const message = (data.message as { message?: unknown } | undefined)?.message ?? data.message ?? '';
            return { handled: true, result: { skip: false, result: { message } } };
        }
        case 'cheer_filter':
            return { handled: true, result: String(data.message ?? '').replace(CHEERMOTES, ' ').replace(/\s+/g, ' ').trim() };
        case 'overlay_status':
            return { handled: true, result: { isEditorMode: host.isEditorMode, muted: false } };
        case 'set_field':
            host.onSetField(key, data.value, data.reload ?? true);
            return { handled: true };
        case 'resume_queue':
            return { handled: true };
        default:
            return { handled: false };
    }
}
