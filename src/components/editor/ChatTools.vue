<template>
    <div>
        <div class="grid gap-3 border-b border-line p-4">
            <div class="rounded-md border border-line bg-panel focus-within:border-accent">
                <div ref="composer" contenteditable="true" role="textbox" aria-multiline="false" aria-label="Chat message" data-placeholder="Type a chat message"
                    class="composer max-h-32 min-h-16 overflow-y-auto px-3 py-2 break-words !outline-none" @keydown="onKey" @input="tidy" @paste.prevent="paste" />
                <div class="flex items-center justify-between gap-2 p-1.5">
                    <EmotePicker @pick="addEmote" />
                    <div class="flex gap-2">
                        <UiButton @click="sendMessage(true)">Highlight</UiButton>
                        <UiButton variant="solid" @click="sendMessage()">Send</UiButton>
                    </div>
                </div>
            </div>
            <div class="grid grid-cols-2 gap-2">
                <UiButton class="col-span-2" @click="sendIfAny(GenerateRandomMessage())">Random message</UiButton>
                <UiButton @click="sendIfAny(GenerateDeleteMessageEvent())">Delete a message</UiButton>
                <UiButton @click="sendIfAny(GenerateBanEvent())">Ban a viewer</UiButton>
            </div>
            <p v-if="nothingSent" role="status" class="text-[13px] text-muted">Nobody has chatted yet, so there is nobody to ban and nothing to delete.</p>
        </div>

        <UiSection title="Sent by" open>
            <UiField label="Display name"><UiInput v-model="cache.displayName" placeholder="Random" /></UiField>
            <UiField label="User ID"><UiInput v-model="cache.userId" placeholder="Made up for each name" /></UiField>
            <div class="grid gap-1">
                <span class="text-[13px] text-muted">Name colour</span>
                <ColorInput v-model="cache.displayColor" label="Name colour" />
            </div>
            <div class="grid grid-cols-2 gap-2">
                <div class="grid min-w-0 gap-1"><span class="text-[13px] text-muted">Badge 1</span><BadgePicker v-model="cache.firstBadge" label="Badge 1" /></div>
                <div class="grid min-w-0 gap-1"><span class="text-[13px] text-muted">Badge 2</span><BadgePicker v-model="cache.secondBadge" label="Badge 2" /></div>
            </div>
            <div class="grid">
                <UiSwitch v-model="cache.sendMsgAsBroadcaster" label="Broadcaster" />
                <UiSwitch v-model="cache.sendMsgAsModerator" label="Moderator" />
                <UiSwitch v-model="cache.sendMsgAsSubscriber" label="Subscriber" />
                <UiSwitch v-model="cache.sendAsFirstMessage" label="First message ever" />
            </div>
        </UiSection>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import BadgePicker from '@/components/BadgePicker.vue';
import EmotePicker from '@/components/EmotePicker.vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiSection from '@/components/ui/UiSection.vue';
import UiSwitch from '@/components/ui/UiSwitch.vue';
import type { WidgetEvents } from '@/se-types';
import type { Emote } from '@/types/widget-types';
import { useDevKitCache } from '@/utils/cache';
import { messageFromSender } from '@/utils/chatSender';
import { GenerateBanEvent, GenerateDeleteMessageEvent, GenerateRandomMessage } from '@/utils/events';
import { cleanHtml } from '@/utils/messageText';

const MAX_RECENT = 20;

const emit = defineEmits<{ send: [WidgetEvents[]] }>();
const cache = useDevKitCache();
const composer = ref<HTMLDivElement>();
const nothingSent = ref(false);
let recentPosition = cache.value.recentMessages.length;

function sendIfAny(event: WidgetEvents | undefined) {
    nothingSent.value = !event;
    if (event) emit('send', [event]);
}

function write(html: string) {
    const box = composer.value!;
    box.innerHTML = html;
    box.focus();
    getSelection()?.selectAllChildren(box);
    getSelection()?.collapseToEnd();
}

// Browsers leave a line break in an emptied box, which would hide the placeholder.
function tidy() {
    if (!cleanHtml(composer.value!.innerHTML)) composer.value!.innerHTML = '';
}

function addEmote({ name, src, srcset }: Emote) {
    write(`${composer.value!.innerHTML}<img class="emote" srcset="${srcset}" src="${src}" alt="${name}">&nbsp;`);
}

// Only the words, because a copied web page would bring its styling into the message.
function paste(event: ClipboardEvent) {
    document.execCommand('insertText', false, event.clipboardData?.getData('text/plain').replace(/\s+/g, ' ') ?? '');
}

function sendMessage(highlighted = false) {
    const renderedText = cleanHtml(composer.value!.innerHTML);
    if (!renderedText) return;
    nothingSent.value = false;
    emit('send', [messageFromSender(cache.value, { renderedText, highlighted })]);

    const recent = cache.value.recentMessages;
    if (recent.at(-1) !== renderedText) recent.push(renderedText);
    if (recent.length > MAX_RECENT) recent.shift();
    recentPosition = recent.length;
    composer.value!.innerHTML = '';
}

function onKey(event: KeyboardEvent) {
    const recent = cache.value.recentMessages;
    if (event.key === 'Enter') sendMessage();
    else if (event.key === 'ArrowUp') {
        if (recentPosition > 0) write(recent[--recentPosition]);
    }
    else if (event.key === 'ArrowDown') {
        recentPosition = Math.min(recentPosition + 1, recent.length);
        write(recent[recentPosition] ?? '');
    }
    else return;
    event.preventDefault();
}
</script>

<style scoped>
.composer:empty::before {
    content: attr(data-placeholder);
    color: var(--muted);
}

.composer :deep(img) {
    display: inline-block;
    height: 1.4em;
    vertical-align: middle;
}
</style>
