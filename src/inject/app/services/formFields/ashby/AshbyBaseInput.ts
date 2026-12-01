import { getElement } from '@src/shared/utils/getElements'
import { createRoot } from 'react-dom/client'
import { BaseFormInput } from '../baseFormInput'

export const ASHBY_ROOT = `.//div[contains(@class, 'ashby-application-form-field-entry')]`

/** Base class for Ashby fields. */
export abstract class AshbyBaseInput<AnswerType> extends BaseFormInput<AnswerType> {
  inputDisplayElement(): HTMLElement {
    return this.element
  }

  get labelElement(): HTMLElement {
    return getElement(this.element, `.//label`)
  }

  get fieldName(): string {
    const label = this.labelElement?.innerText?.trim()
    return label || this.element.getAttribute('aria-label') || ''
  }

  get section(): string {
    const sectionContainer = getElement(
      this.element,
      `ancestor::div[contains(@class, 'ashby-application-form-section-container')]`
    )
    const header = getElement(sectionContainer, `./div[1]`)
    return header?.innerText?.trim() || ''
  }

  currentValue(): any {
    return ''
  }

  /**
   * Attach widget between label and field (mirrors greenhouse jaf-widget).
   */
  attachReactApp(app: React.ReactNode, inputContainer: HTMLElement) {
    const rootElement = document.createElement('div')
    rootElement.classList.add('jaf-widget')
    const displayElement = this.inputDisplayElement()
    if (displayElement) {
      displayElement.parentElement?.insertBefore(rootElement, displayElement)
      createRoot(rootElement).render(app)
    }
  }
}