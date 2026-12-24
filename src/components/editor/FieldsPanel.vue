<template>
    <div>
        <UiSection v-for="(group, index) in groups" :key="group" :title="group" :open="index === 0">
            <FieldControl v-for="name in namesIn(group)" :key="name" :name="name" :field="fields[name]"
                @change="emit('change', name, $event)" @press="emit('press', name, $event)" />
        </UiSection>
        <p v-if="!groups.length" class="p-4 text-muted">This widget has no fields. Add them in its <code>custom.json</code>.</p>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import UiSection from '@/components/ui/UiSection.vue';
import { fieldGroups, groupOf } from '@/utils/fields';
import FieldControl from './FieldControl.vue';

const props = defineProps<{ fields: Record<string, any> }>();
const emit = defineEmits<{ change: [string, any]; press: [string, string] }>();

const groups = computed(() => fieldGroups(props.fields));
const namesIn = (group: string) => Object.keys(props.fields).filter(name => groupOf(props.fields[name]) === group);
</script>
