import { FieldPath } from './types'

export type AiField = {
  index: number
  label: string
  fieldType: string
  path: FieldPath
}

export type AiAnswer = {
  index: number
  answer: string | null
}

export type AiSettings = {
  apiBase: string
  apiKey: string
  model: string
  resumeText: string
}

export const DEFAULT_AI_SETTINGS: AiSettings = {
  apiBase: 'https://freeinference.org/v1/chat/completions',
  apiKey: '',
  model: 'deepseek-v4-flash',
  resumeText: '',
}

export function buildAiPrompt(resumeText: string, fields: AiField[]): {
  system: string
  user: string
} {
  const fieldList = fields
    .map(
      (f) =>
        `{"index": ${f.index}, "label": ${JSON.stringify(f.label)}, "fieldType": "${f.fieldType}"}`
    )
    .join(',\n')
  return {
    system:
      'You fill job application forms from a resume. Given the resume text and a list of form fields, ' +
      'return ONLY valid JSON with answers drawn strictly from the resume. ' +
      'For fields the resume does not answer, set "answer": null. ' +
      'Never invent facts. Keep values exactly as written in the resume (name, email, URLs). ' +
      'Read the field label carefully to match it to the right resume detail.',
    user: `RESUME TEXT:\n"""\n${resumeText}\n"""\n\nFORM FIELDS:\n[${fieldList}]\n\nReturn JSON: {"answers": [{"index": 0, "answer": "value or null"}, ...]}`,
  }
}

export function parseAiResponse(text: string): AiAnswer[] {
  const cleaned = text
    .replace(/```json/g, '')
    .replace(/```/g, '')
    .trim()
  try {
    const parsed = JSON.parse(cleaned)
    const answers = parsed.answers ?? parsed
    if (!Array.isArray(answers)) return []
    return answers
      .filter((a: any) => a && typeof a.index === 'number')
      .map((a: any) => ({ index: a.index, answer: a.answer ?? null }))
  } catch {
    // last resort: try to find the first {...} block
    const m = cleaned.match(/\{[\s\S]*\}/)
    if (!m) return []
    try {
      return parseAiResponse(m[0])
    } catch {
      return []
    }
  }
}