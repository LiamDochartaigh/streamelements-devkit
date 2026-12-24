<template>
    <PickerPopover placeholder="Search badges">
        <template #trigger>
            <button type="button" class="control flex items-center gap-2 text-left" :aria-label="`${label}: ${selected?.title ?? 'None'}`">
                <img v-if="selected" :src="selected.badge.url" alt="" class="size-4" />
                <Ban v-else class="size-4 text-muted" />
                <span class="min-w-0 truncate">{{ selected?.title ?? 'None' }}</span>
            </button>
        </template>
        <template #default="{ search, close }">
            <button type="button" class="mb-1 flex h-8 w-full items-center gap-2 rounded px-2 hover:bg-raised" @click="model = NO_BADGE; close()">
                <Ban class="size-4 text-muted" />None
            </button>
            <div class="grid grid-cols-7 gap-1">
                <button v-for="{ title, badge } in matching(search)" :key="badge.type" type="button" :title="title" :aria-label="title"
                    class="grid aspect-square place-items-center rounded hover:bg-raised" @click="model = badge; close()">
                    <img :src="badge.url" alt="" loading="lazy" class="size-6" />
                </button>
            </div>
        </template>
    </PickerPopover>
</template>

<script setup lang="ts">
import { Ban } from '@lucide/vue';
import { computed } from 'vue';
import badges from '@/assets/globalTwitchBadges.json';
import PickerPopover from '@/components/ui/PickerPopover.vue';
import type { Badge } from '@/types/widget-types';

const NO_BADGE: Badge = { type: 'no-badge-selected', version: '1.0.0', url: '', description: '' };

defineProps<{ label: string }>();
const model = defineModel<Badge>();

const all = badges.data.map(({ set_id, versions: [version] }) => ({
    title: version.title,
    badge: { type: set_id, version: version.id, url: version.image_url_4x, description: version.description } as Badge,
}));
const matching = (search: string) => all.filter(({ title, badge }) => `${title} ${badge.type}`.toLowerCase().includes(search));
const selected = computed(() => all.find(({ badge }) => badge.type === model.value?.type));
</script>
