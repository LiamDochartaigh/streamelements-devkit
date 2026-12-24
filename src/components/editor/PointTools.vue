<template>
    <div>
        <div class="grid gap-3 border-b border-line p-4">
            <p v-if="!cache.channelPointRewards.length" class="text-muted">Add a reward below, then redeem it here.</p>
            <div v-for="(reward, index) in cache.channelPointRewards" :key="reward.id" class="grid gap-2 rounded-md border border-line p-3">
                <div class="flex items-center gap-2">
                    <div class="min-w-0 flex-1">
                        <div class="truncate font-medium">{{ reward.name }}</div>
                        <div class="text-[13px] text-muted">{{ reward.cost }} points</div>
                    </div>
                    <UiButton size="icon" variant="ghost" :aria-label="`Remove ${reward.name}`" @click="cache.channelPointRewards.splice(index, 1)">
                        <Trash2 class="size-4" />
                    </UiButton>
                    <UiButton v-if="!reward.messageRequired" @click="redeem(reward)">Redeem</UiButton>
                </div>
                <form v-if="reward.messageRequired" class="flex gap-2" @submit.prevent="redeem(reward)">
                    <UiInput v-model="messages[reward.id]" placeholder="Message" :aria-label="`Message for ${reward.name}`" required />
                    <UiButton type="submit">Redeem</UiButton>
                </form>
            </div>
        </div>

        <UiSection title="New reward" open>
            <form class="grid gap-3" @submit.prevent="add">
                <UiField label="Name"><UiInput v-model="form.name" required placeholder="Hydrate" /></UiField>
                <UiField label="Cost"><UiInput v-model="form.cost" type="number" min="1" required /></UiField>
                <UiField label="Reward ID"><UiInput v-model="form.id" placeholder="Made up if empty" /></UiField>
                <UiSwitch v-model="form.messageRequired" label="Viewer has to write a message" />
                <UiButton type="submit" :disabled="isFull || isTaken">Add reward</UiButton>
                <p v-if="isTaken" class="text-[13px] text-muted">Another reward has this ID. Each one needs its own.</p>
                <p v-if="isFull" class="text-[13px] text-muted">Remove a reward to add another. The most is {{ MAX_REWARDS }}.</p>
            </form>
        </UiSection>
    </div>
</template>

<script setup lang="ts">
import { Trash2 } from '@lucide/vue';
import { nanoid } from 'nanoid';
import { computed, reactive, ref } from 'vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiSection from '@/components/ui/UiSection.vue';
import UiSwitch from '@/components/ui/UiSwitch.vue';
import type { WidgetEvents } from '@/se-types';
import type { DevKitCache } from '@/types/cache-types';
import { useDevKitCache } from '@/utils/cache';
import { messageFromSender } from '@/utils/chatSender';
import { GenerateChannelPointRedeem } from '@/utils/events';
import { escapeHtml } from '@/utils/messageText';

const MAX_REWARDS = 10;
const emptyForm = () => ({ name: '', cost: 100, id: '', messageRequired: false });

const emit = defineEmits<{ send: [WidgetEvents[]] }>();
const cache = useDevKitCache();
const form = ref(emptyForm());
const messages = reactive<Record<string, string>>({});
const isTaken = computed(() => cache.value.channelPointRewards.some(({ id }) => id === form.value.id.trim()));
const isFull = computed(() => cache.value.channelPointRewards.length >= MAX_REWARDS);

function add() {
    const name = form.value.name.trim();
    if (!name || isFull.value || isTaken.value) return;
    cache.value.channelPointRewards.push({ ...form.value, name, id: form.value.id.trim() || nanoid() });
    form.value = emptyForm();
}

function redeem({ id, name, cost, messageRequired }: DevKitCache['channelPointRewards'][number]) {
    const text = messageRequired ? (messages[id] ?? '').trim() : '';
    if (messageRequired && !text) return;
    emit('send', [
        GenerateChannelPointRedeem({ redemption: name, amount: cost, name: cache.value.displayName, userId: cache.value.userId, message: text }),
        // Twitch also posts the viewer's message in chat.
        ...(text ? [messageFromSender(cache.value, { renderedText: escapeHtml(text), rewardId: id })] : []),
    ]);
    messages[id] = '';
}
</script>
