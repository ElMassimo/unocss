import type { UnocssPluginContext } from '@unocss/core'
import type { Plugin } from 'vite'
import { pluginName } from './utils'

export function ConfigHMRPlugin(ctx: UnocssPluginContext, instanceName?: string): Plugin | undefined {
  const { ready } = ctx
  const configChangedEvent = instanceName ? `unocss:${instanceName}:config-changed` : 'unocss:config-changed'

  return {
    name: pluginName('config', instanceName),
    async configResolved(config) {
      await ctx.updateRoot(config.root)
    },
    async configureServer(server) {
      const { sources } = await ready

      ctx.uno.config.envMode = 'dev'
      if (!sources.length)
        return

      server.watcher.add(sources)
      server.watcher.on('change', async (p) => {
        if (!sources.includes(p))
          return

        await ctx.reloadConfig()

        server.ws.send({
          type: 'custom',
          event: configChangedEvent,
        })
      })
    },
  }
}
