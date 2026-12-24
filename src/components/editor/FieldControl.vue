<template>
    <UiSwitch v-if="kind === 'checkbox'" :label="label" :model-value="!!field.value" @update:model-value="emit('change', $event)" />

    <UiButton v-else-if="kind === 'button'" @click="emit('press', field.value)">{{ label }}</UiButton>

    <!-- Hidden fields have no control in StreamElements. Some widgets use their label as a heading. -->
    <p v-else-if="kind === 'hidden'" class="text-[13px] font-semibold text-muted">{{ label }}</p>

    <div v-else-if="kind === 'colorpicker'" class="grid gap-1">
        <span class="text-[13px] text-muted">{{ label }}</span>
        <ColorInput :label="label" :model-value="field.value" @update:model-value="emit('change', $event)" />
    </div>

    <div v-else-if="kind === 'googleFont'" class="grid gap-1">
        <span class="text-[13px] text-muted">{{ label }}</span>
        <FontPicker :label="label" :model-value="field.value" @update:model-value="emit('change', $event)" />
    </div>

    <UiField v-else-if="kind === 'dropdown'" :label="label">
        <select class="control" :value="field.value" @change="emit('change', ($event.target as HTMLSelectElement).value)">
            <option v-for="(name, value) in field.options" :key="value" :value="value">{{ name }}</option>
        </select>
    </UiField>

    <UiField v-else-if="kind === 'slider'" :label="label">
        <span class="flex items-center gap-3">
            <input type="range" class="min-w-0 flex-1 accent-accent" :min="field.min" :max="field.max" :step="step" :value="field.value"
                @input="emit('change', +($event.target as HTMLInputElement).value)" />
            <output class="w-10 text-right tabular-nums">{{ field.value }}</output>
        </span>
    </UiField>

    <UiField v-else-if="kind === 'number'" :label="label">
        <UiInput type="number" :min="field.min" :max="field.max" :step="field.step ?? 'any'" :model-value="field.value"
            @update:model-value="emit('change', $event)" />
    </UiField>

    <UiField v-else :label="label">
        <UiInput :model-value="field.value" @update:model-value="emit('change', $event)" />
    </UiField>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import FontPicker from '@/components/FontPicker.vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiSwitch from '@/components/ui/UiSwitch.vue';

const props = defineProps<{ name: string; field: Record<string, any> }>();
const emit = defineEmits<{ change: [any]; press: [string] }>();

// Any type not handled above is a text box, as in StreamElements.
const kind = computed(() => props.field.type);
const label = computed(() => props.field.label || props.name);
// Older widgets made with this kit spell it "steps".
const step = computed(() => props.field.step ?? props.field.steps ?? 1);
</script>
