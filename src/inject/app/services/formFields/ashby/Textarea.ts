import fieldFillerQueue from '@src/shared/utils/fieldFillerQueue'
import { AshbyBaseInput } from './AshbyBaseInput'

/** Textarea fields (e.g. 'Why do you want to work here?'). */
export class Textarea extends AshbyBaseInput<any> {
  static XPATH = [
    `.//div[contains(@class, 'ashby-application-form-field-entry')]`,
    `[.//textarea]`,
  ].join('')
  fieldType = 'Textarea'

  inputElement(): HTMLTextAreaElement {
    return this.element.querySelector('textarea') as HTMLTextAreaElement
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
        window.HTMLTextAreaElement.prototype,
        'value'
      )?.set
      setter?.call(input, answers[0].answer)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
  }
}