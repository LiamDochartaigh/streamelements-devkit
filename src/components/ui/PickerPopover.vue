<template>
    <PopoverRoot v-model:open="open">
        <PopoverTrigger as-child>
            <slot name="trigger" />
        </PopoverTrigger>
        <PopoverPortal>
            <PopoverContent class="popover app-surface" :side-offset="6" :collision-padding="8" align="end">
                <UiInput v-model="search" type="search" :placeholder="placeholder" :aria-label="placeholder" />
                <div class="mt-2 max-h-64 overflow-y-auto">
                    <slot :search="search.trim().toLowerCase()" :close="() => { open = false; }" />
                </div>
            </PopoverContent>
        </PopoverPortal>
    </PopoverRoot>
</template>

<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui';
import { ref, watch } from 'vue';
import UiInput from './UiInput.vue';

defineProps<{ placeholder: string }>();
const open = ref(false);
const search = ref('');
watch(open, () => { search.value = ''; });
</script>
