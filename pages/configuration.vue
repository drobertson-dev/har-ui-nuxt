<script setup lang="ts"></script>

<template>
  <q-page padding>
    <q-banner v-if="error" class="mb-4" type="error">
      <template v-slot:action>
        <q-btn color="white" flat label="Close" @click="error = null" />
      </template>
      <strong>Error:</strong> {{ error }}
    </q-banner>

    <div class="d-flex align-center justify-space-between mb-4">
      <h3 class="text-h5">Conversion Options</h3>
      <q-btn
        color="primary"
        prepend-icon="mdi-refresh"
        variant="text"
        @click="resetConfig"
      >
        Reset to defaults
      </q-btn>
    </div>

    <q-card variant="outlined" class="mb-6">
      <q-card-section class="text-subtitle-1 bg-primary text-white">
        URL and Request Handling
      </q-card-section>
      <q-card-section>
        <div class="d-flex flex-wrap">
          <div class="col-12 col-md-6">
            <q-toggle
              v-model="config.forceAllRequestsInSameSpec"
              label="Treat all URLs as same domain"
              hint="Combine all requests regardless of domain"
              color="primary"
              persistent-hint
            />

            <q-toggle
              v-model="config.addServersToPaths"
              label="Add servers to paths"
              hint="Add servers entry to each path object"
              color="primary"
              persistent-hint
            />

            <q-toggle
              v-model="config.attemptToParameterizeUrl"
              label="Parameterize URLs"
              hint="Convert dynamic URL segments to parameters"
              color="primary"
              persistent-hint
            />
          </div>

          <div class="col-12 col-md-6">
            <q-toggle
              v-model="config.relaxedMethods"
              label="Allow non-standard HTTP methods"
              hint="Support custom HTTP methods"
              color="primary"
              persistent-hint
            />

            <q-toggle
              v-model="config.dropPathsWithoutSuccessfulResponse"
              label="Drop paths without success response"
              hint="Exclude paths without 2xx responses"
              color="primary"
              persistent-hint
            />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <q-card variant="outlined" class="mb-6">
      <q-card-section class="text-subtitle-1 bg-primary text-white">
        Content and Headers
      </q-card-section>
      <q-card-section>
        <div class="q-row">
          <div class="col-12 col-md-6">
            <q-toggle
              v-model="config.guessAuthenticationHeaders"
              label="Guess authentication headers"
              hint="Attempt to identify common auth headers"
              color="primary"
              persistent-hint
            />

            <q-toggle
              v-model="config.filterStandardHeaders"
              label="Filter standard headers"
              hint="Remove standard headers from parameter list"
              color="primary"
              persistent-hint
            />

            <q-toggle
              v-model="config.securityHeaders"
              label="Include security headers"
              hint="Add known security headers to OpenAPI spec"
              color="primary"
              persistent-hint
            />
          </div>

          <div class="col-12 col-md-6">
            <q-toggle
              v-model="config.relaxedContentTypeJsonParse"
              label="Relax JSON content type parsing"
              hint="Parse non-JSON responses as JSON when possible"
              color="primary"
              persistent-hint
            />

            <q-toggle
              v-model="config.logErrors"
              label="Log errors to console"
              hint="Output conversion errors to browser console"
              color="primary"
              persistent-hint
            />

            <q-input
              type="text"
              v-model="statusCodesToIgnore"
              label="Ignore response bodies for status codes"
              hint="Comma-separated list of status codes (e.g. 204,304)"
              variant="outlined"
              density="comfortable"
              color="primary"
              persistent-hint
            />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <q-card variant="outlined" class="pa-6 text-center">
      <q-card-actions class="justify-center">
        <q-btn
          color="primary"
          size="large"
          :loading="loading"
          :disabled="!isFileLoaded || serverStatus !== 'online'"
          @click="handleConvert"
          prepend-icon="mdi-code-json"
          block
        >
          Convert HAR to OpenAPI
        </q-btn>
      </q-card-actions>
    </q-card>
  </q-page>
</template>

<style scoped></style>
