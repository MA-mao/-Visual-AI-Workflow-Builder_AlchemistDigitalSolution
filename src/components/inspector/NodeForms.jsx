import { useToast } from '../../context/ToastContext'
import { Field, Select, inputClass } from './fields'
import VariableInput from './VariableInput'

const MODELS = ['gemini-2.0-flash', 'gemini-1.5-pro', 'gemini-1.5-flash']
const METHODS = ['GET', 'POST', 'PUT']
const OPERATORS = [
  { value: 'equals', label: 'Equals' },
  { value: 'contains', label: 'Contains' },
  { value: 'greater_than', label: 'Greater than' },
]
const CRON_PRESETS = ['* * * * *', '*/5 * * * *', '0 * * * *', '0 9 * * *']

function WebhookForm({ node, config, onChange }) {
  const toast = useToast()
  const url = `https://hooks.flowforge.dev/webhook/${node.id}`
  let valid = true
  try {
    JSON.parse(config.samplePayload)
  } catch {
    valid = false
  }

  const copy = async () => {
    await navigator.clipboard.writeText(url)
    toast('Webhook URL copied', 'success')
  }

  return (
    <>
      <Field label="Webhook URL" hint="Mock URL. The backend will issue a real one.">
        <div className="flex gap-2">
          <input readOnly value={url} className={`${inputClass} font-mono text-xs`} />
          <button type="button" onClick={copy} className="rounded-md border border-slate-700 bg-slate-800 px-3 text-xs text-slate-200 hover:bg-slate-700">
            Copy
          </button>
        </div>
      </Field>
      <Field label="Sample JSON payload">
        <textarea
          rows={9}
          value={config.samplePayload}
          onChange={(event) => onChange({ samplePayload: event.target.value })}
          className={`${inputClass} resize-y font-mono text-xs`}
        />
        <span className={`mt-1 block text-[11px] ${valid ? 'text-emerald-400' : 'text-red-400'}`}>
          {valid ? 'Valid JSON' : 'Invalid JSON'}
        </span>
      </Field>
    </>
  )
}

function CronForm({ config, onChange }) {
  return (
    <>
      <Field label="Cron expression">
        <input value={config.expression} onChange={(e) => onChange({ expression: e.target.value })} className={`${inputClass} font-mono`} />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {CRON_PRESETS.map((preset) => (
            <button type="button" key={preset} onClick={() => onChange({ expression: preset })} className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-300 hover:bg-slate-700">
              {preset}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Timezone">
        <input value={config.timezone} onChange={(e) => onChange({ timezone: e.target.value })} className={inputClass} />
      </Field>
    </>
  )
}

function FormTriggerForm({ config, onChange }) {
  return (
    <>
      <Field label="Form name">
        <input value={config.formName} onChange={(e) => onChange({ formName: e.target.value })} className={inputClass} />
      </Field>
      <Field label="Fields" hint="Comma separated field names.">
        <input value={config.fields} onChange={(e) => onChange({ fields: e.target.value })} className={inputClass} />
      </Field>
    </>
  )
}

function GeminiForm({ config, variables, onChange }) {
  return (
    <>
      <Field label="Model">
        <Select value={config.model} onChange={(model) => onChange({ model })} options={MODELS} />
      </Field>
      <Field label="System instructions">
        <VariableInput multiline rows={3} value={config.systemInstructions} variables={variables} onChange={(systemInstructions) => onChange({ systemInstructions })} />
      </Field>
      <Field label="User prompt">
        <VariableInput multiline rows={5} value={config.userPrompt} variables={variables} placeholder="Summarize {{trigger.body.message}}" onChange={(userPrompt) => onChange({ userPrompt })} />
      </Field>
      <Field label={`Temperature: ${Number(config.temperature).toFixed(1)}`}>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={config.temperature}
          onChange={(e) => onChange({ temperature: Number(e.target.value) })}
          className="w-full accent-sky-500"
        />
      </Field>
    </>
  )
}

function ConditionForm({ config, variables, onChange }) {
  return (
    <>
      <Field label="Field" hint="Pick an upstream value with the { } button.">
        <VariableInput value={config.field} variables={variables} placeholder="{{ai_node.output}}" onChange={(field) => onChange({ field })} />
      </Field>
      <Field label="Operator">
        <Select value={config.operator} onChange={(operator) => onChange({ operator })} options={OPERATORS} />
      </Field>
      <Field label="Comparison value">
        <VariableInput value={config.value} variables={variables} onChange={(value) => onChange({ value })} />
      </Field>
    </>
  )
}

function MapperForm({ config, variables, onChange }) {
  return (
    <Field label="Output mapping (JSON)">
      <VariableInput multiline rows={10} mono value={config.mapping} variables={variables} onChange={(mapping) => onChange({ mapping })} />
    </Field>
  )
}

function EmailForm({ config, variables, onChange }) {
  return (
    <>
      <Field label="To">
        <VariableInput value={config.to} variables={variables} placeholder="{{trigger.body.email}}" onChange={(to) => onChange({ to })} />
      </Field>
      <Field label="Subject">
        <VariableInput value={config.subject} variables={variables} onChange={(subject) => onChange({ subject })} />
      </Field>
      <Field label="Body">
        <VariableInput multiline rows={6} value={config.body} variables={variables} onChange={(body) => onChange({ body })} />
      </Field>
    </>
  )
}

function HeadersEditor({ headers, onChange }) {
  const update = (index, patch) => onChange(headers.map((h, i) => (i === index ? { ...h, ...patch } : h)))
  return (
    <Field label="Headers">
      <div className="space-y-2">
        {headers.map((header, index) => (
          <div key={index} className="flex gap-2">
            <input value={header.key} placeholder="Key" onChange={(e) => update(index, { key: e.target.value })} className={inputClass} />
            <input value={header.value} placeholder="Value" onChange={(e) => update(index, { value: e.target.value })} className={inputClass} />
            <button type="button" aria-label="Remove header" onClick={() => onChange(headers.filter((_, i) => i !== index))} className="px-1 text-slate-500 hover:text-red-400">
              ✕
            </button>
          </div>
        ))}
        <button type="button" onClick={() => onChange([...headers, { key: '', value: '' }])} className="text-xs text-sky-400 hover:text-sky-300">
          + Add header
        </button>
      </div>
    </Field>
  )
}

function HttpForm({ config, variables, onChange }) {
  return (
    <>
      <Field label="Method">
        <Select value={config.method} onChange={(method) => onChange({ method })} options={METHODS} />
      </Field>
      <Field label="URL">
        <VariableInput value={config.url} variables={variables} placeholder="https://api.example.com/leads" onChange={(url) => onChange({ url })} />
      </Field>
      <HeadersEditor headers={config.headers} onChange={(headers) => onChange({ headers })} />
      {config.method !== 'GET' && (
        <Field label="JSON body">
          <VariableInput multiline rows={6} mono value={config.body} variables={variables} onChange={(body) => onChange({ body })} />
        </Field>
      )}
    </>
  )
}
function ManualForm() {
  return <p className="text-sm text-slate-400">Starts when you press Test run workflow. No settings needed.</p>
}

function AlertForm({ config, variables, onChange }) {
  return (
    <>
      <Field label="Channel">
        <Select value={config.channel} onChange={(channel) => onChange({ channel })} options={[{ value: 'whatsapp', label: 'WhatsApp' }, { value: 'slack', label: 'Slack' }]} />
      </Field>
      <Field label={config.channel === 'slack' ? 'Slack channel' : 'WhatsApp number'}>
        <VariableInput value={config.recipient} variables={variables} onChange={(recipient) => onChange({ recipient })} />
      </Field>
      <Field label="Message">
        <VariableInput multiline rows={5} value={config.message} variables={variables} onChange={(message) => onChange({ message })} />
      </Field>
    </>
  )
}

const FORMS = {
  manual: ManualForm,
  webhook: WebhookForm,
  cron: CronForm,
  form: FormTriggerForm,
  gemini: GeminiForm,
  condition: ConditionForm,
  mapper: MapperForm,
  email: EmailForm,
  http: HttpForm,
  alert: AlertForm,
}

export default function NodeForm({ node, variables, onChange }) {
  const Form = FORMS[node.data.kind]
  return <Form node={node} config={node.data.config} variables={variables} onChange={onChange} />
}
