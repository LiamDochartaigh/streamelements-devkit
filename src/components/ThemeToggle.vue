<template>
    <UiButton size="icon" variant="ghost" :aria-label="`Theme: ${current.label}. Change it`" :title="`Theme: ${current.label}`" @click="next">
        <component :is="current.icon" class="size-4" />
    </UiButton>
</template>

<script setup lang="ts">
import { Monitor, Moon, Sun } from '@lucide/vue';
import { computed } from 'vue';
import UiButton from '@/components/ui/UiButton.vue';
import { useDevKitCache } from '@/utils/cache';

const THEMES = [
    { value: 'system', label: 'same as your computer', icon: Monitor },
    { value: 'light', label: 'light', icon: Sun },
    { value: 'dark', label: 'dark', icon: Moon },
] as const;

const cache = useDevKitCache();
const index = computed(() => Math.max(0, THEMES.findIndex(({ value }) => value === cache.value.theme)));
const current = computed(() => THEMES[index.value]);
const next = () => { cache.value.theme = THEMES[(index.value + 1) % THEMES.length].value; };
</script>
