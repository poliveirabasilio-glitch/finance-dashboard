import { useState } from 'react'
import { Header } from '../components/layout/Header'
import { Modal } from '../components/shared/Modal'
import { FormField, Input, Select } from '../components/shared/FormField'
import { formatCurrency } from '../utils/formatters'
import { OwnerBadge } from '../components/shared/Badge'

const INVESTMENT_TYPES = ['CDB', 'Tesouro', 'Ações', 'FII', 'Outros']

export function Accounts({ accounts, investments, settings, onAddAccount, onUpdateAccount, onDeleteAccount, onAddInvestment, onUpdateInvestment, onDeleteInvestment }) {
  const [modal, setModal] = useState(null) // null | 'account' | 'investment'
  const [editing, setEditing] = useState(null)

  const totalAccounts = accounts.reduce((s, a) => s + (a.balance || 0), 0)
  const totalInvested = investments.reduce((s, i) => s + (i.amount || 0), 0)

  function openEdit(type, item) {
    setEditing(item)
    setModal(type)
  }

  function handleSaveAccount(data) {
    if (editing) onUpdateAccount(editing.id, data)
    else onAddAccount(data)
    setModal(null)
    setEditing(null)
  }

  function handleSaveInvestment(data) {
    if (editing) onUpdateInvestment(editing.id, data)
    else onAddInvestment(data)
    setModal(null)
    setEditing(null)
  }

  return (
    <div className="space-y-6">
      <Header title="Contas & Investimentos" />

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">Saldo total em contas</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{formatCurrency(totalAccounts)}</p>
        </div>
        <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">Total investido</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{formatCurrency(totalInvested)}</p>
        </div>
      </div>

      {/* Accounts */}
      <section className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">Contas Bancárias</h2>
          <button onClick={() => { setEditing(null); setModal('account') }} className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">+ Adicionar</button>
        </div>
        {accounts.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">Nenhuma conta cadastrada</p>
        ) : (
          <div className="space-y-3">
            {accounts.map(account => (
              <div key={account.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: account.color || '#6366f1' }} />
                  <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{account.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-slate-400">{account.type === 'savings' ? 'Poupança' : 'Conta corrente'}</span>
                      <OwnerBadge owner={account.owner} settings={settings} />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{formatCurrency(account.balance)}</span>
                  <button onClick={() => openEdit('account', account)} className="text-slate-400 hover:text-indigo-500 text-sm">✏️</button>
                  <button onClick={() => { if(confirm('Excluir conta?')) onDeleteAccount(account.id) }} className="text-slate-400 hover:text-red-500 text-sm">🗑️</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Investments */}
      <section className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">Investimentos</h2>
          <button onClick={() => { setEditing(null); setModal('investment') }} className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">+ Adicionar</button>
        </div>
        {investments.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">Nenhum investimento cadastrado</p>
        ) : (
          <div className="space-y-3">
            {investments.map(inv => (
              <div key={inv.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{inv.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300">{inv.type}</span>
                    <OwnerBadge owner={inv.owner} settings={settings} />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{formatCurrency(inv.amount)}</span>
                  <button onClick={() => openEdit('investment', inv)} className="text-slate-400 hover:text-indigo-500 text-sm">✏️</button>
                  <button onClick={() => { if(confirm('Excluir investimento?')) onDeleteInvestment(inv.id) }} className="text-slate-400 hover:text-red-500 text-sm">🗑️</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {modal === 'account' && (
        <Modal title={editing ? 'Editar Conta' : 'Nova Conta'} onClose={() => { setModal(null); setEditing(null) }}>
          <AccountForm initial={editing} settings={settings} onSave={handleSaveAccount} onCancel={() => { setModal(null); setEditing(null) }} />
        </Modal>
      )}
      {modal === 'investment' && (
        <Modal title={editing ? 'Editar Investimento' : 'Novo Investimento'} onClose={() => { setModal(null); setEditing(null) }}>
          <InvestmentForm initial={editing} settings={settings} onSave={handleSaveInvestment} onCancel={() => { setModal(null); setEditing(null) }} />
        </Modal>
      )}
    </div>
  )
}

function AccountForm({ initial, settings, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: '', owner: 'eu', balance: '', type: 'checking', color: '#6366f1',
    ...initial, balance: initial?.balance || '',
  })
  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }
  function handleSubmit(e) { e.preventDefault(); onSave({ ...form, balance: Number(form.balance) }) }
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Nome"><Input required value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ex: Nubank" /></FormField>
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Tipo">
          <Select value={form.type} onChange={e => set('type', e.target.value)}>
            <option value="checking">Conta corrente</option>
            <option value="savings">Poupança</option>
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
      <FormField label="Saldo atual (R$)"><Input type="number" step="0.01" required value={form.balance} onChange={e => set('balance', e.target.value)} /></FormField>
      <div className="flex gap-2 pt-2">
        <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg text-sm">Salvar</button>
        <button type="button" onClick={onCancel} className="flex-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium py-2 rounded-lg text-sm">Cancelar</button>
      </div>
    </form>
  )
}

function InvestmentForm({ initial, settings, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: '', owner: 'eu', amount: '', type: 'CDB',
    ...initial, amount: initial?.amount || '',
  })
  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }
  function handleSubmit(e) { e.preventDefault(); onSave({ ...form, amount: Number(form.amount) }) }
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Nome"><Input required value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ex: Tesouro Selic 2029" /></FormField>
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Tipo">
          <Select value={form.type} onChange={e => set('type', e.target.value)}>
            {INVESTMENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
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
      <FormField label="Valor (R$)"><Input type="number" step="0.01" required value={form.amount} onChange={e => set('amount', e.target.value)} /></FormField>
      <div className="flex gap-2 pt-2">
        <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg text-sm">Salvar</button>
        <button type="button" onClick={onCancel} className="flex-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium py-2 rounded-lg text-sm">Cancelar</button>
      </div>
    </form>
  )
}
