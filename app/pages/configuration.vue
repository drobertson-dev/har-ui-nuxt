<script lang="ts" setup>
const { updateConfig, convert } = useHarToOpenApi('/api/convert')
const harState = useHarState()
const config = useHarConfig()

// Extract values reactively from harState
const file = computed(() => harState.value.file)
const error = computed(() => harState.value.error)
const loading = computed(() => harState.value.loading)

// Convert array to comma-separated string and back
const statusCodesToIgnore = ref(config.value.ignoreBodiesForStatusCodes.join(','))

// Update the config when the string changes
watch(statusCodesToIgnore, (newVal) => {
  const codes = newVal
    .split(',')
    .map((code) => parseInt(code.trim()))
    .filter((code) => !isNaN(code))
  updateConfig({ ignoreBodiesForStatusCodes: codes })
})

const resetConfig = () => {
  updateConfig({
    forceAllRequestsInSameSpec: true,
    addServersToPaths: true,
    guessAuthenticationHeaders: true,
    ignoreBodiesForStatusCodes: [204, 304],
    relaxedMethods: false,
    relaxedContentTypeJsonParse: true,
    filterStandardHeaders: true,
    logErrors: true,
    attemptToParameterizeUrl: true,
    dropPathsWithoutSuccessfulResponse: false,
    securityHeaders: [],
  })
  // Update the status codes string
  statusCodesToIgnore.value = '204,304'
}

const isFileLoaded = computed(() => !!file.value)

const handleConvert = () => {
  convert()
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

    <section class="section-card q-mb-xl">
      <header class="section-card__header">
        <div>
          <div class="text-subtitle2">Fine-tune your conversion</div>
          <div class="text-caption text-white q-mt-xs">
            Choose how requests are grouped and how content is interpreted before exporting.
          </div>
        </div>

        <q-chip v-if="file" class="q-pa-sm" color="white" outline size="sm" text-color="primary">
          {{ file?.name }}
        </q-chip>
      </header>

      <div class="section-card__body">
        <div class="callout q-mb-lg">
          <div class="callout__icon">
            <q-icon name="mdi-cog-outline" size="20px" />
          </div>
          <div>
            <div class="text-body1 text-weight-medium q-mb-xs">Smart defaults ready to go</div>
            <p class="helper-text q-mb-none">
              We start from sensible defaults for most APIs. Tweak what's below or reset anytime.
            </p>
          </div>
        </div>

        <div class="result-actions">
          <q-btn
            :disabled="!isFileLoaded"
            :loading="loading"
            color="primary"
            icon="mdi-code-json"
            label="Convert HAR to OpenAPI"
            size="md"
            @click="handleConvert"
          />
          <q-btn
            color="primary"
            flat
            icon="mdi-refresh"
            label="Reset to defaults"
            size="md"
            @click="resetConfig"
          />
        </div>

        <p v-if="!isFileLoaded" class="helper-text q-mt-md q-mb-none">
          Upload a HAR file first to enable conversion.
        </p>
      </div>
    </section>

    <section class="section-card q-mb-xl">
      <header class="section-card__header">
        <span>URL &amp; Request Handling</span>
      </header>
      <div class="section-card__body">
        <q-list class="settings-list" separator>
          <q-item tag="label" class="settings-list__item">
            <q-item-section>
              <q-item-label>Keep everything in one spec</q-item-label>
              <q-item-label caption>
                Treat all requests as belonging to the same API when creating the document.
              </q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-toggle v-model="config.forceAllRequestsInSameSpec" color="primary" />
            </q-item-section>
          </q-item>

          <q-item tag="label" class="settings-list__item">
            <q-item-section>
              <q-item-label>Add servers to each path</q-item-label>
              <q-item-label caption>
                Include the detected origin as a `servers` entry for every generated path.
              </q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-toggle v-model="config.addServersToPaths" color="primary" />
            </q-item-section>
          </q-item>

          <q-item tag="label" class="settings-list__item">
            <q-item-section>
              <q-item-label>Parameterize URLs</q-item-label>
              <q-item-label caption>
                Replace dynamic segments and query strings with path/parameter variables.
              </q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-toggle v-model="config.attemptToParameterizeUrl" color="primary" />
            </q-item-section>
          </q-item>

          <q-item tag="label" class="settings-list__item">
            <q-item-section>
              <q-item-label>Relax HTTP methods</q-item-label>
              <q-item-label caption>
                Allow uncommon verbs (e.g. `PURGE`, `REPORT`) in the generated spec.
              </q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-toggle v-model="config.relaxedMethods" color="primary" />
            </q-item-section>
          </q-item>

          <q-item tag="label" class="settings-list__item">
            <q-item-section>
              <q-item-label>Drop failed paths</q-item-label>
              <q-item-label caption>
                Skip endpoints without at least one successful response when building operations.
              </q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-toggle v-model="config.dropPathsWithoutSuccessfulResponse" color="primary" />
            </q-item-section>
          </q-item>
        </q-list>
      </div>
    </section>

    <section class="section-card">
      <header class="section-card__header">
        <span>Content &amp; Headers</span>
      </header>
      <div class="section-card__body">
        <div class="configuration-grid">
          <q-list class="settings-list" separator>
            <q-item tag="label" class="settings-list__item">
              <q-item-section>
                <q-item-label>Guess auth headers</q-item-label>
                <q-item-label caption
                  >Promote likely authentication headers into security schemes.</q-item-label
                >
              </q-item-section>
              <q-item-section side>
                <q-toggle v-model="config.guessAuthenticationHeaders" color="primary" />
              </q-item-section>
            </q-item>

            <q-item tag="label" class="settings-list__item">
              <q-item-section>
                <q-item-label>Filter standard headers</q-item-label>
                <q-item-label caption
                  >Omit headers like `User-Agent` or `Accept` that are rarely helpful.</q-item-label
                >
              </q-item-section>
              <q-item-section side>
                <q-toggle v-model="config.filterStandardHeaders" color="primary" />
              </q-item-section>
            </q-item>

            <q-item tag="label" class="settings-list__item">
              <q-item-section>
                <q-item-label>Include security headers</q-item-label>
                <q-item-label caption
                  >Add a `securitySchemes` section when common headers are found.</q-item-label
                >
              </q-item-section>
              <q-item-section side>
                <q-toggle v-model="config.securityHeaders" color="primary" />
              </q-item-section>
            </q-item>
          </q-list>

          <div class="settings-side">
            <q-list class="settings-list" separator>
              <q-item tag="label" class="settings-list__item">
                <q-item-section>
                  <q-item-label>Relax JSON parsing</q-item-label>
                  <q-item-label caption
                    >Accept JSON bodies even if the content type header is a little
                    off.</q-item-label
                  >
                </q-item-section>
                <q-item-section side>
                  <q-toggle v-model="config.relaxedContentTypeJsonParse" color="primary" />
                </q-item-section>
              </q-item>

              <q-item tag="label" class="settings-list__item">
                <q-item-section>
                  <q-item-label>Log conversion errors</q-item-label>
                  <q-item-label caption
                    >Output encountered issues to the browser console while
                    converting.</q-item-label
                  >
                </q-item-section>
                <q-item-section side>
                  <q-toggle v-model="config.logErrors" color="primary" />
                </q-item-section>
              </q-item>
            </q-list>

            <q-input
              v-model="statusCodesToIgnore"
              class="q-mt-lg"
              label="Ignore bodies for status codes"
              placeholder="204,304"
              type="text"
            />
            <p class="helper-text q-mt-sm q-mb-none">
              Separate multiple values with commas. These responses will keep their metadata but
              omit payload samples.
            </p>
          </div>
        </div>
      </div>
    </section>
  </q-page>
</template>

<style scoped>
.settings-side {
  display: flex;
  flex-direction: column;
}

@media (max-width: 899px) {
  .settings-side {
    margin-top: 16px;
  }
}
</style>
