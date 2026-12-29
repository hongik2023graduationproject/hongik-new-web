<script setup lang="ts">
import { buildShareUrl, PLAYGROUND_PATH } from '~/lib/share-link'

const props = defineProps<{ code: string }>()
const playgroundUrl = buildShareUrl(props.code, PLAYGROUND_PATH)
</script>

<template>
  <div class="run-code-wrapper not-content">
    <slot />
    <div class="run-code-actions">
      <a :href="playgroundUrl" target="_blank" rel="noopener" class="run-code-button">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z"/>
        </svg>
        실행해보기
      </a>
    </div>
  </div>
</template>

<style scoped>
.run-code-wrapper {
  position: relative;
  margin: 16px 0;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 10px;
}

.run-code-wrapper :deep(.expressive-code .frame),
.run-code-wrapper :deep(.expressive-code pre) {
  border: 0;
  border-radius: 0;
}

.run-code-wrapper :deep(.expressive-code) {
  margin: 0;
}

.run-code-actions {
  display: flex;
  justify-content: flex-end;
  padding: 4px 14px 14px;
  background-color: var(--hik-code-bg);
}

.run-code-button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px;
  font-size: 13px;
  font-weight: 500;
  color: var(--on-ink);
  background-color: var(--ink);
  border-radius: 999px;
  text-decoration: none;
  transition: background-color 0.2s, color 0.2s;
}

.run-code-button:hover {
  background-color: var(--ink-hover);
}
</style>
