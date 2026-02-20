<script lang="ts" setup>
const { setFile } = useHarToOpenApi('/api/convert')
const harState = useHarState()

const error = computed(() => harState.value.error)
const file = computed(() => harState.value.file)

const harFile = ref<File | null>(null)

const handleFileUpload = () => {
  if (harFile.value) {
    setFile(harFile.value)
  }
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

    <section class="section-card">
      <header class="section-card__header">
        <div>
          <div class="text-subtitle2">Upload your HAR capture</div>
          <div class="text-caption text-white text-weight-regular q-mt-xs">
            Drag in a network capture or browse for a `.har` file to begin.
          </div>
        </div>

        <q-chip v-if="file" class="q-pa-sm" color="white" outline size="sm" text-color="primary">
          {{ file?.name }}
        </q-chip>
      </header>

      <div class="section-card__body">
        <div class="upload-drop-zone q-mb-lg">
          <q-icon class="q-mb-md" color="primary" name="mdi-file-upload-outline" size="64px" />
          <h3 class="text-h5 q-mb-sm">Drop your HAR file here</h3>
          <p class="helper-text q-mb-md">
            Works with captures from Chrome, Edge, Firefox, and most other developer tools.
          </p>

          <q-file
            v-model="harFile"
            accept=".har"
            class="upload-input"
            label="Select or drop a .har file"
            outlined
            use-chips
            @update:model-value="handleFileUpload"
          />

          <div class="q-mt-md helper-text">
            The file never leaves your browser until you choose to convert it.
          </div>
        </div>

        <div class="q-gutter-sm q-mb-xl">
          <q-btn
            color="primary"
            icon="mdi-tune-variant"
            label="Adjust conversion settings"
            size="md"
            to="/configuration"
            :disable="!file"
          />
          <q-btn
            class="q-ml-sm"
            color="white"
            flat
            icon="mdi-open-in-new"
            label="How to capture a HAR"
            href="https://developer.chrome.com/docs/devtools/network/reference#load"
            target="_blank"
            rel="noopener"
          />
        </div>

        <div class="callout q-mt-none">
          <div class="callout__icon">
            <q-icon name="mdi-lightbulb-on-outline" size="20px" />
          </div>
          <div>
            <div class="text-body1 text-weight-medium q-mb-xs">Tip</div>
            <p class="helper-text q-mb-none">
              Ensure "Preserve log" is enabled in your browser's network panel so redirects and
              multi-step flows are captured in the export.
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="q-mt-xl">
      <div class="step-grid">
        <div class="step-card">
          <div class="step-card__number">1</div>
          <div class="step-card__title">Upload HAR</div>
          <p class="helper-text q-mb-none">
            Drop the recorded `.har` file above. We'll inspect and get it ready for conversion.
          </p>
        </div>
        <div class="step-card">
          <div class="step-card__number">2</div>
          <div class="step-card__title">Tune Settings</div>
          <p class="helper-text q-mb-none">
            Choose how requests are grouped, which headers to keep, and how responses should be
            interpreted.
          </p>
        </div>
        <div class="step-card">
          <div class="step-card__number">3</div>
          <div class="step-card__title">Export OpenAPI</div>
          <p class="helper-text q-mb-none">
            Copy or download a polished OpenAPI spec ready to drop into your docs or tooling.
          </p>
        </div>
      </div>
    </section>
  </q-page>
</template>
