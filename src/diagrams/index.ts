import { memDiagrams } from './memory.ts'
import { cpuDiagrams } from './processor.ts'
import { busDiagrams } from './bus.ts'
export const diagrams: Record<string, string> = { ...memDiagrams, ...cpuDiagrams, ...busDiagrams }
