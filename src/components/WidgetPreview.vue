<template>
    <div ref="iFrameContainer" class="widget" :style="{ width: routeWidth + 'px', height: routeHeight + 'px' }">
    </div>
</template>

<script setup lang="ts">
import lodash from "lodash";
import seData from "@/assets/StreamElementsData.json";
import { type IndexableType } from '@/utility/CustomTypes';
import { widgets } from "../widget-registry";
import SE_API from "@/assets/SE_API?raw";
import { io } from "socket.io-client";
import { useRoute } from "vue-router";
import type { WidgetEvents } from "@/se-types";
import { ButtonClicked, GenerateKVStoreEvent, GenerateRandomEvent, GenerateRandomMessage } from "@/utils/events";
import { answerRequest, saveToStore, type ApiRequest } from "@/utils/seApi";
import { applyToSession } from "@/utils/session";
import { applyFields } from "@/utils/template";
import { SOCKET_PATH } from "@/utils/socketPath";

const devKitCache = useDevKitCache();
const route = useRoute();

const routeWidth = computed(() => {
    if (route.query.width) {
        return route.query.width;
    }
    else return devKitCache.value.widgetDimensions.width;
})

const routeHeight = computed(() => {
    if (route.query.height) {
        return route.query.height
    }
    else {
        return devKitCache.value.widgetDimensions.height
    }
})

const socket = io({ path: SOCKET_PATH, autoConnect: false });

const props = defineProps({
    fields: {
        type: Object as PropType<IndexableType>,
        required: true
    },
    simulate: {
        type: Boolean as PropType<boolean>,
        default: false
    },
    isEditorMode: {
        type: Boolean as PropType<boolean>,
        default: false
    }
});

const widgetName = useRouter().currentRoute.value.query.name as string;
const widget = widgets.find(widget => widget.name === widgetName)!;

const updatedCSS = ref('');
const updatedJS = ref('');
const updatedHTML = ref('');
const updatedSeData: IndexableType = lodash.cloneDeep(seData);
const iFrameContainer = ref();
const timeoutId = ref<number | null>(null);
let chatCounter = 0;

// A getter, because resetting the session replaces the object.
watch(() => devKitCache.value.session, (session) => {
    DispatchIframeEvent(new CustomEvent('onSessionUpdate', { detail: { session: lodash.cloneDeep(session) } }));
}, { deep: true });

function WrapJSFile(fileString: string) {
    // On lines of its own, or a comment on the last line would swallow the closing brackets.
    return `(function() {\n${fileString}\n})();`;
}

function InitializeWidget() {

    const fieldsKeys = Object.keys(props.fields);
    fieldsKeys.forEach(key => {
        updatedSeData.fieldData[key] = props.fields[key].value;
    });

    updatedSeData.session.data = devKitCache.value.session;
    updatedSeData.overlay.isEditorMode = props.isEditorMode;
    updatedSeData.channel.username = devKitCache.value.displayName.toLowerCase();
    updatedSeData.channel.providerId = devKitCache.value.userId;

    updatedCSS.value = applyFields(widget.assets.css ?? '', props.fields);
    updatedJS.value = applyFields(widget.assets.js ?? '', props.fields);
    updatedJS.value = WrapJSFile(updatedJS.value);
    updatedHTML.value = applyFields(widget.assets.template ?? '', props.fields);

    if (!iFrameContainer.value) {
        return;
    }
    
    iFrameContainer.value.innerHTML = "";
    const iframe = document.createElement('iframe');
    iframe.srcdoc = updatedHTML.value;
    iFrameContainer.value.appendChild(iframe);
    iframe.classList.add("widget-iframe");

    iframe.onload = () => {
        const iFrameDocument = iframe.contentDocument;
        if (iFrameDocument) {

            const script = document.createElement('script');
            script.src = 'https://code.jquery.com/jquery-3.6.0.min.js';
            script.type = 'text/javascript';

            const startWidget = () => {
                const scriptElement = iFrameDocument.createElement('script');
                scriptElement.innerHTML = updatedJS.value;
                scriptElement.id = "custom-widget-script";

                const apiElement = iFrameDocument.createElement('script');
                apiElement.innerHTML = SE_API;
                apiElement.id = "custom-widget-api";

                const styleElement = iFrameDocument.createElement('style');
                styleElement.textContent = updatedCSS.value;
                styleElement.id = "custom-widget-style";

                iFrameDocument.head.appendChild(styleElement);
                // SE_API first, because widgets may use it as soon as they run.
                iFrameDocument.head.appendChild(apiElement);
                iFrameDocument.head.appendChild(scriptElement);

                iFrameDocument.body.style.height = routeHeight.value + 'px';
                iFrameDocument.body.style.overflow = 'hidden';

                LoadWidget();
            };
            script.addEventListener("load", startWidget);
            script.addEventListener("error", () => {
                console.error('jQuery could not be loaded, so the widget runs without it');
                startWidget();
            });
            iFrameDocument.head.appendChild(script);
        }
    }
}

function LoadWidget() {
    DispatchIframeEvent(new CustomEvent('onWidgetLoad', { detail: lodash.cloneDeep(updatedSeData) }));
}

function SimulateChat() {
    const wait = Math.floor(Math.random() * 2000) + 1000;
    timeoutId.value = window.setTimeout(() => {
        // Mostly chat, with an event after every one to four messages.
        if (chatCounter < Math.floor(Math.random() * 4) + 1) {
            chatCounter++;
            SendEvents([GenerateRandomMessage()]);
        }
        else {
            chatCounter = 0;
            SendEvents(GenerateRandomEvent());
        }
        SimulateChat();
    }, wait);
}

function GetIframeWindow() {
    return (iFrameContainer.value?.querySelector('iframe') as HTMLIFrameElement | null)?.contentWindow;
}

function DispatchIframeEvent(event: CustomEvent | MessageEvent) {
    GetIframeWindow()?.dispatchEvent(event);
}

// Every test event goes through here, so the session always matches what the widget was sent.
function SendEvents(events: WidgetEvents[]) {
    for (const event of events) {
        applyToSession(devKitCache.value.session, event);
        DispatchIframeEvent(new CustomEvent('onEventReceived', { detail: event }));
    }
}

// Goes through the dev server, so the same widget open in OBS or another tab gets it too.
function PressButton(field: string, value: string) {
    const event = ButtonClicked(field, value);
    if (socket.connected) socket.emit('btnClick', event);
    else SendEvents([event]);
}

function MessageHandler(event: MessageEvent<ApiRequest>): void {
    if (!event.data || event.source !== GetIframeWindow()) return;
    const { handled, result } = answerRequest(event.data, {
        storage: localStorage,
        isEditorMode: props.isEditorMode,
        onStoreSet: (key, value) => {
            if (socket.connected) socket.emit('kvstore:update', { key, value });
            else SendEvents([GenerateKVStoreEvent(`customWidget.${key}`, value)]);
        },
        onSetField: (key, value, reload) => emit('fieldUpdated', { key, value, reload }),
    });
    if (handled) DispatchIframeEvent(new MessageEvent('message', { data: { listener: event.data.response, result } }));
}

onMounted(() => {
    InitializeWidget();
    if (props.simulate) SimulateChat();

    window.addEventListener('message', MessageHandler);
    socket.on('kvstore:update', ({ key, value }) => {
        // OBS has storage of its own, so what another page stored has to be saved here too.
        saveToStore(localStorage, key, value);
        SendEvents([GenerateKVStoreEvent(`customWidget.${key}`, value)]);
    });
    socket.on('btnClick', (event: WidgetEvents) => SendEvents([event]));
    socket.on('connect_error', err => console.error('The devkit socket could not connect', err));
    socket.connect();
});

onBeforeUnmount(() => {
    if (timeoutId.value) clearTimeout(timeoutId.value);
    window.removeEventListener('message', MessageHandler);
    socket.off();
    socket.disconnect();
})

const emit = defineEmits<{
    fieldUpdated: [{
        key: string;
        value: unknown;
        reload: boolean;
    }]
}>()

defineExpose({
    SendEvents,
    PressButton,
});
</script>

<style>
/* Add your custom styles here */
.widget {
    position: relative;
}

.widget-iframe {
    width: 100%;
    height: 100%;
    position: relative;
    border: 0;
    font-size: 100%;
    font: inherit;
    margin: 0;
    padding: 0;
    vertical-align: baseline;
}
</style>