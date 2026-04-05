import { useState } from 'react'
import { FormField, Input, Select } from '../shared/FormField'
import { CATEGORIES } from '../../data/categories'
import { formatCurrency } from '../../utils/formatters'

const PAYMENT_METHODS = [
  { value: 'pix', label: 'PIX' },
  { value: 'transferencia', label: 'Transferência' },
  { value: 'debito', label: 'Débito' },
  { value: 'boleto', label: 'Boleto' },
  { value: 'dinheiro', label: 'Dinheiro' },
  { value: 'outros', label: 'Outros' },
]

const INSTALLMENT_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 18, 24, 36, 48]

const empty = {
  description: '',
  amount: '',
  category: 'Moradia',
  date: new Date().toISOString().split('T')[0],
  paymentMethod: 'pix',
  owner: 'eu',
  installments: 1,
  paid: false,
}

const MAX_FILE_MB = 2

export function ExpenseForm({ initial, onSave, onCancel, settings }) {
  const isEditing = Boolean(initial?.id)
  const isGrouped = Boolean(initial?.groupId)
  const [form, setForm] = useState({
    ...empty,
    ...initial,
    amount: initial?.totalAmount || initial?.amount || '',
    installments: initial?.installments || 1,
  })
  const [fileError, setFileError] = useState('')
  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  const installments = Number(form.installments) || 1
  const totalAmount = Number(form.amount) || 0
  const perInstallment = installments > 1 ? totalAmount / installments : totalAmount

  function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    setFileError('')

    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setFileError(`Arquivo muito grande. Máximo ${MAX_FILE_MB}MB.`)
      e.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = ev => {
      set('fileData', ev.target.result)
      set('fileName', file.name)
      set('fileType', file.type)
    }
    reader.readAsDataURL(file)
  }

  function removeFile() {
    set('fileData', null)
    set('fileName', null)
    set('fileType', null)
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSave({ ...form, amount: totalAmount, installments })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Descrição">
        <Input
          required
          value={form.description}
          onChange={e => set('description', e.target.value)}
          placeholder="Ex: Conta de luz, Aluguel, PIX mercado..."
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label={installments > 1 ? 'Valor total (R$)' : 'Valor (R$)'}>
          <Input
            type="number"
            min="0.01"
            step="0.01"
            required
            value={form.amount}
            onChange={e => set('amount', e.target.value)}
            placeholder="0,00"
          />
        </FormField>
        <FormField label="Data do 1º pagamento">
          <Input
            type="date"
            required
            value={form.date}
            onChange={e => set('date', e.target.value)}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Parcelas">
          <Select
            value={form.installments}
            onChange={e => set('installments', Number(e.target.value))}
            disabled={isEditing && isGrouped}
          >
            {INSTALLMENT_OPTIONS.map(n => (
              <option key={n} value={n}>{n === 1 ? 'À vista' : `${n}x`}</option>
            ))}
          </Select>
        </FormField>
        <FormField label="Forma de pagamento">
          <Select value={form.paymentMethod} onChange={e => set('paymentMethod', e.target.value)}>
            {PAYMENT_METHODS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
          </Select>
        </FormField>
      </div>

      {installments > 1 && !isEditing && (
        <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-700 rounded-lg px-3 py-2">
          <p className="text-xs text-indigo-700 dark:text-indigo-300 font-medium">
            {installments}x de {formatCurrency(perInstallment)}
          </p>
          <p className="text-xs text-indigo-500 dark:text-indigo-400 mt-0.5">
            As próximas {installments - 1} parcelas serão lançadas automaticamente, uma por mês.
          </p>
        </div>
      )}

      {isEditing && isGrouped && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Parcela {initial.installmentNumber}/{initial.installments} — editar altera apenas esta parcela.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Categoria">
          <Select value={form.category} onChange={e => set('category', e.target.value)}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </Select>
        </FormField>
        <FormField label="Dono">
          <Select value={form.owner} onChange={e => set('owner', e.target.value)}>
            <option value="eu">{settings?.userName || 'Priscila'}</option>
            <option value="noivo">{settings?.partnerName || 'Paulo'}</option>
            <option value="compartilhado">Compartilhado</option>
          </Select>
        </FormField>
      </div>

      {/* Anexo de boleto */}
      <div>
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Anexo (boleto, comprovante...)</p>
        {form.fileName ? (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700">
            <span className="text-blue-600 dark:text-blue-400 text-sm">📎</span>
            <span className="text-sm text-blue-700 dark:text-blue-300 flex-1 truncate">{form.fileName}</span>
            <button
              type="button"
              onClick={removeFile}
              className="text-xs text-red-500 hover:text-red-700 shrink-0"
            >
              Remover
            </button>
          </div>
        ) : (
          <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-600 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/10 transition-colors">
            <span className="text-slate-400 text-sm">📎</span>
            <span className="text-sm text-slate-500 dark:text-slate-400">Clique para anexar PDF ou imagem</span>
            <input
              type="file"
              accept=".pdf,image/*"
              className="hidden"
              onChange={handleFile}
            />
          </label>
        )}
        {fileError && <p className="text-xs text-red-500 mt-1">{fileError}</p>}
        <p className="text-xs text-slate-400 mt-1">Máximo 2MB. Salvo localmente no navegador.</p>
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={form.paid || false}
          onChange={e => set('paid', e.target.checked)}
          className="w-4 h-4 accent-emerald-500"
        />
        <span className="text-sm text-slate-600 dark:text-slate-300">Já foi pago</span>
      </label>

      <div className="flex gap-2 pt-2">
        <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg text-sm">Salvar</button>
        <button type="button" onClick={onCancel} className="flex-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium py-2 rounded-lg text-sm">Cancelar</button>
      </div>
    </form>
  )
}

export { PAYMENT_METHODS }
