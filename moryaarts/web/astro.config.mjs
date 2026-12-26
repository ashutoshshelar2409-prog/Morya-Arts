import {defineConfig} from 'astro/config'
import {loadEnv} from 'vite'
import sanity from '@sanity/astro'

const env = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '')

const projectId = env.PUBLIC_SANITY_PROJECT_ID || process.env.PUBLIC_SANITY_PROJECT_ID || ''
const dataset = env.PUBLIC_SANITY_DATASET || process.env.PUBLIC_SANITY_DATASET || 'production'
const apiVersion = env.PUBLIC_SANITY_API_VERSION || process.env.PUBLIC_SANITY_API_VERSION || '2026-03-01'
const siteUrl = env.SITE_URL || process.env.SITE_URL || 'https://moryaarts.pages.dev'

const hasValidSanityProject = Boolean(projectId && projectId !== 'your-project-id')

export default defineConfig({
  output: 'static',
  site: siteUrl,
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'hover',
  },
  integrations: hasValidSanityProject
    ? [
        sanity({
          projectId,
          dataset,
          apiVersion,
          useCdn: false,
        }),
      ]
    : [],
})
