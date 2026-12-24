<template>
    <input class="control" :type="type" :value="model" @input="update" />
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ type?: 'text' | 'number' | 'search' }>(), { type: 'text' });
const model = defineModel<any>();

function update(event: Event) {
    const { value } = event.target as HTMLInputElement;
    // An emptied number box stays empty instead of jumping to 0 while typing.
    model.value = props.type === 'number' && value !== '' ? Number(value) : value;
}
</script>
