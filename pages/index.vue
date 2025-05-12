<script lang="ts" setup></script>

<template>
  <q-page padding>
    <q-banner v-if="error" class="mb-4" type="error">
      <template v-slot:action>
        <q-btn color="white" flat label="Close" @click="error = null" />
      </template>
      <strong>Error:</strong> {{ error }}
    </q-banner>

    <div class="text-center py-4">
      <div
        v-if="!harFile"
        class="upload-area pa-8 mb-4 rounded d-flex flex-column align-center"
      >
        <q-icon
          class="mb-4 text-primary"
          icon="mdi-file-upload-outline"
          size="80"
        ></q-icon>
        <h3 class="text-h5 mb-2">Upload HAR File</h3>
        <p class="text-body-1 mb-6 text-medium-emphasis">
          Drag and drop your HAR file here or click to browse
        </p>
        div class="q-pa-md">
        <q-file
          v-model="file"
          accept=".har"
          filled
          clearable
          label="Select HAR File"
          style="max-width: 300px"
          @update:model-value="handleFileUpload"
        />
      </div>

      <div class="mt-8 pa-4 bg-surface-variant rounded text-left">
        <p class="text-caption font-weight-medium mb-2">What is a HAR file?</p>
        <p class="text-caption text-medium-emphasis">
          HTTP Archive (HAR) files contain a log of a web browser's interactions
          with a website. You can generate HAR files from most browsers by using
          the Network tab in developer tools.
        </p>
      </div>
    </div>
  </q-page>
</template>
