<template>
    <PickerPopover placeholder="Search fonts">
        <template #trigger>
            <button type="button" class="control flex items-center justify-between gap-2 text-left" :aria-label="`${label}: ${model || 'None'}`">
                <span class="min-w-0 truncate" :style="{ fontFamily: model && `'${model}'` }">{{ model || 'Choose a font' }}</span>
                <ChevronDown class="size-4 shrink-0 text-muted" />
            </button>
        </template>
        <template #default="{ search, close }">
            <button v-for="font in matching(search)" :key="font.family" type="button"
                class="flex h-9 w-full items-center rounded px-2 text-left text-[15px] hover:bg-raised"
                :class="{ 'bg-raised': font.family === model }" :style="{ fontFamily: `'${font.family}', ${font.category}` }"
                @vue:mounted="load(font.family)" @click="model = font.family; close()">
                {{ font.family }}
            </button>
            <p v-if="!matching(search).length" class="p-2 text-muted">No font is called that.</p>
        </template>
    </PickerPopover>
</template>

<script setup lang="ts">
import { ChevronDown } from '@lucide/vue';
import { watch } from 'vue';
import WebFont from 'webfontloader';
import fonts from '@/assets/fonts.json';
import PickerPopover from '@/components/ui/PickerPopover.vue';

defineProps<{ label: string }>();
const model = defineModel<string>();

const matching = (search: string) => fonts.filter(({ family }) => family.toLowerCase().includes(search));

const loaded = new Set<string>();
let waiting: string[] = [];

// Asked for together, or opening the list would send a request for every font in it.
function load(family: string) {
    if (loaded.has(family) || !fonts.some(font => font.family === family)) return;
    loaded.add(family);
    if (!waiting.length) {
        queueMicrotask(() => {
            for (let i = 0; i < waiting.length; i += 40) WebFont.load({ google: { families: waiting.slice(i, i + 40) }, classes: false });
            waiting = [];
        });
    }
    waiting.push(family);
}

watch(model, family => { if (family) load(family); }, { immediate: true });
</script>
