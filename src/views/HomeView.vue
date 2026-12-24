<template>
    <div class="app-surface min-h-full bg-canvas">
        <main class="mx-auto max-w-3xl px-5 py-10">
            <header class="flex items-start justify-between gap-4">
                <div>
                    <h1 class="text-2xl font-semibold tracking-tight">Widgets</h1>
                    <p class="mt-1 text-muted">Everything in <code>src/widgets</code>. Restart the dev server after adding a folder.</p>
                </div>
                <ThemeToggle />
            </header>

            <UiInput v-if="widgets.length" v-model="search" type="search" placeholder="Search widgets" aria-label="Search widgets" class="mt-6 !h-10" />

            <ul v-if="found.length" class="mt-4 overflow-hidden rounded-lg border border-line bg-panel">
                <li v-for="{ name, fields } in found" :key="name" class="flex items-center gap-2 border-b border-line pr-3 last:border-b-0 hover:bg-raised">
                    <RouterLink :to="{ name: 'widget', query: { name } }" class="min-w-0 flex-1 px-4 py-3">
                        <span class="block truncate font-medium">{{ name }}</span>
                        <span class="text-[13px] text-muted">{{ fields }}</span>
                    </RouterLink>
                    <RouterLink :to="{ name: 'preview-widget', query: { name } }" class="rounded-md px-3 py-1.5 text-muted hover:text-ink" :aria-label="`Preview ${name}`">
                        Preview
                    </RouterLink>
                </li>
            </ul>
            <p v-else-if="widgets.length" class="mt-8 text-center text-muted">No widget is called “{{ search }}”.</p>
            <div v-else class="mt-8 rounded-lg border border-line bg-panel p-6">
                <h2 class="font-semibold">Make your first widget</h2>
                <p class="mt-1 text-muted">Add a folder to <code>src/widgets</code> with <code>custom.html</code>, <code>custom.css</code>, <code>custom.json</code> and
                    <code>custom.ts</code> or <code>custom.js</code>.</p>
            </div>
        </main>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import ThemeToggle from '@/components/ThemeToggle.vue';
import UiInput from '@/components/ui/UiInput.vue';
import { readFields } from '@/utils/fields';
import { widgets } from '@/widget-registry';

const search = ref('');

function describe(json?: string) {
    const { fields, error } = readFields(json);
    const { length } = Object.keys(fields);
    return error ? 'custom.json has a mistake in it' : `${length} ${length === 1 ? 'field' : 'fields'}`;
}

const all = widgets.map(({ name, assets }) => ({ name, fields: describe((assets as { fields?: string }).fields) }))
    .sort((a, b) => a.name.localeCompare(b.name));
const found = computed(() => all.filter(({ name }) => name.toLowerCase().includes(search.value.trim().toLowerCase())));
</script>
