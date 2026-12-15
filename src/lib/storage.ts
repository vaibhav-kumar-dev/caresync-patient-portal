import { useEffect, useState } from 'react'

export const STORAGE_PREFIX = 'caresync:'

export function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeStored<T>(key: string, value: T): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value))
  } catch {
    /* storage full or disabled: the demo keeps working in memory */
  }
}

/** useState that mirrors its value into localStorage. */
export function usePersistentState<T>(key: string, initial: () => T) {
  const [value, setValue] = useState<T>(() => readStored(key, initial()))
  useEffect(() => writeStored(key, value), [key, value])
  return [value, setValue] as const
}
