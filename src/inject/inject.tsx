import { createRoot } from 'react-dom/client'
import React from 'react'

import { RegisterInputs as workday } from './app/services/formFields/workday'
import { RegisterInputs as greenhouse } from './app/services/formFields/greenhouse'
import { RegisterInputs as greenhouseReact } from './app/services/formFields/greenhouseReact'
import { RegisterInputs as ashby } from './app/services/formFields/ashby'
import { FIELD_REGISTRY } from './app/services/formFields/baseFormInput'
import { AiField } from '@src/shared/utils/ai'
import { contentScriptAPI } from './app/services/contentScriptApi'

type InputSetup = (node: Node) => Promise<void>
const inputRegistrars: [string, InputSetup][] = [
  ['myworkdayjobs.com', workday],
  ['myworkdaysite.com', workday],
  ['job-boards.greenhouse.io', greenhouseReact],
  ['boards.greenhouse.io', greenhouse],
  ['boards.eu.greenhouse.io', greenhouse],
  ['ashbyhq.com', ashby],
]
const getRegisterInput = (domain: string): InputSetup => {
  return inputRegistrars.find((site) => {
    return domain.endsWith(site[0])
  })[1]
}

const run = async () => {
  const RegisterInputs = getRegisterInput(window.location.host)
  const observer = new MutationObserver(async (_) => {
    RegisterInputs(document)
  })
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  })
  RegisterInputs(document)
  mountAiButton()
}

/** Collect all discovered fields into AiField descriptors. */
function collectFields(): AiField[] {
  return FIELD_REGISTRY.map((field, index) => ({
    index,
    label: field.fieldName || field.fieldType,
    fieldType: field.fieldType as string,
    path: field.path,
  })).filter((f) => f.fieldType !== 'FileInput')
}

/** Global floating "AI Fill" button. */
function mountAiButton() {
  const existing = document.getElementById('jaf-ai-button')
  if (existing) return
  const rootElement = document.createElement('div')
  rootElement.id = 'jaf-ai-button'
  rootElement.style.cssText =
    'position:fixed;bottom:16px;right:16px;z-index:2147483647;'
  document.body.appendChild(rootElement)
  createRoot(rootElement).render(
    <AiButton
      onClick={async (status) => {
        const fields = collectFields()
        if (fields.length === 0) {
          status('No form fields detected on this page.')
          return
        }
        status(`Asking AI for ${fields.length} fields...`)
        try {
          const res = await contentScriptAPI.send('aiAutofill', fields, 120000)
          if (!res.ok) {
            status(String(res.data?.message || 'AI autofill failed'))
            return
          }
          // trigger a fill on every field that got an answer
          let filled = 0
          const saved = (res.data || []) as { index: number }[]
          const byIndex = new Map(saved.map((s) => [s.index, s]))
          for (const [i, field] of FIELD_REGISTRY.entries()) {
            if (byIndex.has(i)) {
              await field.fill()
              field.triggerReactUpdate()
              filled++
            }
          }
          status(`AI filled ${filled} fields ✓`)
        } catch (err) {
          status(String((err as Error).message || err))
        }
      }}
    />
  )
}

const AiButton: React.FC<{
  onClick: (setStatus: (s: string) => void) => Promise<void>
}> = ({ onClick }) => {
  const [busy, setBusy] = React.useState(false)
  const [status, setStatus] = React.useState<string>('')
  const handle = async () => {
    if (busy) return
    setBusy(true)
    setStatus('')
    try {
      await onClick(setStatus)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '4px',
      }}
    >
      {status && (
        <div
          style={{
            background: '#1b1b1f',
            color: '#fff',
            padding: '4px 10px',
            borderRadius: '6px',
            fontSize: '12px',
            maxWidth: '260px',
            fontFamily: 'sans-serif',
          }}
        >
          {status}
        </div>
      )}
      <button
        onClick={handle}
        disabled={busy}
        title="AI Fill — autofill all form fields from your resume"
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          border: 'none',
          cursor: busy ? 'wait' : 'pointer',
          background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
          color: '#fff',
          fontSize: '22px',
          boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
          fontFamily: 'sans-serif',
        }}
      >
        ✨
      </button>
    </div>
  )
}

/**
 * Prevent the injected script from running until the tab is revealed.
 * For example, when you open multiple tabs at once.
 */
if (!document.hidden) {
  run()
} else {
  const f = () => {
    run()
    document.removeEventListener('visibilitychange', f)
  }
  document.addEventListener('visibilitychange', f)
}