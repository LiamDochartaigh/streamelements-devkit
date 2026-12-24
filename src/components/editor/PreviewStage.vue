<template>
    <div class="flex min-h-0 min-w-0 flex-1 flex-col">
        <div ref="area" class="grid min-h-0 flex-1 overflow-auto p-6" :style="{ backgroundColor: cache.bgColor }">
            <div class="m-auto shrink-0 outline outline-1 outline-white/25 outline-dashed" :style="{ width: `${width * scale}px`, height: `${height * scale}px` }">
                <div class="origin-top-left" :style="{ width: `${width}px`, height: `${height}px`, transform: `scale(${scale})` }">
                    <slot />
                </div>
            </div>
        </div>
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line bg-panel px-4 py-2">
            <div class="flex items-center gap-2">
                <span class="text-[13px] text-muted">Size</span>
                <UiInput v-model="cache.widgetDimensions.width" type="number" min="1" aria-label="Widget width" class="!w-20" />
                <span class="text-muted" aria-hidden="true">×</span>
                <UiInput v-model="cache.widgetDimensions.height" type="number" min="1" aria-label="Widget height" class="!w-20" />
            </div>
            <div class="flex items-center gap-2">
                <span class="text-[13px] text-muted">Background</span>
                <ColorInput v-model="cache.bgColor" label="Preview background" class="w-36" />
            </div>
            <div class="ml-auto flex items-center gap-3">
                <span class="text-[13px] text-muted tabular-nums">{{ Math.round(scale * 100) }}%</span>
                <UiSwitch v-model="cache.fitPreview" label="Fit" />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiSwitch from '@/components/ui/UiSwitch.vue';
import { useDevKitCache } from '@/utils/cache';

const PADDING = 48;

const cache = useDevKitCache();
const area = ref<HTMLElement>();
const room = reactive({ width: 0, height: 0 });

const width = computed(() => Number(cache.value.widgetDimensions.width) || 1);
const height = computed(() => Number(cache.value.widgetDimensions.height) || 1);
// Only ever smaller: a small widget blown up would look blurry in a way it never does on stream.
const scale = computed(() => cache.value.fitPreview && room.width
    ? Math.max(0.05, Math.min(1, (room.width - PADDING) / width.value, (room.height - PADDING) / height.value)) : 1);

const observer = new ResizeObserver(([{ target }]) => {
    const { width, height } = target.getBoundingClientRect();
    Object.assign(room, { width, height });
});
onMounted(() => observer.observe(area.value!));
onUnmounted(() => observer.disconnect());
</script>
