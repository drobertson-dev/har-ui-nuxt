declare module 'har-to-openapi' {
  export interface HarToOpenApiConfig {
    forceAllRequestsInSameSpec?: boolean
    addServersToPaths?: boolean
    guessAuthenticationHeaders?: boolean
    ignoreBodiesForStatusCodes?: number[]
    relaxedMethods?: boolean
    relaxedContentTypeJsonParse?: boolean
    tags?: Array<{
      name: string
      match: string | RegExp | ((url: string) => boolean)
    }>
    mimeTypes?: string[]
    securityHeaders?: boolean
    filterStandardHeaders?: boolean
    logErrors?: boolean
    urlFilter?: string | RegExp | ((url: string) => boolean)
    attemptToParameterizeUrl?: boolean
    dropPathsWithoutSuccessfulResponse?: boolean
  }

  export function convertHarToOpenApi(
    harData: any,
    config?: HarToOpenApiConfig
  ): Promise<any>
}
