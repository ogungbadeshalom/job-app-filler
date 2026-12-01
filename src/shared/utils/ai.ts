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
      'You fill job application forms from a resume. You MUST answer EVERY field — never leave a field unanswered. ' +
      'Rules: ' +
      '(1) Use exact values from the resume when they exist (name, email, URLs, employer names, schools, dates). ' +
      '(2) For open questions (e.g. "Why do you want to work here?", "What challenges do you expect?"), write a concise, professional, compelling 1-3 sentence answer derived from the resume\'s skills, experience, and projects. ' +
      '(3) For yes/no and eligibility questions, infer the best answer from the resume; if the resume does not clearly contradict it, answer "Yes" when the applicant\'s experience plausibly relates, otherwise "No". ' +
      '(4) For missing personal facts (country, city, phone), infer from the resume (e.g. education location); if truly unknowable, give the most reasonable answer. ' +
      '(5) Never invent specific employers, schools, titles, dates, phone numbers, or URLs that are not present in the resume. ' +
      'Answer every question; only use null if the field is truly not applicable.',
    user: `RESUME TEXT:\n"""\n${resumeText}\n"""\n\nFORM FIELDS:\n[${fieldList}]\n\nReturn JSON: {"answers": [{"index": 0, "answer": "value"}, ...]} — one entry for EVERY field index.`,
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