<template>
    <label class="grid min-w-0 gap-1">
        <span class="truncate text-[13px] text-muted">{{ label }}</span>
        <slot />
    </label>
</template>

<script setup lang="ts">
defineProps<{ label: string }>();
</script>
