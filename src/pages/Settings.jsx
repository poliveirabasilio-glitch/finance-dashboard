import { useState } from 'react'
import { Header } from '../components/layout/Header'
import { FormField, Input, Select } from '../components/shared/FormField'
import { exportAll, importAll } from '../utils/storage'
import { formatMonth, currentMonth, monthsList } from '../utils/formatters'

export function Settings({ settings, income, onUpdateSettings, dark, onToggleDark, onAddIncome, onUpdateIncome, onDeleteIncome }) {
  const [form, setForm] = useState({ ...settings })
  const [saved, setSaved] = useState(false)
  const [incomeModal, setIncomeModal] = useState(false)
  const [editingIncome, setEditingIncome] = useState(null)
  const [incomeMonth, setIncomeMonth] = useState(currentMonth())
  const months = monthsList(12)

  function handleSave(e) {
    e.preventDefault()
    onUpdateSettings(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleExport() {
    const data = exportAll()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `finance-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleImport(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target.result)
        importAll(data)
        alert('Dados importados! Recarregue a página.')
      } catch {
        alert('Arquivo inválido.')
      }
    }
    reader.readAsText(file)
  }

  const monthIncome = income.filter(i => i.month === incomeMonth)
  const totalMonthIncome = monthIncome.reduce((s, i) => s + i.amount, 0)

  return (
    <div className="space-y-6">
      <Header title="Configurações" />

      {/* User settings */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
        <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">Nomes dos usuários</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Seu nome">
              <Input value={form.userName || ''} onChange={e => setForm(f => ({ ...f, userName: e.target.value }))} placeholder="Eu" />
            </FormField>
            <FormField label="Nome do parceiro">
              <Input value={form.partnerName || ''} onChange={e => setForm(f => ({ ...f, partnerName: e.target.value }))} placeholder="Noivo" />
            </FormField>
          </div>
          <button
            type="submit"
            className={`bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-6 rounded-lg text-sm transition-colors ${saved ? 'bg-emerald-600 hover:bg-emerald-600' : ''}`}
          >
            {saved ? '✓ Salvo!' : 'Salvar'}
          </button>
        </form>
      </div>

      {/* Income management */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">Receitas Mensais</h2>
          <div className="flex items-center gap-2">
            <select
              value={incomeMonth}
              onChange={e => setIncomeMonth(e.target.value)}
              className="text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-1.5 text-slate-800 dark:text-slate-100 focus:outline-none"
            >
              {months.map(m => <option key={m} value={m}>{formatMonth(m)}</option>)}
            </select>
            <button onClick={() => { setEditingIncome(null); setIncomeModal(true) }} className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">+ Adicionar</button>
          </div>
        </div>

        {monthIncome.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">Nenhuma receita para {formatMonth(incomeMonth)}</p>
        ) : (
          <div className="space-y-2">
            {monthIncome.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{item.description}</p>
                  <span className="text-xs text-slate-400">{item.type === 'fixed' ? 'Fixo' : 'Variável'} · {item.owner}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.amount)}
                  </span>
                  <button onClick={() => { setEditingIncome(item); setIncomeModal(true) }} className="text-slate-400 hover:text-indigo-500 text-sm">✏️</button>
                  <button onClick={() => { if(confirm('Excluir receita?')) onDeleteIncome(item.id) }} className="text-slate-400 hover:text-red-500 text-sm">🗑️</button>
                </div>
              </div>
            ))}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-right">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Total: {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalMonthIncome)}
              </span>
            </div>
          </div>
        )}

        {incomeModal && (
          <IncomeFormModal
            initial={editingIncome}
            month={incomeMonth}
            settings={settings}
            onSave={data => {
              if (editingIncome) onUpdateIncome(editingIncome.id, data)
              else onAddIncome({ ...data, month: incomeMonth })
              setIncomeModal(false)
              setEditingIncome(null)
            }}
            onClose={() => { setIncomeModal(false); setEditingIncome(null) }}
          />
        )}
      </div>

      {/* Appearance */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
        <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">Aparência</h2>
        <button
          onClick={onToggleDark}
          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <span className="text-xl">{dark ? '☀️' : '🌙'}</span>
          <div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{dark ? 'Modo Claro' : 'Modo Escuro'}</p>
            <p className="text-xs text-slate-400">Clique para alternar</p>
          </div>
        </button>
      </div>

      {/* Data */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
        <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">Dados</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-sm font-medium transition-colors"
          >
            ⬇️ Exportar JSON
          </button>
          <label className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-sm font-medium transition-colors cursor-pointer">
            ⬆️ Importar JSON
            <input type="file" accept=".json" className="hidden" onChange={handleImport} />
          </label>
        </div>
        <p className="text-xs text-slate-400 mt-3">Os dados são armazenados localmente no seu navegador.</p>
      </div>
    </div>
  )
}

function IncomeFormModal({ initial, month, settings, onSave, onClose }) {
  const [form, setForm] = useState({
    description: '', amount: '', owner: 'eu', type: 'fixed',
    ...initial, amount: initial?.amount || '',
  })
  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }
  function handleSubmit(e) { e.preventDefault(); onSave({ ...form, amount: Number(form.amount) }) }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-100">{initial ? 'Editar Receita' : 'Nova Receita'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Descrição"><Input required value={form.description} onChange={e => set('description', e.target.value)} placeholder="Ex: Salário" /></FormField>
          <FormField label="Valor (R$)"><Input type="number" step="0.01" required value={form.amount} onChange={e => set('amount', e.target.value)} /></FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Tipo">
              <Select value={form.type} onChange={e => set('type', e.target.value)}>
                <option value="fixed">Fixo</option>
                <option value="variable">Variável</option>
              </Select>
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
            <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg text-sm">Salvar</button>
            <button type="button" onClick={onClose} className="flex-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium py-2 rounded-lg text-sm">Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  )
}
