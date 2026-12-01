import fieldFillerQueue from '@src/shared/utils/fieldFillerQueue'
import { AshbyBaseInput } from './AshbyBaseInput'

/** Checkbox fields (e.g. 'I agree', eligibility questions). */
export class Checkbox extends AshbyBaseInput<any> {
  static XPATH = [
    `.//div[contains(@class, 'ashby-application-form-field-entry')]`,
    `[.//input[@type='checkbox']]`,
  ].join('')
  fieldType = 'Checkbox'

  inputElement(): HTMLInputElement {
    return this.element.querySelector(
      `input[type='checkbox']`
    ) as HTMLInputElement
  }

  listenForChanges(): void {
    this.inputElement()?.addEventListener('change', () => {
      this.triggerReactUpdate()
    })
  }

  currentValue() {
    return this.inputElement()?.checked
  }

  async fill(): Promise<void> {
    const answers = await this.answer()
    const input = this.inputElement()
    if (!input || answers.length === 0) return
    await fieldFillerQueue.enqueue(async () => {
      const wanted = ['yes', 'true', '1', 'y', 'on'].indexOf(
        String(answers[0].answer).trim().toLowerCase()
      ) !== -1
      if (input.checked !== wanted) {
        input.click()
      }
    })
  }
}