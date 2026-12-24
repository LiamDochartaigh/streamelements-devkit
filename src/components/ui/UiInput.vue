<template>
    <input class="control" :type="type" :value="text" @input="update" @blur="show(model)" />
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

const props = withDefaults(defineProps<{ type?: 'text' | 'number' | 'search' }>(), { type: 'text' });
const model = defineModel<any>();

// What is in the box, which on the way to a number can be something that isn't one yet, such as "0.0".
const text = ref('');
const show = (value: unknown) => { text.value = String(value ?? ''); };
watch(model, (value) => {
    if (props.type !== 'number' || text.value === '' || Number(text.value) !== value) show(value);
}, { immediate: true });

function update(event: Event) {
    text.value = (event.target as HTMLInputElement).value;
    if (props.type !== 'number') model.value = text.value;
    // An emptied box keeps its last number until there is a new one, and shows it again when left.
    else if (text.value !== '') model.value = Number(text.value);
}
</script>
