import { useState } from 'react'
import { Header } from '../components/layout/Header'
import { Modal } from '../components/shared/Modal'
import { FormField, Input, Select } from '../components/shared/FormField'
import { formatCurrency, formatMonth, currentMonth, monthsList } from '../utils/formatters'
import { getGoalProgress } from '../utils/calculations'
import { CATEGORIES, CATEGORY_COLORS } from '../data/categories'

export function Goals({ goals, transactions, onAdd, onUpdate, onDelete }) {
  const [month, setMonth] = useState(currentMonth())
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const months = monthsList(12)

  const progress = getGoalProgress(goals, transactions, month)
  const monthGoals = goals.filter(g => g.month === month)

  function handleSave(data) {
    if (editing) {
      onUpdate(editing.id, { ...data, month })
    } else {
      onAdd({ ...data, month })
    }
    setShowModal(false)
    setEditing(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Header title="Metas" />
        <div className="flex items-center gap-2">
          <select
            value={month}
            onChange={e => setMonth(e.target.value)}
            className="text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-1.5 text-slate-800 dark:text-slate-100 focus:outline-none"
          >
            {months.map(m => <option key={m} value={m}>{formatMonth(m)}</option>)}
          </select>
          <button
            onClick={() => { setEditing(null); setShowModal(true) }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            + Nova Meta
          </button>
        </div>
      </div>

      {monthGoals.length === 0 ? (
        <div className="text-center py-16 text-slate-400 dark:text-slate-500">
          <p className="text-4xl mb-2">🎯</p>
          <p>Nenhuma meta definida para {formatMonth(month)}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {progress.map(item => {
            const pct = item.limit > 0 ? Math.min((item.spent / item.limit) * 100, 100) : 0
            const isOver = item.spent > item.limit
            const goal = monthGoals.find(g => g.category === item.category)
            return (
              <div key={item.category} className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: CATEGORY_COLORS[item.category] || '#94a3b8' }}
                    />
                    <span className="font-medium text-slate-800 dark:text-slate-100 text-sm">{item.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {goal && (
                      <>
                        <button onClick={() => { setEditing(goal); setShowModal(true) }} className="text-slate-400 hover:text-indigo-500 text-sm">✏️</button>
                        <button onClick={() => { if(confirm('Excluir meta?')) onDelete(goal.id) }} className="text-slate-400 hover:text-red-500 text-sm">🗑️</button>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex justify-between text-sm mb-2">
                  <span className={`font-semibold ${isOver ? 'text-red-500' : 'text-slate-800 dark:text-slate-100'}`}>
                    {formatCurrency(item.spent)}
                  </span>
                  <span className="text-slate-400">/ {formatCurrency(item.limit)}</span>
                </div>

                <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: isOver ? '#ef4444' : pct > 80 ? '#f59e0b' : CATEGORY_COLORS[item.category] || '#6366f1',
                    }}
                  />
                </div>

                <div className="flex justify-between mt-1.5 text-xs text-slate-400">
                  <span>{pct.toFixed(0)}%</span>
                  <span>
                    {isOver
                      ? `Excedido em ${formatCurrency(item.spent - item.limit)}`
                      : `Restam ${formatCurrency(item.remaining)}`}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showModal && (
        <Modal
          title={editing ? 'Editar Meta' : 'Nova Meta'}
          onClose={() => { setShowModal(false); setEditing(null) }}
        >
          <GoalForm
            initial={editing}
            onSave={handleSave}
            onCancel={() => { setShowModal(false); setEditing(null) }}
          />
        </Modal>
      )}
    </div>
  )
}

function GoalForm({ initial, onSave, onCancel }) {
  const [category, setCategory] = useState(initial?.category || CATEGORIES[0])
  const [limit, setLimit] = useState(initial?.limit || '')

  function handleSubmit(e) {
    e.preventDefault()
    onSave({ category, limit: Number(limit) })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Categoria">
        <Select value={category} onChange={e => setCategory(e.target.value)}>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </Select>
      </FormField>
      <FormField label="Limite (R$)">
        <Input
          type="number"
          min="1"
          step="0.01"
          required
          value={limit}
          onChange={e => setLimit(e.target.value)}
          placeholder="0,00"
        />
      </FormField>
      <div className="flex gap-2 pt-2">
        <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg text-sm">Salvar</button>
        <button type="button" onClick={onCancel} className="flex-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium py-2 px-4 rounded-lg text-sm">Cancelar</button>
      </div>
    </form>
  )
}
