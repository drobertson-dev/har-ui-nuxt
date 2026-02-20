import { generateSpec } from 'har-to-openapi'
import { z } from 'zod'

const configSchema = z.object({
  forceAllRequestsInSameSpec: z.boolean().optional(),
  addServersToPaths: z.boolean().optional(),
  guessAuthenticationHeaders: z.boolean().optional(),
  ignoreBodiesForStatusCodes: z.array(z.number()).optional(),
  relaxedMethods: z.boolean().optional(),
  relaxedContentTypeJsonParse: z.boolean().optional(),
  filterStandardHeaders: z.boolean().optional(),
  logErrors: z.boolean().optional(),
  attemptToParameterizeUrl: z.boolean().optional(),
  dropPathsWithoutSuccessfulResponse: z.boolean().optional(),
  securityHeaders: z.array(z.string()).optional(),
})
const harSchema = z.object({
  log: z
    .object({
      entries: z.array(z.any()).optional(),
      pages: z.array(z.any()).optional(),
    })
    .optional(),
})

const HarToOpenApiSchema = z.object({
  config: configSchema,
  har: harSchema,
})

export default defineEventHandler(async (event) => {
  const bodyResult = await readValidatedBody(event, HarToOpenApiSchema.safeParse)
  if (!bodyResult.success) {
    return {
      success: false,
      error: bodyResult.error,
      data: null,
    }
  }
  const { config, har } = bodyResult.data
  const openapi = await generateSpec(har, config)
  const { spec, yamlSpec } = openapi
  return {
    success: true,
    error: null,
    data: {
      spec,
      yamlSpec,
    },
  }
})
