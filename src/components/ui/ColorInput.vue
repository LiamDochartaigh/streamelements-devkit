<template>
    <div class="flex gap-2">
        <input type="color" :aria-label="`${label}, pick`" :value="swatch" @input="pick"
            class="h-8 w-10 shrink-0 cursor-pointer rounded-md border border-line bg-panel p-0.5" />
        <UiInput v-model="model" :aria-label="label" spellcheck="false" />
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import UiInput from './UiInput.vue';

defineProps<{ label: string }>();
const model = defineModel<string>();

// The browser's picker only takes #rrggbb, while a field may hold any CSS colour.
const swatch = computed(() => {
    const value = model.value ?? '';
    const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(value);
    if (short) return `#${short.slice(1).map(digit => digit + digit).join('')}`;
    return /^#[0-9a-f]{6}/i.exec(value)?.[0] ?? '#000000';
});

const pick = (event: Event) => { model.value = (event.target as HTMLInputElement).value; };
</script>
