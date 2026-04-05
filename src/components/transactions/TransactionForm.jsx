import { useState } from 'react'
import { FormField, Input, Select } from '../shared/FormField'
import { CATEGORIES } from '../../data/categories'
import { formatCurrency } from '../../utils/formatters'

const emptyForm = {
  cardId: '',
  description: '',
  totalAmount: '',
  category: 'Outros',
  purchaseDate: new Date().toISOString().split('T')[0],
  owner: 'eu',
  installments: '1',
}

export function TransactionForm({ initial, cards, onSave, onCancel, settings }) {
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    cardId: cards[0]?.id || '',
    ...initial,
    totalAmount: initial?.totalAmount || '',
    installments: initial?.installments || '1',
  }))

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSave({
      ...form,
      totalAmount: Number(form.totalAmount),
      installments: Number(form.installments),
    })
  }

  const installmentValue = form.totalAmount && form.installments
    ? Number(form.totalAmount) / Number(form.installments)
    : 0

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Cartão">
        <Select value={form.cardId} onChange={e => set('cardId', e.target.value)} required>
          <option value="">Selecione...</option>
          {cards.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
      </FormField>

      <FormField label="Descrição">
        <Input
          required
          value={form.description}
          onChange={e => set('description', e.target.value)}
          placeholder="Ex: Supermercado Extra"
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Valor total (R$)">
          <Input
            type="number"
            min="0.01"
            step="0.01"
            required
            value={form.totalAmount}
            onChange={e => set('totalAmount', e.target.value)}
            placeholder="0,00"
          />
        </FormField>
        <FormField label="Parcelas">
          <Input
            type="number"
            min="1"
            max="48"
            value={form.installments}
            onChange={e => set('installments', e.target.value)}
          />
        </FormField>
      </div>

      {Number(form.installments) > 1 && installmentValue > 0 && (
        <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">
          {form.installments}× de {formatCurrency(installmentValue)}
        </p>
      )}

      <FormField label="Categoria">
        <Select value={form.category} onChange={e => set('category', e.target.value)}>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </Select>
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Data da compra">
          <Input
            type="date"
            required
            value={form.purchaseDate}
            onChange={e => set('purchaseDate', e.target.value)}
          />
        </FormField>
        <FormField label="Dono">
          <Select value={form.owner} onChange={e => set('owner', e.target.value)}>
            <option value="eu">{settings?.userName || 'Eu'}</option>
            <option value="noivo">{settings?.partnerName || 'Noivo'}</option>
            <option value="compartilhado">Compartilhado</option>
          </Select>
        </FormField>
      </div>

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
