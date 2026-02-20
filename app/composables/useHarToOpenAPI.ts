/**
 * Full set of har-to-openapi options.
 * Adjust types if you add more options.
 */
interface HarToOpenApiOptions {
  forceAllRequestsInSameSpec: boolean
  addServersToPaths: boolean
  guessAuthenticationHeaders: boolean
  ignoreBodiesForStatusCodes: number[]
  relaxedMethods: boolean
  relaxedContentTypeJsonParse: boolean
  filterStandardHeaders: boolean
  logErrors: boolean
  attemptToParameterizeUrl: boolean
  dropPathsWithoutSuccessfulResponse: boolean
  securityHeaders: string[]
}

/** Incoming overrides and callbacks */
export interface UseHarOptions {
  initialConfig?: Partial<HarToOpenApiOptions>
  autoConvert?: boolean
  onResult?: (openapi: string) => void
  onError?: (error: Error) => void
}

export const useHarState = () =>
  useState('harState', () => ({
    file: null as File | null,
    loading: false,
    error: null as Error | null,
    result: null as { [x: string]: never } | null,
    step: 'upload' as 'upload' | 'config' | 'results',
  }))

export const useHarConfig = () =>
  useState('harConfig', () => ({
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
  }))

/**
 * Composable to handle the entire flow of:
 * - Uploading a HAR file
 * - Configuring the har-to-openapi options
 * - Converting the HAR file to OpenAPI
 * - Displaying the result
 *
 * @param endpoint The URL to send the HAR file and config to, for conversion
 * @param _options
 * - `initialConfig`: An object with default values for the config
 * - `autoConvert`: Whether to send the request automatically when the file is set
 * - `onResult`: A callback with the OpenAPI spec as a string
 * - `onError`: A callback with an Error object
 *
 * @returns An object with the following properties:
 * - `file`: The currently uploaded HAR file
 * - `loading`: Whether the conversion is in progress
 * - `error`: The error that occurred during conversion
 * - `config`: The current config object
 * - `result`: The OpenAPI spec as a string
 * - `step`: The current step in the flow (upload, config, results)
 * - `setFile`: Set the HAR file and navigate to config
 * - `updateConfig`: Merge partial config updates
 * - `convert`: Send HAR + config as multipart/form-data, parse response
 * - `next`: Navigate to the next page based on the current step
 * - `prev`: Navigate to the previous page
 * - `copyResult`: Copy the OpenAPI spec to the clipboard
 * - `downloadResult`: Download the OpenAPI spec as a file
 */
export function useHarToOpenApi(endpoint: string | (() => string), _options: UseHarOptions = {}) {
  const options = reactive({
    initialConfig: {} as Partial<HarToOpenApiOptions>,
    autoConvert: false,
    onResult: undefined as UseHarOptions['onResult'],
    onError: undefined as UseHarOptions['onError'],
    ..._options,
  })

  const harState = useHarState()
  const harConfig = useHarConfig()

  onMounted(() => {
    if (Object.keys(options.initialConfig).length > 0) {
      Object.assign(harConfig.value, options.initialConfig)
    }
  })

  /**
   * Set the HAR file to be converted. If the autoConvert option is enabled,
   * automatically navigate to the configuration page and start the conversion.
   * @param file The HAR file to be converted
   */
  const setFile = (file: File) => {
    harState.value.file = file
    harState.value.error = null
    harState.value.step = 'config'
    navigateTo('/configuration')
    if (options.autoConvert) {
      convert()
    }
  }

  /**
   * Updates the current configuration with the given values.
   * @param partial Partial {@link HarToOpenApiOptions} object with the values to update.
   */
  const updateConfig = (partial: Partial<HarToOpenApiOptions>) => {
    Object.assign(harConfig.value, partial)
  }

  /**
   * Starts the conversion process of the uploaded HAR file, using the current
   * configuration. If the conversion succeeds, navigates to the results page.
   * If the conversion fails, sets the error and calls the onError callback if
   * provided.
   */
  const convert = async () => {
    if (!harState.value.file) {
      harState.value.error = new Error('No HAR file provided')
      return
    }
    harState.value.loading = true
    harState.value.error = null

    try {
      // Read and parse the HAR file as JSON
      const text = await harState.value.file.text()
      let harJson: unknown
      try {
        harJson = JSON.parse(text)
      } catch (parseErr) {
        throw new Error('Failed to parse HAR file – please ensure it is valid JSON')
      }

      // Build JSON payload instead of multipart/form-data
      const payload = {
        har: harJson,
        config: harConfig.value,
      }

      const response = await $fetch(typeof endpoint === 'function' ? endpoint() : endpoint, {
        method: 'POST',
        body: payload,
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const { data, error: err, success } = response as any
      if (!success || !data) {
        console.error('Conversion error:', err)
        harState.value.error = err ?? new Error('Unknown conversion error')
        return
      }
      harState.value.result = data
      harState.value.step = 'results'

      // Call the onResult callback if provided
      if (options.onResult) {
        options.onResult(JSON.stringify(data, null, 2))
      }

      await navigateTo('/results')
    } catch (err: any) {
      harState.value.error = err
      options.onError?.(err)
    } finally {
      harState.value.loading = false
    }
  }

  /**
   * Navigate to the next step in the wizard.
   *
   * If the current step is 'upload', navigates to the 'config' step.
   * If the current step is 'config', navigates to the 'results' step.
   */
  const next = async () => {
    if (harState.value.step === 'upload') {
      harState.value.step = 'config'
      await navigateTo('/configuration')
    } else if (harState.value.step === 'config') {
      harState.value.step = 'results'
      await navigateTo('/results')
    }
  }

  /**
   * Navigate to the previous step in the wizard.
   *
   * If the current step is 'results', navigates to the 'config' step.
   * If the current step is 'config', navigates to the 'upload' step.
   */
  const prev = async () => {
    if (harState.value.step === 'results') {
      harState.value.step = 'config'
      await navigateTo('/configuration')
    } else if (harState.value.step === 'config') {
      harState.value.step = 'upload'
      await navigateTo('/')
    }
  }

  /** Copy result to clipboard */
  const { copy } = useClipboard()

  /**
   * Copy the OpenAPI result to the clipboard as a JSON string.
   * Only works if the `result` ref is populated.
   * @async
   */
  const copyResult = async () => {
    if (!harState.value.result) return
    await copy(JSON.stringify(harState.value.result, null, 2))
  }

  /**
   * Download the OpenAPI result as a JSON file.
   * If the `result` ref is not populated, does nothing.
   * @param {string} [filename='openapi.json'] The filename to use when downloading the file.
   */
  const downloadResult = (filename = 'openapi.json') => {
    if (!harState.value.result) return
    const json = JSON.stringify(harState.value.result, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
  }

  /** Public API */
  return {
    // Expose the reactive state
    file: computed(() => harState.value.file),
    loading: computed(() => harState.value.loading),
    error: computed(() => harState.value.error),
    config: computed(() => harConfig.value),
    result: computed(() => harState.value.result),
    step: computed(() => harState.value.step),

    // Methods
    setFile,
    updateConfig,
    convert,
    next,
    prev,
    copyResult,
    downloadResult,
  }
}
