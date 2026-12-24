<template>
    <CollapsibleRoot :default-open="open" class="border-b border-line">
        <h3>
            <CollapsibleTrigger class="group flex min-h-10 w-full items-center gap-2 px-4 text-left font-semibold">
                <ChevronRight class="size-4 shrink-0 text-muted transition-transform group-data-[state=open]:rotate-90" />
                <span class="min-w-0 truncate">{{ title }}</span>
            </CollapsibleTrigger>
        </h3>
        <CollapsibleContent>
            <div class="grid gap-3 px-4 pt-1 pb-4">
                <slot />
            </div>
        </CollapsibleContent>
    </CollapsibleRoot>
</template>

<script setup lang="ts">
import { ChevronRight } from '@lucide/vue';
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui';

defineProps<{ title: string; open?: boolean }>();
</script>
