import { useState } from 'react'
import { Header } from '../components/layout/Header'
import { CardItem } from '../components/cards/CardItem'
import { CardForm } from '../components/cards/CardForm'
import { Modal } from '../components/shared/Modal'
import { getBillTotal, getTotalCommitted } from '../utils/calculations'
import { currentMonth } from '../utils/formatters'

export function Cards({ cards, transactions, settings, onAdd, onUpdate, onDelete }) {
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const month = currentMonth()

  function handleSave(data) {
    if (editing) {
      onUpdate(editing.id, data)
    } else {
      onAdd(data)
    }
    setShowModal(false)
    setEditing(null)
  }

  function handleEdit(card) {
    setEditing(card)
    setShowModal(true)
  }

  function handleDelete(id) {
    if (confirm('Excluir este cartão?')) onDelete(id)
  }

  return (
    <div className="space-y-6">
      <Header title="Cartões">
        <button
          onClick={() => { setEditing(null); setShowModal(true) }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          + Novo Cartão
        </button>
      </Header>

      {cards.length === 0 ? (
        <div className="text-center py-16 text-slate-400 dark:text-slate-500">
          <p className="text-4xl mb-2">💳</p>
          <p>Nenhum cartão cadastrado</p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Adicionar primeiro cartão
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {cards.map(card => (
            <CardItem
              key={card.id}
              card={card}
              billTotal={getBillTotal(transactions, card, month)}
              totalCommitted={getTotalCommitted(transactions, card)}
              settings={settings}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {showModal && (
        <Modal
          title={editing ? 'Editar Cartão' : 'Novo Cartão'}
          onClose={() => { setShowModal(false); setEditing(null) }}
        >
          <CardForm
            initial={editing}
            settings={settings}
            onSave={handleSave}
            onCancel={() => { setShowModal(false); setEditing(null) }}
          />
        </Modal>
      )}
    </div>
  )
}
