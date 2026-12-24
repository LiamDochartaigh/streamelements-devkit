<template>
    <label class="flex min-h-8 cursor-pointer items-center justify-between gap-3">
        <span class="min-w-0">{{ label }}</span>
        <SwitchRoot v-model="model" :aria-label="label"
            class="relative h-5 w-9 shrink-0 rounded-full border border-line bg-raised transition-colors data-[state=checked]:border-accent data-[state=checked]:bg-accent">
            <SwitchThumb
                class="block size-3.5 translate-x-0.5 rounded-full bg-muted transition-transform data-[state=checked]:translate-x-[18px] data-[state=checked]:bg-accent-ink" />
        </SwitchRoot>
    </label>
</template>

<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from 'reka-ui';

defineProps<{ label: string }>();
const model = defineModel<boolean>();
</script>
