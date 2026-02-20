<script lang="ts" setup>
useHarToOpenApi('/api/convert')
</script>

<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="app-header text-white" height-hint="110">
      <div class="app-header__glow" />

      <q-toolbar class="app-toolbar">
        <div class="app-toolbar__brand">
          <q-avatar size="44px" class="app-toolbar__avatar">
            <q-icon name="mdi-lan" size="24px" />
          </q-avatar>

          <div>
            <div class="app-toolbar__title">HAR to OpenAPI Converter</div>
            <p class="app-toolbar__subtitle">
              Transform captured traffic into beautiful, shareable API docs.
            </p>
          </div>
        </div>

        <q-space />

        <q-btn
          class="primary-outline-btn text-white"
          color="white"
          icon="mdi-file-eye-outline"
          label="View Result"
          flat
          to="/results"
        />
      </q-toolbar>

      <div class="app-tabbar">
        <q-tabs active-color="white" align="left" class="text-white" indicator-color="white" shrink>
          <q-route-tab label="Upload" to="/" />
          <q-route-tab label="Configuration" to="/configuration" />
          <q-route-tab label="Result" to="/results" />
        </q-tabs>
      </div>
    </q-header>

    <q-page-container class="app-page-container">
      <div class="page-shell">
        <NuxtPage />
      </div>
    </q-page-container>
  </q-layout>
</template>
