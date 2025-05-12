<script setup lang="ts">
// scripts
</script>

<template>
  <q-layout view="hHh lpR fFf">
    <q-header class="bg-primary text-white" height-hint="98">
      <q-toolbar>
        <q-toolbar-title> HAR to OpenAPI Converter </q-toolbar-title>
      </q-toolbar>

      <q-tabs align="left">
        <q-route-tab to="/page1" label="Upload" />
        <q-route-tab to="/page2" label="Configuration" />
        <q-route-tab to="/page3" label="Result" />
      </q-tabs>
    </q-header>

    <q-page-container>
      <NuxtPage />
    </q-page-container>
  </q-layout>
</template>

<style>
.upload-area {
  border: 2px dashed #ccc;
  transition: all 0.3s ease;
  border-radius: 8px;
}

.upload-area:hover {
  border-color: #1976d2;
  background-color: rgba(25, 118, 210, 0.05);
}

.spec-display {
  min-height: 400px;
  max-height: 600px;
  font-family: 'Roboto Mono', monospace;
}

pre {
  white-space: pre-wrap;
  word-break: break-word;
}

.max-width-400 {
  max-width: 400px;
}

.max-width-600 {
  max-width: 600px;
}

.bg-surface-variant {
  background-color: #f5f5f5;
}

.text-medium-emphasis {
  opacity: 0.7;
}
</style>
