<template>
  <!-- A page of its own for each widget, so nothing from the last one is left behind. -->
  <RouterView :key="$route.fullPath" />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue';
import { RouterView } from 'vue-router';
import { useDevKitCache } from '@/utils/cache';

const cache = useDevKitCache();
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function applyTheme() {
  const { theme } = cache.value;
  document.documentElement.classList.toggle('dark', theme === 'dark' || (theme === 'system' && systemDark.matches));
}

watch(() => cache.value.theme, applyTheme, { immediate: true });
onMounted(() => systemDark.addEventListener('change', applyTheme));
onUnmounted(() => systemDark.removeEventListener('change', applyTheme));
</script>
