<template>
    <div>
        <div class="grid gap-3 border-b border-line p-4">
            <UiField label="From"><UiInput v-model="cache.displayName" placeholder="Random name" /></UiField>
            <div class="grid grid-cols-2 gap-2">
                <UiButton @click="send('follower-latest')">Follow</UiButton>
                <UiButton @click="emit('send', GenerateRandomEvent())">Random event</UiButton>
            </div>
        </div>

        <UiSection title="Sub" open>
            <div class="grid grid-cols-2 gap-2">
                <UiField label="Kind">
                    <select v-model="sub.kind" class="control">
                        <option value="new">New sub</option>
                        <option value="resub">Resub</option>
                        <option value="gift">Single gift</option>
                        <option value="bulk">Community gift</option>
                    </select>
                </UiField>
                <UiField label="Tier">
                    <select v-model="sub.tier" class="control">
                        <option value="1000">Tier 1</option>
                        <option value="2000">Tier 2</option>
                        <option value="3000">Tier 3</option>
                        <option v-if="!isGift" value="prime">Prime</option>
                    </select>
                </UiField>
            </div>
            <UiField v-if="sub.kind === 'resub'" label="Months"><UiInput v-model="sub.months" type="number" min="2" /></UiField>
            <UiField v-if="sub.kind === 'bulk'" label="Subs gifted (up to 100)"><UiInput v-model="sub.gifts" type="number" min="1" max="100" /></UiField>
            <UiField v-if="!isGift" label="Message"><UiInput v-model="sub.message" placeholder="None" /></UiField>
            <UiButton @click="sendSub">Send sub</UiButton>
        </UiSection>

        <UiSection title="Cheer" open>
            <UiField label="Bits"><UiInput v-model="cheer.amount" type="number" min="1" /></UiField>
            <UiField label="Message"><UiInput v-model="cheer.message" placeholder="None" /></UiField>
            <UiButton @click="send('cheer-latest', cheer)">Send cheer</UiButton>
        </UiSection>

        <UiSection title="Tip" open>
            <UiField label="Amount"><UiInput v-model="tip.amount" type="number" min="0.01" step="0.01" /></UiField>
            <UiField label="Message"><UiInput v-model="tip.message" placeholder="None" /></UiField>
            <UiButton @click="send('tip-latest', tip)">Send tip</UiButton>
        </UiSection>

        <UiSection title="Raid" open>
            <UiField label="Viewers"><UiInput v-model="raid.amount" type="number" min="1" /></UiField>
            <UiButton @click="send('raid-latest', raid)">Send raid</UiButton>
        </UiSection>
    </div>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiSection from '@/components/ui/UiSection.vue';
import type { WidgetEvents } from '@/se-types';
import { useDevKitCache } from '@/utils/cache';
import { GenerateEvent, GenerateRandomEvent, type EventOptions } from '@/utils/events';

const emit = defineEmits<{ send: [WidgetEvents[]] }>();
const cache = useDevKitCache();

const sub = reactive({ kind: 'new' as 'new' | 'resub' | 'gift' | 'bulk', tier: '1000' as NonNullable<EventOptions['tier']>, months: 6, gifts: 5, message: '' });
const cheer = reactive({ amount: 100, message: '' });
const tip = reactive({ amount: 5, message: '' });
const raid = reactive({ amount: 20 });

const isGift = computed(() => sub.kind === 'gift' || sub.kind === 'bulk');
// A gift can't be Prime.
watch(isGift, () => { if (isGift.value && sub.tier === 'prime') sub.tier = '1000'; });

function send(type: WidgetEvents['listener'], options: EventOptions = {}) {
    emit('send', GenerateEvent(type, { name: cache.value.displayName, ...options }));
}

function sendSub() {
    send('subscriber-latest', {
        tier: sub.tier,
        ...(sub.kind === 'resub' && { months: Math.max(2, Number(sub.months) || 2) }),
        ...(sub.kind === 'gift' && { gifted: true }),
        ...(sub.kind === 'bulk' && { bulkGifted: true, amount: sub.gifts }),
        ...(!isGift.value && { message: sub.message }),
    });
}
</script>
