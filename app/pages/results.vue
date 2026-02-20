<script lang="ts" setup>
// Use the HAR to OpenAPI composable directly
const { prev, copyResult, downloadResult } = useHarToOpenApi('/api/convert')
const harState = useHarState()

// Extract values reactively from harState
const file = computed(() => harState.value.file)
const error = computed(() => harState.value.error)
const result = computed(() => harState.value.result)

// Format the OpenAPI spec for display
const openApiSpec = computed(() => {
  if (!result.value) return null
  return JSON.stringify(result.value, null, 2)
})

// Handle download
const handleDownload = () => {
  const filename = file.value
    ? `${file.value.name.replace(/\.har$/, '')}_openapi.json`
    : 'openapi.json'
  downloadResult(filename)
}

// Copy to clipboard
const copyToClipboard = () => {
  copyResult()
}

// Go back to start
const goToStart = () => {
  prev() // Navigate back to configuration
  prev() // Navigate back to upload
}
</script>

<template>
  <q-page class="page-content">
    <q-banner v-if="error" class="q-mb-lg" type="error">
      <template v-slot:action>
        <q-btn color="white" flat label="Close" />
      </template>
      <strong>Error:</strong> {{ error }}
    </q-banner>

    <div v-if="openApiSpec">
      <section class="section-card">
        <header class="section-card__header">
          <div>
            <span>OpenAPI Specification</span>
            <div class="text-caption text-white q-mt-xs">
              {{ file?.name || 'HAR' }} &rarr; OpenAPI 3.0
            </div>
          </div>

          <q-chip color="white" outline size="sm" text-color="positive">
            <q-icon name="mdi-check" size="16px" class="q-mr-xs" />
            Conversion ready
          </q-chip>
        </header>

        <div class="section-card__body">
          <p class="helper-text q-mb-md">
            Download for your docs toolchain, or copy and tweak directly below.
          </p>

          <div class="result-actions q-mb-md">
            <q-btn
              color="primary"
              icon="mdi-download"
              label="Download JSON"
              size="md"
              @click="handleDownload"
            />
            <q-btn
              color="primary"
              flat
              icon="mdi-content-copy"
              label="Copy to clipboard"
              size="md"
              @click="copyToClipboard"
            />
            <q-btn
              color="white"
              flat
              icon="mdi-arrow-left"
              label="Start over"
              size="md"
              text-color="primary"
              @click="goToStart"
            />
          </div>

          <div class="result-spec">
            <pre>{{ openApiSpec }}</pre>
          </div>
        </div>
      </section>
    </div>
    <div v-else class="empty-state q-mt-lg text-center">
      <q-icon class="q-mb-lg text-grey-5" name="mdi-file-search-outline" size="96px" />
      <h3 class="text-h5 q-mb-sm">No OpenAPI specification yet</h3>
      <p class="empty-state__text">
        Upload a HAR file and run through the configuration step to generate a shareable API
        definition.
      </p>
      <q-btn
        class="q-mt-lg"
        color="primary"
        label="Go to configuration"
        prepend-icon="mdi-arrow-right"
        @click="prev"
      />
    </div>
  </q-page>
</template>
