<template>
    <PickerPopover placeholder="Search emotes">
        <template #trigger>
            <UiButton size="icon" variant="ghost" aria-label="Add an emote">
                <Smile class="size-4" />
            </UiButton>
        </template>
        <template #default="{ search, close }">
            <div class="grid grid-cols-7 gap-1">
                <button v-for="emote in matching(search)" :key="emote.name" type="button" :title="emote.name" :aria-label="emote.name"
                    class="grid aspect-square place-items-center rounded hover:bg-raised" @click="emit('pick', emote); close()">
                    <img :src="emote.src" :srcset="emote.srcset" alt="" loading="lazy" class="max-h-7" />
                </button>
            </div>
            <p v-if="!matching(search).length" class="p-2 text-muted">No emote is called that.</p>
        </template>
    </PickerPopover>
</template>

<script setup lang="ts">
import { Smile } from '@lucide/vue';
import emotes from '@/assets/emotes.json';
import PickerPopover from '@/components/ui/PickerPopover.vue';
import UiButton from '@/components/ui/UiButton.vue';
import type { Emote } from '@/types/widget-types';

const emit = defineEmits<{ pick: [Emote] }>();
const all = Object.values(emotes as Record<string, Emote>);
const matching = (search: string) => all.filter(({ name }) => name.toLowerCase().includes(search));
</script>
