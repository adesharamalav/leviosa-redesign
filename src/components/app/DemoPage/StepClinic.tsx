import { Input } from '@/components/ui/input'
import { ChoiceGroup } from '@/components/app/shared/ChoiceGroup'
import { FormField } from '@/components/app/shared/FormField'
import { useLanguage } from '@/context/language/useLanguage'
import { useDemoRequest } from '@/context/demo-request/useDemoRequest'
import { useDemoErrorText } from './useDemoErrorText'

/** Step 1: qualifying questions first (clinic type and size), which matter more to Sales than the contact details. */
export function StepClinic() {
  const { t } = useLanguage()
  const { state, updateField, touchField } = useDemoRequest()
  const errorText = useDemoErrorText()
  const f = t.demo.fields

  return (
    <div className="grid gap-6">
      <FormField id="demo-clinicName" label={f.clinicName.label} error={errorText('clinicName')}>
        {(control) => (
          <Input
            {...control}
            value={state.data.clinicName}
            onChange={(event) => updateField('clinicName', event.target.value)}
            onBlur={() => touchField('clinicName')}
            autoComplete="organization"
          />
        )}
      </FormField>
      <ChoiceGroup
        type="radio"
        appearance="card"
        id="demo-clinicType"
        name="clinicType"
        legend={f.clinicType.label}
        options={f.clinicType.options}
        optionsFor={(copy) => copy.demo.fields.clinicType.options}
        value={state.data.clinicType}
        onChange={(value) => updateField('clinicType', value)}
        onBlur={() => touchField('clinicType')}
        error={errorText('clinicType')}
      />
      <ChoiceGroup
        type="radio"
        appearance="card"
        id="demo-practitioners"
        name="practitioners"
        legend={f.practitioners.label}
        options={f.practitioners.options}
        optionsFor={(copy) => copy.demo.fields.practitioners.options}
        value={state.data.practitioners}
        onChange={(value) => updateField('practitioners', value)}
        onBlur={() => touchField('practitioners')}
        error={errorText('practitioners')}
      />
    </div>
  )
}
