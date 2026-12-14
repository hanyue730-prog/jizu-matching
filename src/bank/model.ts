export type Match = [id: string, name: string, explanation: string]
export interface Question {
  id: number
  title: string
  stem: string
  items: Match[]
  basic: string
  steps: string[]
  table: string[][]
  tip: string
  example: string[]
  errors: string[]
  memory: string
  extra?: string
}
