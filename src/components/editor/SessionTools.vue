<template>
    <div>
        <div class="grid gap-3 border-b border-line p-4">
            <p class="text-muted">Test events change these too. The widget hears about every change straight away.</p>
            <UiButton @click="emit('reset')">Reset session data</UiButton>
        </div>
        <UiSection v-for="(section, index) in SECTIONS" :key="section.title" :title="section.title" :open="index === 0">
            <div class="grid grid-cols-2 gap-x-2 gap-y-3">
                <UiField v-for="{ label, key, prop } in section.fields" :key="`${key}.${prop}`" :label="label">
                    <UiInput v-model="cache.session[key][prop]" :type="prop === 'name' ? 'text' : 'number'" />
                </UiField>
            </div>
        </UiSection>
        <UiSection title="Recent">
            <div v-for="{ label, key } in RECENT" :key="key">
                <div class="text-[13px] text-muted">{{ label }}</div>
                <div class="truncate" :title="namesIn(key)">{{ namesIn(key) || 'None yet' }}</div>
            </div>
        </UiSection>
    </div>
</template>

<script setup lang="ts">
import UiButton from '@/components/ui/UiButton.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiSection from '@/components/ui/UiSection.vue';
import { useDevKitCache } from '@/utils/cache';

const emit = defineEmits<{ reset: [] }>();
const cache = useDevKitCache();

type Entry = { label: string; key: string; prop: 'name' | 'amount' | 'count' };
const top = (label: string, key: string): Entry[] => [{ label, key, prop: 'name' }, { label: 'Amount', key, prop: 'amount' }];

const SECTIONS: { title: string; fields: Entry[] }[] = [
    {
        title: 'Goals', fields: [
            { label: 'Followers', key: 'follower-goal', prop: 'amount' },
            { label: 'Subs', key: 'subscriber-goal', prop: 'amount' },
            { label: 'Tips', key: 'tip-goal', prop: 'amount' },
            { label: 'Bits', key: 'cheer-goal', prop: 'amount' },
            { label: 'Merch revenue', key: 'merch-goal-total', prop: 'amount' },
            { label: 'Merch items', key: 'merch-goal-items', prop: 'amount' },
            { label: 'Merch orders', key: 'merch-goal-orders', prop: 'amount' },
        ],
    },
    {
        title: 'Latest', fields: [
            { label: 'Follower', key: 'follower-latest', prop: 'name' },
            { label: 'Subscriber', key: 'subscriber-latest', prop: 'name' },
            ...top('Tipper', 'tip-latest'),
            ...top('Cheerer', 'cheer-latest'),
            ...top('Raider', 'raid-latest'),
        ],
    },
    {
        title: 'This session', fields: [
            { label: 'Followers', key: 'follower-session', prop: 'count' },
            { label: 'Subs', key: 'subscriber-session', prop: 'count' },
            { label: 'Tips', key: 'tip-session', prop: 'amount' },
            { label: 'Bits', key: 'cheer-session', prop: 'amount' },
            ...top('Biggest tip', 'tip-session-top-donation'),
            ...top('Top tipper', 'tip-session-top-donator'),
            ...top('Biggest cheer', 'cheer-session-top-donation'),
            ...top('Top cheerer', 'cheer-session-top-donator'),
        ],
    },
    {
        title: 'All time', fields: [
            { label: 'Followers', key: 'follower-total', prop: 'count' },
            { label: 'Subs', key: 'subscriber-total', prop: 'count' },
            { label: 'Tips', key: 'tip-total', prop: 'amount' },
            { label: 'Bits', key: 'cheer-total', prop: 'amount' },
        ],
    },
];

const RECENT = [
    { label: 'Followers', key: 'follower-recent' }, { label: 'Subs', key: 'subscriber-recent' },
    { label: 'Tips', key: 'tip-recent' }, { label: 'Cheers', key: 'cheer-recent' }, { label: 'Raids', key: 'raid-recent' },
];
const namesIn = (key: string) => (cache.value.session[key] ?? []).map(({ name }: { name: string }) => name).join(', ');
</script>
