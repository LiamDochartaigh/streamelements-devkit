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

// As #rrggbb or #rrggbbaa, or empty for any other way to write a colour.
const hex = computed(() => {
    const value = model.value ?? '';
    if (/^#[0-9a-f]{3,4}$/i.test(value)) return value.replace(/[0-9a-f]/gi, digit => digit + digit);
    return /^#([0-9a-f]{6}|[0-9a-f]{8})$/i.test(value) ? value : '';
});

// The browser's picker only takes #rrggbb, while a field may hold any CSS colour.
const swatch = computed(() => hex.value.slice(0, 7) || '#000000');

// Keeps how see-through the colour was, which the picker knows nothing about.
const pick = (event: Event) => { model.value = (event.target as HTMLInputElement).value + hex.value.slice(7); };
</script>
