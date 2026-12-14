import { memory } from './memory.ts'
import { processor } from './processor.ts'
import { address } from './address.ts'
import { bus } from './bus.ts'
export const bank = [...memory, ...processor, ...address, ...bus]
export type { Question, Match } from './model.ts'
