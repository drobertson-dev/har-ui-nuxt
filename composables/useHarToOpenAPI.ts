import type { Ref } from 'vue'
import { navigateTo } from '#app'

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
  securityHeaders: boolean
}

/** Incoming overrides and callbacks */
export interface UseHarOptions {
  initialConfig?: Partial<HarToOpenApiOptions>
  autoConvert?: boolean
  onResult?: (openapi: string) => void
  onError?: (error: Error) => void
}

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
export function useHarToOpenApi(
  endpoint: string,
  _options: UseHarOptions = {}
) {
  const options = reactive({
    initialConfig: {} as Partial<HarToOpenApiOptions>,
    autoConvert: false,
    onResult: undefined as UseHarOptions['onResult'],
    onError: undefined as UseHarOptions['onError'],
    ..._options,
  })

  const defaultConfig: HarToOpenApiOptions = {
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
    securityHeaders: true,
  }

  /** Reactive config object */
  const config = reactive({ ...defaultConfig, ...options.initialConfig })

  /** Core state */
  const fileRef = ref<File | null>(null)
  const loading = ref(false)
  const error = ref<Error | null>(null)
  const result = ref<{ [x: string]: never } | null>(null)
  const step = ref<'upload' | 'config' | 'results'>('upload')

  /**
   * Set the HAR file to be converted. If the autoConvert option is enabled,
   * automatically navigate to the configuration page and start the conversion.
   * @param file The HAR file to be converted
   */
  const setFile = (file: File) => {
    fileRef.value = file
    error.value = null
    step.value = 'config'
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
    Object.assign(config, partial)
  }

  /**
   * Starts the conversion process of the uploaded HAR file, using the current
   * configuration. If the conversion succeeds, navigates to the results page.
   * If the conversion fails, sets the error and calls the onError callback if
   * provided.
   */
  const convert = async () => {
    if (!fileRef.value) {
      error.value = new Error('No HAR file provided')
      return
    }
    loading.value = true
    error.value = null

    try {
      const form = new FormData()
      form.append('har', fileRef.value)
      form.append('config', JSON.stringify(config))

      const response = await $fetch((endpoint = '/api/convert'), {
        method: 'POST',
        body: form,
      })

      const { data, error: err, success } = response
      if (!success && data === null) {
        console.error('Conversion error:', err)
        error.value = err
        return
      }
      result.value = data
      step.value = 'results'
      await navigateTo('/results')
    } catch (err: any) {
      error.value = err
      options.onError?.(err)
    } finally {
      loading.value = false
    }
  }

  /**
   * Navigate to the next step in the wizard.
   *
   * If the current step is 'upload', navigates to the 'config' step.
   * If the current step is 'config', navigates to the 'results' step.
   */
  const next = () => {
    if (step.value === 'upload') {
      step.value = 'config'
      navigateTo('/configuration')
    } else if (step.value === 'config') {
      step.value = 'results'
      navigateTo('/results')
    }
  }

  /**
   * Navigate to the previous step in the wizard.
   *
   * If the current step is 'results', navigates to the 'config' step.
   * If the current step is 'config', navigates to the 'upload' step.
   */
  const prev = async () => {
    if (step.value === 'results') {
      step.value = 'config'
      await navigateTo('/configuration')
    } else if (step.value === 'config') {
      step.value = 'upload'
      await navigateTo('/')
    }
  }

  /** Copy result to clipboard */
  const { text, copy, copied, isSupported } = useClipboard(
    JSON.stringify(result.value, null, 2)
  )

  /**
   * Copy the OpenAPI result to the clipboard as a JSON string.
   * Only works if the `result` ref is populated.
   * @async
   */
  const copyResult = async () => {
    if (!result.value) return
    await copy(JSON.stringify(result.value, null, 2))
  }

  /**
   * Download the OpenAPI result as a JSON file.
   * If the `result` ref is not populated, does nothing.
   * @param {string} [filename='openapi.json'] The filename to use when downloading the file.
   */
  const downloadResult = (filename = 'openapi.json') => {
    if (!result.value) return
    const blob = new Blob([result.value], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
  }

  /** Public API */
  return {
    file: readonly(fileRef) as Ref<File | null>,
    loading: readonly(loading),
    error: readonly(error),
    config: readonly(config) as Readonly<HarToOpenApiOptions>,
    result: readonly(result) as Ref<string | null>,
    step: readonly(step),

    setFile,
    updateConfig,
    convert,
    next,
    prev,
    copyResult,
    downloadResult,
  }
}
