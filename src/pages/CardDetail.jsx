import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Header } from '../components/layout/Header'
import { TransactionItem } from '../components/transactions/TransactionItem'
import { TransactionForm } from '../components/transactions/TransactionForm'
import { Modal } from '../components/shared/Modal'
import { formatCurrency, formatMonth, currentMonth, monthsList } from '../utils/formatters'
import { getTransactionsForBill, getBillTotal, getBillingCycle } from '../utils/calculations'
import { formatDate } from '../utils/formatters'

export function CardDetail({ cards, transactions, settings, onAddTransaction, onUpdateTransaction, onDeleteTransaction }) {
  const { id } = useParams()
  const card = cards.find(c => c.id === id)
  const [month, setMonth] = useState(currentMonth)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const months = monthsList(12)

  if (!card) {
    return (
      <div className="text-center py-16">
        <p className="text-slate-400">Cartão não encontrado</p>
        <Link to="/cartoes" className="text-indigo-600 dark:text-indigo-400 text-sm mt-2 inline-block hover:underline">← Voltar</Link>
      </div>
    )
  }

  const billTransactions = getTransactionsForBill(transactions, card, month)
  const total = billTransactions.reduce((s, t) => s + t.installmentAmount, 0)
  const cycle = getBillingCycle(card, month)

  function handleSave(data) {
    if (editing) {
      onUpdateTransaction(editing.id, data)
    } else {
      onAddTransaction({ ...data, cardId: card.id })
    }
    setShowModal(false)
    setEditing(null)
  }

  function handleEdit(tx) {
    setEditing(tx)
    setShowModal(true)
  }

  function handleDelete(txId) {
    if (confirm('Excluir esta transação?')) onDeleteTransaction(txId)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/cartoes" className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">←</Link>
        <Header title={card.name} />
        <div className="ml-auto flex items-center gap-2">
          <select
            value={month}
            onChange={e => setMonth(e.target.value)}
            className="text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-3 py-1.5 focus:outline-none"
          >
            {months.map(m => <option key={m} value={m}>{formatMonth(m)}</option>)}
          </select>
          <button
            onClick={() => { setEditing(null); setShowModal(true) }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            + Lançar
          </button>
        </div>
      </div>

      {/* Bill summary */}
      <div
        className="rounded-2xl p-5 text-white"
        style={{ background: `linear-gradient(135deg, ${card.color}bb, ${card.color})` }}
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-white/70 text-sm">Fatura — {formatMonth(month)}</p>
            <p className="text-3xl font-bold mt-1">{formatCurrency(total)}</p>
          </div>
          <div className="text-right text-sm text-white/70">
            <p>Ciclo: {formatDate(cycle.start)} → {formatDate(cycle.end)}</p>
            <p className="mt-1">Vence dia {card.dueDay}</p>
          </div>
        </div>
        <div className="mt-4 h-1.5 bg-white/20 rounded-full">
          <div
            className="h-full bg-white rounded-full"
            style={{ width: `${Math.min((total / card.limit) * 100, 100)}%` }}
          />
        </div>
        <p className="text-white/70 text-xs mt-1">
          {formatCurrency(total)} de {formatCurrency(card.limit)} ({((total / card.limit) * 100).toFixed(0)}%)
        </p>
      </div>

      {/* Transactions */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
          Transações da fatura ({billTransactions.length})
        </h3>
        {billTransactions.length === 0 ? (
          <p className="text-sm text-slate-400 dark:text-slate-500 py-4 text-center">
            Nenhuma transação nesta fatura
          </p>
        ) : (
          <div>
            {billTransactions.map(t => (
              <TransactionItem
                key={t.id}
                transaction={t}
                card={card}
                settings={settings}
                showInstallment={t.installmentAmount}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <Modal
          title={editing ? 'Editar Transação' : 'Nova Transação'}
          onClose={() => { setShowModal(false); setEditing(null) }}
        >
          <TransactionForm
            initial={editing}
            cards={[card]}
            settings={settings}
            onSave={handleSave}
            onCancel={() => { setShowModal(false); setEditing(null) }}
          />
        </Modal>
      )}
    </div>
  )
}
