import fieldFillerQueue from '@src/shared/utils/fieldFillerQueue'
import { getElement } from '@src/shared/utils/getElements'
import { AshbyBaseInput } from './AshbyBaseInput'

/** Text / email / tel inputs (system Name/Email + custom text fields). */
export class TextInput extends AshbyBaseInput<any> {
  static XPATH = [
    `.//div[contains(@class, 'ashby-application-form-field-entry')]`,
    `[.//input[@type='text' or @type='email' or @type='tel']]`,
  ].join('')
  fieldType = 'TextInput'

  inputElement(): HTMLInputElement {
    return this.element.querySelector(
      `input[type='text'], input[type='email'], input[type='tel']`
    ) as HTMLInputElement
  }

  listenForChanges(): void {
    this.inputElement()?.addEventListener('input', () => {
      this.triggerReactUpdate()
    })
  }

  currentValue() {
    return this.inputElement()?.value
  }

  async fill(): Promise<void> {
    const answers = await this.answer()
    const input = this.inputElement()
    if (!input || answers.length === 0) return
    await fieldFillerQueue.enqueue(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set
      setter?.call(input, answers[0].answer)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
  }
}