/**
 * Generate a namespaced Vite plugin name.
 * When `instanceName` is provided, produces `unocss:${instanceName}:${base}`.
 * Otherwise, produces `unocss:${base}`.
 */
export function pluginName(base: string, instanceName?: string): string {
  return instanceName ? `unocss:${instanceName}:${base}` : `unocss:${base}`
}
