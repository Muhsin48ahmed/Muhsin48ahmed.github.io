import { PaperPlaneTiltIcon } from '@phosphor-icons/react/dist/csr/PaperPlaneTilt'
import { useId, useState, type FormEvent } from 'react'
import {
  buildMailto,
  submitContact,
  validateContact,
  type ContactErrors,
  type ContactFields,
} from './contactFormLogic'

type Status = 'idle' | 'sending' | 'sent' | 'error'

const EMPTY: ContactFields = { name: '', email: '', message: '' }

interface ContactFormProps {
  onSent?: () => void
  to: string
  /** Formspree form ID; when empty the form opens an email draft instead. */
  formId: string
}

export function ContactForm({ to, formId, onSent }: ContactFormProps) {
  const id = useId()
  const [fields, setFields] = useState(EMPTY)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [failure, setFailure] = useState('')

  const update = (key: keyof ContactFields) => (e: { target: { value: string } }) =>
    setFields((f) => ({ ...f, [key]: e.target.value }))

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const found = validateContact(fields)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    if (!formId) {
      window.location.assign(buildMailto(to, fields))
      return
    }
    setStatus('sending')
    try {
      await submitContact(formId, fields)
      setStatus('sent')
      onSent?.()
      setFields(EMPTY)
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'Something went wrong.')
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <p className="panel p-6 text-body">
        <span className="font-display text-xl font-bold text-type">Thanks — message received.</span>
        <br />
        I’ll get back to you at the address you gave.
      </p>
    )
  }

  const field = (key: keyof ContactFields, label: string, input: React.ReactNode) => (
    <div>
      <label htmlFor={`${id}-${key}`} className="mb-2 block text-sm font-medium text-body">
        {label}
      </label>
      {input}
      {errors[key] && (
        <p role="alert" className="mt-1 text-xs text-rose">
          {errors[key]}
        </p>
      )}
    </div>
  )
  const inputClass =
    'w-full border-b border-line bg-transparent px-0 py-3 text-sm text-type placeholder:text-dim focus:border-accent-light focus:outline-none'

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {field(
          'name',
          'Name',
          <input
            id={`${id}-name`}
            value={fields.name}
            onChange={update('name')}
            className={inputClass}
            autoComplete="name"
          />,
        )}
        {field(
          'email',
          'Email',
          <input
            id={`${id}-email`}
            type="email"
            value={fields.email}
            onChange={update('email')}
            className={inputClass}
            autoComplete="email"
          />,
        )}
      </div>
      {field(
        'message',
        'Message',
        <textarea
          id={`${id}-message`}
          rows={4}
          value={fields.message}
          onChange={update('message')}
          className={inputClass}
        />,
      )}
      {status === 'error' && (
        <p role="alert" className="text-xs text-rose">
          {failure}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          data-magnetic
          disabled={status === 'sending'}
          className="action-button primary disabled:opacity-60"
        >
          {status === 'sending' ? 'Sending…' : formId ? 'Send message' : 'Send via email app'}{' '}
          <PaperPlaneTiltIcon size={18} />
        </button>
        {!formId && <span className="text-xs text-dim">Opens a draft in your email app.</span>}
      </div>
    </form>
  )
}
