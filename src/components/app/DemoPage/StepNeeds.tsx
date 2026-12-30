import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ChoiceGroup } from '@/components/app/shared/ChoiceGroup'
import { FormField } from '@/components/app/shared/FormField'
import { useLanguage } from '@/context/language/useLanguage'
import { useDemoRequest } from '@/context/demo-request/useDemoRequest'
import { useDemoErrorText } from './useDemoErrorText'

export function StepNeeds() {
  const { t } = useLanguage()
  const { state, updateField, touchField } = useDemoRequest()
  const errorText = useDemoErrorText()
  const f = t.demo.fields

  return (
    <div className="grid gap-6">
      <ChoiceGroup
        type="checkbox"
        id="demo-priorities"
        name="priorities"
        legend={f.priorities.label}
        hint={f.priorities.hint}
        options={f.priorities.options}
        optionsFor={(copy) => copy.demo.fields.priorities.options}
        value={state.data.priorities}
        onChange={(value) => updateField('priorities', value)}
        onBlur={() => touchField('priorities')}
        error={errorText('priorities')}
      />
      <FormField id="demo-currentSystem" label={f.currentSystem.label} error={errorText('currentSystem')}>
        {(control) => (
          <Input
            {...control}
            value={state.data.currentSystem}
            placeholder={f.currentSystem.placeholder}
            onChange={(event) => updateField('currentSystem', event.target.value)}
            onBlur={() => touchField('currentSystem')}
          />
        )}
      </FormField>
      <ChoiceGroup
        type="radio"
        id="demo-timeline"
        name="timeline"
        legend={f.timeline.label}
        options={f.timeline.options}
        optionsFor={(copy) => copy.demo.fields.timeline.options}
        value={state.data.timeline}
        onChange={(value) => updateField('timeline', value)}
        onBlur={() => touchField('timeline')}
        error={errorText('timeline')}
      />
      <FormField id="demo-message" label={f.message.label} optionalLabel={f.message.optional}>
        {(control) => (
          <Textarea
            {...control}
            rows={3}
            value={state.data.message}
            onChange={(event) => updateField('message', event.target.value)}
          />
        )}
      </FormField>
    </div>
  )
}
