<template>
    <WidgetPreview :key="widgetKey" :simulate="true" :fields="fieldsdata" @field-updated="FieldUpdated"></WidgetPreview>
</template>

<script setup lang="ts">
import { type IndexableType } from '@/utility/CustomTypes';
import { readFields } from '@/utils/fields';
import { widgets } from "@/widget-registry";

const widgetName = useRouter().currentRoute.value.query.name as string;
const widget = widgets.find(widget => widget.name === widgetName)!;
const fieldsdata = ref<IndexableType>(readFields(widget.assets.fields).fields);
const widgetKey = ref(0);

function FieldUpdated({ key, value, reload }: { key: string; value: unknown; reload: boolean }) {
    if (!fieldsdata.value[key]) return;
    fieldsdata.value[key].value = value;
    if (reload) widgetKey.value++;
}
</script>

<style scoped></style>
