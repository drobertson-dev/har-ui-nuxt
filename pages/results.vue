<script lang="ts" setup>
// scripts
</script>

<template>
  <q-page padding>
    <q-banner v-if="error" class="mb-4" type="error">
      <template v-slot:action>
        <q-btn color="white" flat label="Close" @click="error = null" />
      </template>
      <strong>Error:</strong> {{ error }}
    </q-banner>

    <div v-if="openApiSpec" class="result-container">
      <q-card class="mb-6" variant="outlined">
        <q-card-section
          class="text-subtitle-1 bg-success text-white d-flex justify-space-between"
        >
          <span>Generated OpenAPI Specification</span>
          <span class="text-caption font-weight-regular"
            >{{ harFile?.name || 'HAR' }} → OpenAPI</span
          >
        </q-card-section>
        <q-card-section class="pb-0">
          <div class="d-flex align-center flex-wrap mb-2">
            <q-chip
              class="mr-2 mb-2"
              color="success"
              size="small"
              text-color="white"
            >
              <q-icon icon="mdi-check" size="small" start></q-icon>
              Conversion Successful
            </q-chip>

            <q-space></q-space>

            <q-btn
              class="mr-2 mb-2"
              color="primary"
              prepend-icon="mdi-download"
              size="small"
              variant="text"
              @click="handleDownload"
            >
              Download
            </q-btn>
            <q-btn
              class="mb-2"
              prepend-icon="mdi-content-copy"
              size="small"
              variant="text"
              @click="copyToClipboard"
            >
              Copy
            </q-btn>
          </div>
        </q-card-section>

        <q-card-section>
          <div class="spec-display pa-6 overflow-auto">
            <pre class="text-body-2">{{ openApiSpec }}</pre>
          </div>
        </q-card-section>

        <q-card-actions class="justify-end">
          <q-btn
            color="primary"
            prepend-icon="mdi-arrow-left"
            variant="text"
            @click="tab = 0"
          >
            Start Over
          </q-btn>
        </q-card-actions>
      </q-card>
    </div>
    <div v-else class="text-center pa-12">
      <q-icon
        class="mb-6 text-grey-lighten-2"
        icon="mdi-file-search-outline"
        size="100"
      ></q-icon>
      <h3 class="text-h5 mb-4">No OpenAPI Specification Yet</h3>
      <p class="text-body-1 mb-6 text-medium-emphasis">
        Please configure and convert your HAR file to see the results here.
      </p>
      <q-btn color="primary" prepend-icon="mdi-arrow-left" @click="tab = 1"
        >Go to Configuration</q-btn
      >
    </div>
  </q-page>
</template>
