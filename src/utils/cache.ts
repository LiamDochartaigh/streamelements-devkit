import { effectScope, ref, watch } from 'vue';
import { type DevKitCache } from "@/types/cache-types";
import { completeSession, freshSession } from "@/utils/session";

const cache = ref<DevKitCache>({
    firstBadge: {
        description: '',
        type: 'no-badge-selected',
        url: '',
        version: '1.0.0',
    },
    widgetDimensions: {
        width: 800,
        height: 1000,
    },
    secondBadge: {
        description: '',
        type: 'no-badge-selected',
        url: '',
        version: '1.0.0',
    },
    sidebarstate: true,
    toolsOpen: true,
    theme: 'system',
    fitPreview: true,
    displayColor: '#502fb5',
    displayName: 'test_user',
    userId: '',
    sendMsgAsBroadcaster: false,
    sendMsgAsSubscriber: false,
    sendMsgAsModerator: false,
    sendAsFirstMessage: false,
    bgColor: '#6e6e6e',
    channelPointRewards: [],
    recentMessages: [],
    session: freshSession() as DevKitCache['session']
});

function loadCache() {
    try {
        const saved = JSON.parse(localStorage.getItem('devkit-cache') ?? 'null') as DevKitCache | null;
        if (!saved) return;
        // Defaults first, so a cache from an older version still has every property.
        cache.value = { ...cache.value, ...saved, session: completeSession(saved.session) as DevKitCache['session'] };
    } catch (error) {
        console.error('The saved devkit settings could not be read, so the defaults are used', error);
    }
}

let isLoaded = false;
let isFromOtherTab = false;

export function useDevKitCache() {
    if (!isLoaded) {
        isLoaded = true;
        loadCache();
        // Detached, or saving would stop when the first component using the cache is unmounted.
        effectScope(true).run(() => {
            watch(cache, (newCache) => {
                // The preview page plays events by itself all the time, which must not undo what is set up in the editor.
                const isPreview = window.location.pathname.endsWith('/preview-widget');
                const skip = isFromOtherTab || isPreview;
                isFromOtherTab = false;
                if (skip) return;
                localStorage.setItem('devkit-cache', JSON.stringify(newCache));
            }, { deep: true });
        });
        window.addEventListener('storage', ({ key }) => {
            if (key !== 'devkit-cache') return;
            isFromOtherTab = true;
            loadCache();
        });
    }
    return cache;
}
