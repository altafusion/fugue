<script setup lang="ts">
import type { SiteResetReport } from '../../lib/qe-tools'

/**
 * The Site Reset section of the dev tools drawer: the UI over `window.qeTools.siteReset`. It signs out of Studio on the
 * server, then clears this origin's cookies, web storage, IndexedDB, caches and service workers, and reloads. It works
 * even when the Studio UI is stuck, which is when a fresh start is needed.
 */
const loading = ref(false)
const confirming = ref(false)
const report = ref<SiteResetReport | null>(null)
const error = ref('')

async function reset() {
  const api = window.qeTools?.siteReset
  if (!api) {
    error.value = 'qeTools.siteReset is not available in this browser.'
    return
  }
  loading.value = true
  error.value = ''
  try {
    report.value = await api.run()
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  } finally {
    loading.value = false
    confirming.value = false
  }
}

const reload = () => window.location.reload()

const cardUi = { root: 'bg-transparent ring-accented', header: 'px-3 py-2 sm:px-3', body: 'p-3 sm:p-3' }
</script>

<template>
  <div class="grid w-full gap-4 text-sm sm:grid-cols-2">
    <UCard :ui="cardUi">
      <template #header>
        <span class="font-medium">Start Fresh</span>
      </template>

      <div class="space-y-3">
        <p class="text-muted">
          Signs you out of Studio, then clears this site's cookies, storage, drafts, caches and service workers in this
          browser. Close the Studio panel first.
        </p>

        <div class="flex flex-wrap items-center gap-2">
          <UButton
            v-if="!confirming"
            label="Reset This Site"
            icon="i-lucide-eraser"
            size="xs"
            color="error"
            variant="outline"
            :disabled="loading"
            @click="confirming = true"
          />
          <template v-else>
            <UButton
              label="Yes, Reset Everything"
              icon="i-lucide-triangle-alert"
              size="xs"
              color="error"
              :loading="loading"
              @click="reset"
            />
            <UButton
              label="Cancel"
              size="xs"
              color="neutral"
              variant="ghost"
              @click="confirming = false"
            />
          </template>
        </div>

        <UAlert
          v-if="error"
          :description="error"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
        />

        <UButton
          v-if="report"
          label="Reload Page"
          icon="i-lucide-rotate-cw"
          size="xs"
          @click="reload"
        />
      </div>
    </UCard>

    <UCard :ui="cardUi">
      <template #header>
        <span class="font-medium">Result</span>
      </template>

      <ul
        v-if="report"
        class="divide-y divide-default"
      >
        <li
          v-for="step in report.steps"
          :key="step.name"
          class="flex items-start justify-between gap-2 py-1"
        >
          <span class="font-mono text-xs">{{ step.name }}</span>
          <span
            class="text-right text-xs"
            :class="step.ok ? 'text-muted' : 'text-error'"
          >{{ step.detail }}</span>
        </li>
      </ul>
      <p
        v-else
        class="text-muted"
      >
        Nothing has been reset yet.
      </p>
    </UCard>
  </div>
</template>
