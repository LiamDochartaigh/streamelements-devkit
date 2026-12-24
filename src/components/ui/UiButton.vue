<template>
    <button type="button"
        class="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        :class="[LOOKS[variant], SIZES[size]]">
        <slot />
    </button>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
    variant?: 'solid' | 'soft' | 'ghost';
    size?: 'md' | 'icon';
}>(), { variant: 'soft', size: 'md' });

const LOOKS = {
    solid: 'bg-accent text-accent-ink hover:opacity-90',
    soft: 'bg-raised text-ink border border-line hover:border-muted',
    ghost: 'text-muted hover:bg-raised hover:text-ink aria-pressed:bg-raised aria-pressed:text-ink',
};
const SIZES = { md: 'h-8 px-3', icon: 'size-8' };
</script>
