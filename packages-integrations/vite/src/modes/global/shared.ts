export const VIRTUAL_ENTRY_DEFAULT = '/__unocss_entry.css'

export function getEntryNotFoundMessage(instanceName?: string): string {
  if (instanceName) {
    return `[unocss:${instanceName}] Entry module not found. Did you add \`import 'uno:${instanceName}.css'\` in your main entry?`
  }
  return '[unocss] Entry module not found. Did you add `import \'uno.css\'` in your main entry?'
}
