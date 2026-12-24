<template>
    <div class="app-surface flex h-full flex-col bg-canvas">
        <header class="flex flex-wrap items-center gap-2 border-b border-line bg-panel px-3 py-2">
            <RouterLink :to="{ name: 'home' }" class="grid size-8 place-items-center rounded-md text-muted hover:bg-raised hover:text-ink" aria-label="All widgets" title="All widgets">
                <ArrowLeft class="size-4" />
            </RouterLink>
            <select class="control !w-auto max-w-64 font-semibold" aria-label="Widget" :value="widget.name" @change="open(($event.target as HTMLSelectElement).value)">
                <option v-for="{ name } in widgets" :key="name" :value="name">{{ name }}</option>
            </select>
            <div class="ml-auto flex items-center gap-2">
                <UiButton :variant="simulate ? 'solid' : 'soft'" :aria-pressed="simulate" @click="simulate = !simulate">
                    <component :is="simulate ? Pause : Play" class="size-4" />{{ simulate ? 'Stop simulation' : 'Simulate chat' }}
                </UiButton>
                <UiButton @click="copyUrl"><Copy class="size-4" />{{ copied ? 'Copied' : 'Copy OBS URL' }}</UiButton>
                <UiButton size="icon" variant="ghost" aria-label="Reload the widget" title="Reload the widget" @click="reload"><RotateCw class="size-4" /></UiButton>
                <ThemeToggle />
                <UiButton size="icon" variant="ghost" :aria-pressed="cache.sidebarstate" aria-label="Show fields" title="Show fields" @click="cache.sidebarstate = !cache.sidebarstate">
                    <PanelLeft class="size-4" />
                </UiButton>
                <UiButton size="icon" variant="ghost" :aria-pressed="cache.toolsOpen" aria-label="Show test tools" title="Show test tools" @click="cache.toolsOpen = !cache.toolsOpen">
                    <PanelRight class="size-4" />
                </UiButton>
            </div>
        </header>

        <div v-if="urlToCopy" class="flex items-center gap-2 border-b border-line bg-panel px-4 py-2">
            <span class="shrink-0 text-muted">Copy this address into OBS</span>
            <input class="control" readonly aria-label="OBS URL" :value="urlToCopy" @focus="($event.target as HTMLInputElement).select()" />
            <UiButton @click="urlToCopy = ''">Close</UiButton>
        </div>

        <div class="flex min-h-0 flex-1">
            <aside v-show="cache.sidebarstate" aria-label="Widget fields" class="w-72 shrink-0 overflow-y-auto border-r border-line bg-panel">
                <div v-if="fieldsError" role="alert" class="p-4">
                    <p class="font-semibold">custom.json has a mistake in it</p>
                    <p class="mt-1 break-words text-muted">{{ fieldsError }}</p>
                </div>
                <FieldsPanel v-else :fields="fields" @change="setField" @press="(name, value) => preview?.PressButton(name, value)" />
            </aside>

            <PreviewStage>
                <WidgetPreview :key="previewKey" ref="preview" :simulate="simulate" :is-editor-mode="true" :fields="fields"
                    @field-updated="({ key, value, reload }) => setField(key, value, reload)" />
            </PreviewStage>

            <aside v-show="cache.toolsOpen" aria-label="Test tools" class="flex w-80 shrink-0 flex-col border-l border-line bg-panel">
                <TabsRoot default-value="chat" :unmount-on-hide="false" class="flex min-h-0 flex-1 flex-col">
                    <TabsList class="flex shrink-0 border-b border-line px-2" aria-label="Test tools">
                        <TabsTrigger v-for="{ value, label } in TABS" :key="value" :value="value"
                            class="-mb-px h-10 flex-1 border-b-2 border-transparent font-medium text-muted hover:text-ink data-[state=active]:border-accent data-[state=active]:text-ink">
                            {{ label }}
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent v-for="{ value, tools } in TABS" :key="value" :value="value" class="min-h-0 flex-1 overflow-y-auto data-[state=inactive]:hidden">
                        <component :is="tools" @send="send" @reset="resetSession" />
                    </TabsContent>
                </TabsRoot>
            </aside>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ArrowLeft, Copy, PanelLeft, PanelRight, Pause, Play, RotateCw } from '@lucide/vue';
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui';
import { onUnmounted, ref, watch, type Component } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import ChatTools from '@/components/editor/ChatTools.vue';
import EventTools from '@/components/editor/EventTools.vue';
import FieldsPanel from '@/components/editor/FieldsPanel.vue';
import PointTools from '@/components/editor/PointTools.vue';
import PreviewStage from '@/components/editor/PreviewStage.vue';
import SessionTools from '@/components/editor/SessionTools.vue';
import ThemeToggle from '@/components/ThemeToggle.vue';
import UiButton from '@/components/ui/UiButton.vue';
import WidgetPreview from '@/components/WidgetPreview.vue';
import type { WidgetEvents } from '@/se-types';
import { useDevKitCache } from '@/utils/cache';
import { readFields } from '@/utils/fields';
import { freshSession } from '@/utils/session';
import { widgets } from '@/widget-registry';

const TABS: { value: string; label: string; tools: Component }[] = [
    { value: 'chat', label: 'Chat', tools: ChatTools },
    { value: 'events', label: 'Events', tools: EventTools },
    { value: 'points', label: 'Points', tools: PointTools },
    { value: 'session', label: 'Session', tools: SessionTools },
];
// Typing in a field would otherwise restart the widget at every letter.
const RELOAD_DELAY_MS = 250;

const router = useRouter();
const cache = useDevKitCache();
// The router only opens this page for a widget that exists.
const widget = widgets.find(({ name }) => name === useRoute().query.name)!;

const { fields: savedFields, error: fieldsError } = readFields((widget.assets as { fields?: string }).fields);
const fields = ref(savedFields);
const preview = ref<InstanceType<typeof WidgetPreview>>();
const previewKey = ref(0);
const simulate = ref(false);
const copied = ref(false);
const urlToCopy = ref('');
let reloadTimer: ReturnType<typeof setTimeout> | undefined;
let copiedTimer: ReturnType<typeof setTimeout> | undefined;

const reload = () => { previewKey.value++; };
const open = (name: string) => router.push({ name: 'widget', query: { name } });
const send = (events: WidgetEvents[]) => preview.value?.SendEvents(events);

watch(simulate, reload);
watch(() => [cache.value.widgetDimensions.width, cache.value.widgetDimensions.height], reloadSoon);
onUnmounted(() => {
    clearTimeout(reloadTimer);
    clearTimeout(copiedTimer);
});

function reloadSoon() {
    clearTimeout(reloadTimer);
    reloadTimer = setTimeout(reload, RELOAD_DELAY_MS);
}

function setField(name: string, value: unknown, shouldReload = true) {
    if (!fields.value[name]) {
        console.error(`The widget set the field "${name}", which is not in its fields`);
        return;
    }
    fields.value[name].value = value;
    if (shouldReload) reloadSoon();
}

function resetSession() {
    cache.value.session = freshSession() as typeof cache.value.session;
    reload();
}

async function copyUrl() {
    const { width, height } = cache.value.widgetDimensions;
    const { href } = router.resolve({ name: 'preview-widget', query: { name: widget.name, width, height } });
    const url = new URL(href, window.location.origin).href;
    try {
        await navigator.clipboard.writeText(url);
    } catch {
        // Browsers only allow it on localhost or HTTPS, so not when the kit is opened from another computer.
        urlToCopy.value = url;
        return;
    }
    copied.value = true;
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => { copied.value = false; }, 2000);
}
</script>
