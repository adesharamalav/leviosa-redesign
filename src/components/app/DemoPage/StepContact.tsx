import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { FieldError, FormField } from '@/components/app/shared/FormField'
import { useLanguage } from '@/context/language/useLanguage'
import { useDemoRequest } from '@/context/demo-request/useDemoRequest'
import { useDemoErrorText } from './useDemoErrorText'

export function StepContact() {
  const { t } = useLanguage()
  const { state, updateField, touchField } = useDemoRequest()
  const errorText = useDemoErrorText()
  const f = t.demo.fields
  const consentError = errorText('consent')

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <FormField id="demo-name" label={f.name.label} error={errorText('name')}>
          {(control) => (
            <Input
              {...control}
              value={state.data.name}
              onChange={(event) => updateField('name', event.target.value)}
              onBlur={() => touchField('name')}
              autoComplete="name"
            />
          )}
        </FormField>
        <FormField id="demo-role" label={f.role.label} error={errorText('role')}>
          {(control) => (
            <Select
              {...control}
              value={state.data.role}
              onChange={(event) => updateField('role', event.target.value)}
              onBlur={() => touchField('role')}
            >
              <option value="" disabled>
                {f.role.placeholder}
              </option>
              {f.role.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          )}
        </FormField>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <FormField id="demo-email" label={f.email.label} error={errorText('email')}>
          {(control) => (
            <Input
              {...control}
              type="email"
              inputMode="email"
              autoComplete="email"
              value={state.data.email}
              onChange={(event) => updateField('email', event.target.value)}
              onBlur={() => touchField('email')}
            />
          )}
        </FormField>
        <FormField
          id="demo-phone"
          label={f.phone.label}
          optionalLabel={f.phone.optional}
          hint={f.phone.hint}
          error={errorText('phone')}
        >
          {(control) => (
            <Input
              {...control}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={state.data.phone}
              onChange={(event) => updateField('phone', event.target.value)}
              onBlur={() => touchField('phone')}
            />
          )}
        </FormField>
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="demo-consent" className="flex cursor-pointer items-start gap-3">
          <input
            id="demo-consent"
            type="checkbox"
            checked={state.data.consent}
            onChange={(event) => updateField('consent', event.target.checked)}
            onBlur={() => touchField('consent')}
            aria-invalid={consentError ? true : undefined}
            aria-describedby={consentError ? 'demo-consent-error' : undefined}
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-primary"
          />
          <span>{f.consent.label}</span>
        </label>
        {consentError && <FieldError id="demo-consent-error">{consentError}</FieldError>}
      </div>
    </div>
  )
}
