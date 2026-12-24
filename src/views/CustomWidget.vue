<template>
    <WidgetPreview :key="widgetKey" :simulate="true" :fields="fields" @field-updated="updateField" />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import WidgetPreview from '@/components/WidgetPreview.vue';
import { readFields } from '@/utils/fields';
import { widgets } from '@/widget-registry';

// The router only opens this page for a widget that exists.
const { assets } = widgets.find(({ name }) => name === useRoute().query.name)!;
const fields = ref(readFields((assets as { fields?: string }).fields).fields);
const widgetKey = ref(0);

function updateField({ key, value, reload }: { key: string; value: unknown; reload: boolean }) {
    if (!fields.value[key]) return;
    fields.value[key].value = value;
    if (reload) widgetKey.value++;
}
</script>
