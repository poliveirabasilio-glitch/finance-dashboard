import { useState } from 'react'
import { FormField, Input, Select } from '../shared/FormField'

const COLORS = ['#6366f1', '#22d3ee', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#f97316', '#ec4899']

const emptyForm = {
  name: '',
  owner: 'eu',
  limit: '',
  closingDay: '',
  dueDay: '',
  lastFourDigits: '',
  color: '#6366f1',
}

export function CardForm({ initial, onSave, onCancel, settings }) {
  const [form, setForm] = useState(initial || emptyForm)

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSave({
      ...form,
      limit: Number(form.limit),
      closingDay: Number(form.closingDay),
      dueDay: Number(form.dueDay),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Nome do cartão">
        <Input
          required
          value={form.name}
          onChange={e => set('name', e.target.value)}
          placeholder="Ex: Nubank, Inter..."
        />
      </FormField>

      <FormField label="Dono">
        <Select value={form.owner} onChange={e => set('owner', e.target.value)}>
          <option value="eu">{settings?.userName || 'Eu'}</option>
          <option value="noivo">{settings?.partnerName || 'Noivo'}</option>
          <option value="compartilhado">Compartilhado</option>
        </Select>
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Limite (R$)">
          <Input
            type="number"
            min="0"
            step="0.01"
            required
            value={form.limit}
            onChange={e => set('limit', e.target.value)}
            placeholder="5000"
          />
        </FormField>
        <FormField label="Últimos 4 dígitos">
          <Input
            maxLength={4}
            value={form.lastFourDigits}
            onChange={e => set('lastFourDigits', e.target.value)}
            placeholder="1234"
          />
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Dia de fechamento">
          <Input
            type="number"
            min="1"
            max="31"
            required
            value={form.closingDay}
            onChange={e => set('closingDay', e.target.value)}
            placeholder="1-31"
          />
        </FormField>
        <FormField label="Dia de vencimento">
          <Input
            type="number"
            min="1"
            max="31"
            required
            value={form.dueDay}
            onChange={e => set('dueDay', e.target.value)}
            placeholder="1-31"
          />
        </FormField>
      </div>

      <FormField label="Cor">
        <div className="flex gap-2 flex-wrap">
          {COLORS.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => set('color', c)}
              className="w-8 h-8 rounded-full border-2 transition-transform hover:scale-110"
              style={{
                backgroundColor: c,
                borderColor: form.color === c ? '#fff' : c,
                boxShadow: form.color === c ? `0 0 0 2px ${c}` : 'none',
              }}
            />
          ))}
        </div>
      </FormField>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
        >
          Salvar
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-medium py-2 px-4 rounded-lg text-sm transition-colors"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
