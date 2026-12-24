<template>
    <WidgetPreview :key="widgetKey" :simulate="true" :fields="fieldsdata" @field-updated="FieldUpdated"></WidgetPreview>
</template>

<script setup lang="ts">
import { type IndexableType } from '@/utility/CustomTypes';
import { widgets } from "@/widget-registry";

const widgetName = useRouter().currentRoute.value.query.name as string;
const widget = widgets.find(widget => widget.name === widgetName)!;
const fieldsdata = ref<IndexableType>(JSON.parse(widget.assets.fields ?? '{}'));
const widgetKey = ref(0);

function FieldUpdated({ key, value, reload }: { key: string; value: unknown; reload: boolean }) {
    if (!fieldsdata.value[key]) return;
    fieldsdata.value[key].value = value;
    if (reload) widgetKey.value++;
}
</script>

<style scoped></style>
