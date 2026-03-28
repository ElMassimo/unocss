import type { UnocssPluginContext, UserConfigDefaults } from '@unocss/core'
import type { Plugin } from 'vite'
import type { VitePluginConfig } from './types'
import process from 'node:process'
import { createContext } from '#integration/context'
import UnocssInspector from '@unocss/inspector'
import { ConfigHMRPlugin } from './config-hmr'
import { createDevtoolsPlugin } from './devtool'
import { ChunkModeBuildPlugin } from './modes/chunk-build'
import { GlobalModeDevPlugin, GlobalModePlugin } from './modes/global'
import { PerModuleModePlugin } from './modes/per-module'
import { ShadowDomModuleModePlugin } from './modes/shadow-dom'
import { VueScopedPlugin } from './modes/vue-scoped'
import { createTransformerPlugins } from './transformers'

export * from './modes/chunk-build'
export * from './modes/global'
export * from './modes/per-module'
export * from './modes/vue-scoped'
export * from './types'

export { pluginName } from './utils'

export function defineConfig<Theme extends object>(config: VitePluginConfig<Theme>) {
  return config
}

export interface UnocssVitePluginAPI {
  getContext: () => UnocssPluginContext<VitePluginConfig>
  getMode: () => VitePluginConfig['mode']
}

export default function UnocssPlugin<Theme extends object>(
  configOrPath?: VitePluginConfig<Theme> | string,
  defaults: UserConfigDefaults = {},
): Plugin[] {
  const inlineConfig = (configOrPath && typeof configOrPath !== 'string') ? configOrPath : {} as VitePluginConfig<Theme>
  const name = inlineConfig.name

  // Auto-set virtualModulePrefix for named instances to avoid collisions
  if (name && !inlineConfig.virtualModulePrefix) {
    ;(inlineConfig as any).virtualModulePrefix = `__uno_${name}`
  }

  const ctx = createContext<VitePluginConfig>(
    configOrPath as any,
    {
      envMode: process.env.NODE_ENV === 'development' ? 'dev' : 'build',
      ...defaults,
      legacy: typeof configOrPath !== 'string'
        ? (configOrPath?.legacy || { renderModernChunks: true })
        : { renderModernChunks: true },
    },
    [],
    () => {},
    name,
  )
  const mode = inlineConfig.mode ?? 'global'

  const plugins = [
    ConfigHMRPlugin(ctx, name),
    ...createTransformerPlugins(ctx, name),
    ...createDevtoolsPlugin(ctx, inlineConfig, name),
    {
      name: name ? `unocss:${name}:api` : 'unocss:api',
      api: <UnocssVitePluginAPI>{
        getContext: () => ctx,
        getMode: () => mode,
      },
    },
  ]

  if (inlineConfig.inspector !== false)
    plugins.push(UnocssInspector(ctx) as any)

  if (mode === 'per-module') {
    plugins.push(...PerModuleModePlugin(ctx, name))
  }
  else if (mode === 'vue-scoped') {
    plugins.push(VueScopedPlugin(ctx, name))
  }
  // @ts-expect-error alerts users who were already using this mode before it became its own package
  else if (mode === 'svelte-scoped') {
    throw new Error('[unocss] svelte-scoped mode is now its own package, please use @unocss/svelte-scoped according to the docs')
  }
  else if (mode === 'shadow-dom') {
    plugins.push(ShadowDomModuleModePlugin(ctx, name))
  }
  else if (mode === 'global') {
    plugins.push(...GlobalModePlugin(ctx, name))
  }
  else if (mode === 'dist-chunk') {
    plugins.push(
      ChunkModeBuildPlugin(ctx, name),
      ...GlobalModeDevPlugin(ctx, name),
    )
  }
  else {
    throw new Error(`[unocss] unknown mode "${mode}"`)
  }

  return plugins.filter(Boolean) as Plugin[]
}
