import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'

export function getConfigDir(configName: string, home?: string): string {
  return join(home ?? homedir(), '.config', configName)
}

function getConfigFile(configName: string, home?: string): string {
  return join(getConfigDir(configName, home), 'config.json')
}

export function loadConfig(configName: string, home?: string): Record<string, unknown> {
  try {
    return JSON.parse(readFileSync(getConfigFile(configName, home), 'utf8'))
  } catch {
    return {}
  }
}

export function saveConfig(configName: string, config: Record<string, unknown>, home?: string): void {
  const dir = getConfigDir(configName, home)
  mkdirSync(dir, { recursive: true })
  writeFileSync(getConfigFile(configName, home), JSON.stringify(config, null, 2) + '\n')
}
