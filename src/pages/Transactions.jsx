import { useState, useMemo } from 'react'
import { Header } from '../components/layout/Header'
import { TransactionItem } from '../components/transactions/TransactionItem'
import { TransactionForm } from '../components/transactions/TransactionForm'
import { ExpenseForm, PAYMENT_METHODS } from '../components/transactions/ExpenseForm'
import { Modal } from '../components/shared/Modal'
import { FormField, Input, Select } from '../components/shared/FormField'
import { CATEGORIES, CATEGORY_COLORS } from '../data/categories'
import { formatCurrency, formatDate, formatMonth, currentMonth, monthsList } from '../utils/formatters'
import { getAllInstallmentsForMonth, getBillMonth } from '../utils/calculations'
import { OwnerBadge, Badge } from '../components/shared/Badge'
import { format, parseISO } from 'date-fns'

const PAYMENT_ICONS = {
  pix: '⚡', transferencia: '🔄', debito: '💳', boleto: '📄', dinheiro: '💵', outros: '💰',
}

const INCOME_SOURCES = [
  { value: 'salario', label: '💼 Salário' },
  { value: 'freelance', label: '💻 Freelance' },
  { value: 'renda_extra', label: '💡 Renda Extra' },
  { value: 'investimentos', label: '📈 Investimentos' },
  { value: 'aluguel', label: '🏠 Aluguel' },
  { value: 'outros', label: '🎁 Outros' },
]

export function Transactions({
  cards, transactions, expenses, income = [], settings,
  onAdd, onUpdate, onDelete,
  onAddExpense, onUpdateExpense, onDeleteExpense, onDeleteExpenseGroup,
  onAddIncome, onUpdateIncome, onDeleteIncome,
}) {
  const [tab, setTab] = useState('cartao') // 'cartao' | 'direto' | 'entradas'
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [filterMonth, setFilterMonth] = useState(currentMonth())
  const [filterCard, setFilterCard] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterOwner, setFilterOwner] = useState('')
  const months = useMemo(() => {
    const past = monthsList(12)
    const now = new Date()
    const future = []
    for (let i = 1; i <= 3; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
      future.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
    }
    return [...past, ...future]
  }, [])

  // --- Card transactions ---
  const filteredCard = useMemo(() => {
    if (filterMonth) {
      const cardsToUse = filterCard ? cards.filter(c => c.id === filterCard) : cards
      let items = getAllInstallmentsForMonth(transactions, cardsToUse, filterMonth)
      if (filterCategory) items = items.filter(t => t.category === filterCategory)
      if (filterOwner) items = items.filter(t => t.owner === filterOwner)
      return items
    }
    return transactions
      .filter(t => {
        if (filterCard && t.cardId !== filterCard) return false
        if (filterCategory && t.category !== filterCategory) return false
        if (filterOwner && t.owner !== filterOwner) return false
        return true
      })
      .sort((a, b) => b.purchaseDate?.localeCompare(a.purchaseDate))
  }, [transactions, cards, filterMonth, filterCard, filterCategory, filterOwner])

  const totalCard = useMemo(() => filteredCard.reduce((s, t) => s + (t.installmentAmount ?? t.totalAmount), 0), [filteredCard])

  // --- Direct expenses ---
  const filteredExpenses = useMemo(() => {
    return expenses
      .filter(e => {
        if (filterMonth && e.date) {
          if (format(parseISO(e.date), 'yyyy-MM') !== filterMonth) return false
        }
        if (filterCategory && e.category !== filterCategory) return false
        if (filterOwner && e.owner !== filterOwner) return false
        return true
      })
      .sort((a, b) => b.date?.localeCompare(a.date))
  }, [expenses, filterMonth, filterCategory, filterOwner])

  const totalExpenses = useMemo(() => filteredExpenses.reduce((s, e) => s + e.amount, 0), [filteredExpenses])

  // --- Income ---
  const filteredIncome = useMemo(() => {
    return income
      .filter(i => {
        if (filterMonth && i.month !== filterMonth) return false
        if (filterOwner && i.owner !== filterOwner) return false
        return true
      })
      .sort((a, b) => (b.month || '').localeCompare(a.month || ''))
  }, [income, filterMonth, filterOwner])

  const totalIncome = useMemo(() => filteredIncome.reduce((s, i) => s + i.amount, 0), [filteredIncome])

  function handleSave(data) {
    if (tab === 'cartao') {
      editing ? onUpdate(editing.id, data) : onAdd(data)
      if (!editing) {
        const card = cards.find(c => c.id === data.cardId)
        if (card && data.purchaseDate) {
          setFilterMonth(getBillMonth(card, data.purchaseDate))
        }
      }
    } else if (tab === 'direto') {
      editing ? onUpdateExpense(editing.id, data) : onAddExpense(data)
      if (!editing && data.date) {
        setFilterMonth(data.date.substring(0, 7))
      }
    } else {
      const incomeData = { ...data, month: filterMonth }
      editing ? onUpdateIncome(editing.id, incomeData) : onAddIncome(incomeData)
    }
    setShowModal(false)
    setEditing(null)
  }

  function handleEdit(item) {
    const original = tab === 'cartao'
      ? (transactions.find(t => t.id === item.id) || item)
      : item
    setEditing(original)
    setShowModal(true)
  }

  function handleTogglePaid(expense) {
    onUpdateExpense(expense.id, { paid: !expense.paid })
  }

  function handleDelete(id) {
    if (tab === 'cartao') {
      if (!confirm('Excluir transação?')) return
      onDelete(id)
      return
    }
    if (tab === 'direto') {
      const expense = expenses.find(e => e.id === id)
      if (expense?.groupId && expenses.filter(e => e.groupId === expense.groupId).length > 1) {
        const deleteAll = window.confirm(
          `Parcela ${expense.installmentNumber}/${expense.installments} — "${expense.description}"\n\nExcluir TODAS as parcelas deste parcelamento?`
        )
        if (deleteAll) {
          onDeleteExpenseGroup(expense.groupId)
        } else if (window.confirm('Excluir apenas esta parcela?')) {
          onDeleteExpense(id)
        }
        return
      }
      if (!confirm('Excluir pagamento?')) return
      onDeleteExpense(id)
      return
    }
    // entradas
    if (!confirm('Excluir entrada?')) return
    onDeleteIncome(id)
  }

  const selectCls = 'text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500'

  function getAddLabel() {
    if (tab === 'cartao') return '+ Nova Transação'
    if (tab === 'direto') return '+ Novo Pagamento'
    return '+ Nova Entrada'
  }

  function getModalTitle() {
    if (tab === 'cartao') return editing ? 'Editar Transação' : 'Nova Transação'
    if (tab === 'direto') return editing ? 'Editar Pagamento' : 'Novo Pagamento'
    return editing ? 'Editar Entrada' : `Nova Entrada — ${formatMonth(filterMonth)}`
  }

  return (
    <div className="space-y-6">
      <Header title="Transações">
        <button
          onClick={() => { setEditing(null); setShowModal(true) }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          disabled={tab === 'cartao' && cards.length === 0}
        >
          {getAddLabel()}
        </button>
      </Header>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
        <TabButton active={tab === 'cartao'} onClick={() => setTab('cartao')}>💳 Cartão de crédito</TabButton>
        <TabButton active={tab === 'direto'} onClick={() => setTab('direto')}>⚡ Pagamentos diretos</TabButton>
        <TabButton active={tab === 'entradas'} onClick={() => setTab('entradas')}>💚 Entradas</TabButton>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl p-4 border border-slate-200 dark:border-slate-700">
        {tab === 'cartao' && (
          <p className="text-xs text-slate-400 dark:text-slate-500 mb-2">
            {filterMonth ? 'Parcelas distribuídas por mês de fatura.' : 'Mostrando todas as compras registradas.'}
          </p>
        )}
        {tab === 'entradas' && (
          <p className="text-xs text-slate-400 dark:text-slate-500 mb-2">
            Entradas registradas para {formatMonth(filterMonth)}.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <select value={filterMonth} onChange={e => setFilterMonth(e.target.value)} className={selectCls}>
            <option value="">Todos os meses</option>
            {months.map(m => <option key={m} value={m}>{formatMonth(m)}</option>)}
          </select>
          {tab === 'cartao' && (
            <select value={filterCard} onChange={e => setFilterCard(e.target.value)} className={selectCls}>
              <option value="">Todos os cartões</option>
              {cards.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          )}
          {tab !== 'entradas' && (
            <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className={selectCls}>
              <option value="">Todas as categorias</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          )}
          <select value={filterOwner} onChange={e => setFilterOwner(e.target.value)} className={selectCls}>
            <option value="">Todos os donos</option>
            <option value="eu">{settings?.userName || 'Priscila'}</option>
            <option value="noivo">{settings?.partnerName || 'Paulo'}</option>
            <option value="compartilhado">Compartilhado</option>
          </select>
        </div>
      </div>

      {/* Lists */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
        {tab === 'cartao' && (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">{filteredCard.length} lançamentos</p>
              {filteredCard.length > 0 && <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Total: {formatCurrency(totalCard)}</p>}
            </div>
            {filteredCard.length === 0
              ? <Empty text="Nenhuma transação encontrada" />
              : filteredCard.map((t, i) => (
                  <TransactionItem
                    key={`${t.id}-${t.installmentIndex ?? i}`}
                    transaction={t}
                    card={t._card || cards.find(c => c.id === t.cardId)}
                    settings={settings}
                    showInstallment={t.installmentAmount}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))
            }
          </>
        )}

        {tab === 'direto' && (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">{filteredExpenses.length} pagamentos</p>
              {filteredExpenses.length > 0 && <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Total: {formatCurrency(totalExpenses)}</p>}
            </div>
            {filteredExpenses.length === 0
              ? <Empty text="Nenhum pagamento registrado" />
              : filteredExpenses.map(e => (
                  <ExpenseItem key={e.id} expense={e} settings={settings} onEdit={handleEdit} onDelete={handleDelete} onTogglePaid={handleTogglePaid} />
                ))
            }
          </>
        )}

        {tab === 'entradas' && (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">{filteredIncome.length} entradas</p>
              {filteredIncome.length > 0 && (
                <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">Total: {formatCurrency(totalIncome)}</p>
              )}
            </div>
            {filteredIncome.length === 0
              ? <Empty text="Nenhuma entrada registrada para este mês" />
              : filteredIncome.map(i => (
                  <IncomeItem key={i.id} item={i} settings={settings} onEdit={handleEdit} onDelete={handleDelete} />
                ))
            }
          </>
        )}
      </div>

      {showModal && (
        <Modal
          title={getModalTitle()}
          onClose={() => { setShowModal(false); setEditing(null) }}
        >
          {tab === 'cartao' && (
            <TransactionForm initial={editing} cards={cards} settings={settings} onSave={handleSave} onCancel={() => { setShowModal(false); setEditing(null) }} />
          )}
          {tab === 'direto' && (
            <ExpenseForm initial={editing} settings={settings} onSave={handleSave} onCancel={() => { setShowModal(false); setEditing(null) }} />
          )}
          {tab === 'entradas' && (
            <IncomeForm initial={editing} settings={settings} onSave={handleSave} onCancel={() => { setShowModal(false); setEditing(null) }} />
          )}
        </Modal>
      )}
    </div>
  )
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
        active
          ? 'bg-white dark:bg-[#1e293b] text-slate-800 dark:text-slate-100 shadow-sm'
          : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
      }`}
    >
      {children}
    </button>
  )
}

function ExpenseItem({ expense, settings, onEdit, onDelete, onTogglePaid }) {
  const methodLabel = PAYMENT_METHODS.find(m => m.value === expense.paymentMethod)?.label || expense.paymentMethod
  const paid = expense.paid === true

  return (
    <div className={`flex items-center gap-3 py-3 border-b border-slate-100 dark:border-slate-700/50 last:border-0 ${paid ? 'opacity-60' : ''}`}>

      {/* Checkbox pago/pendente */}
      <button
        onClick={() => onTogglePaid(expense)}
        className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
          paid
            ? 'bg-emerald-500 border-emerald-500 text-white'
            : 'border-slate-300 dark:border-slate-600 hover:border-emerald-400'
        }`}
        title={paid ? 'Marcar como pendente' : 'Marcar como pago'}
      >
        {paid && <span className="text-[10px] font-bold">✓</span>}
      </button>

      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-sm shrink-0"
        style={{ backgroundColor: `${CATEGORY_COLORS[expense.category] || '#94a3b8'}22` }}
      >
        <span>{PAYMENT_ICONS[expense.paymentMethod] || '💰'}</span>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className={`text-sm font-medium truncate ${paid ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-100'}`}>
            {expense.description}
          </p>
          {expense.installments > 1 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 shrink-0">
              {expense.installmentNumber}/{expense.installments}
            </span>
          )}
          {!paid && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
              pendente
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(expense.date)}</span>
          <Badge color="slate">{expense.category}</Badge>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
            {PAYMENT_ICONS[expense.paymentMethod]} {methodLabel}
          </span>
          <OwnerBadge owner={expense.owner} settings={settings} />
        </div>
      </div>

      <div className="shrink-0 text-right mr-1">
        <p className={`text-sm font-semibold ${paid ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-100'}`}>
          {formatCurrency(expense.amount)}
        </p>
        {expense.installments > 1 && (
          <p className="text-xs text-slate-400">de {formatCurrency(expense.totalAmount)}</p>
        )}
      </div>

      <div className="shrink-0 flex gap-1">
        {expense.fileData && (
          <a
            href={expense.fileData}
            download={expense.fileName}
            target="_blank"
            rel="noreferrer"
            className="text-slate-400 hover:text-blue-500 text-sm px-1"
            title={`Baixar ${expense.fileName}`}
          >
            📎
          </a>
        )}
        <button onClick={() => onEdit(expense)} className="text-slate-400 hover:text-indigo-500 text-sm px-1">✏️</button>
        <button onClick={() => onDelete(expense.id)} className="text-slate-400 hover:text-red-500 text-sm px-1">🗑️</button>
      </div>
    </div>
  )
}

function IncomeItem({ item, settings, onEdit, onDelete }) {
  const source = INCOME_SOURCES.find(s => s.value === item.source)
  const sourceEmoji = source?.label.split(' ')[0] || '🎁'
  const sourceText = source?.label.split(' ').slice(1).join(' ') || 'Outros'

  return (
    <div className="flex items-center gap-3 py-3 border-b border-slate-100 dark:border-slate-700/50 last:border-0">
      <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm shrink-0 bg-emerald-100 dark:bg-emerald-900/30">
        <span>{sourceEmoji}</span>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
          {item.description || sourceText}
        </p>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
            {source?.label || '🎁 Outros'}
          </span>
          <span className="text-xs text-slate-400">{item.type === 'fixed' ? 'Fixo' : 'Variável'}</span>
          <OwnerBadge owner={item.owner} settings={settings} />
        </div>
      </div>

      <div className="shrink-0 text-right mr-1">
        <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(item.amount)}</p>
      </div>

      <div className="shrink-0 flex gap-1">
        <button onClick={() => onEdit(item)} className="text-slate-400 hover:text-indigo-500 text-sm px-1">✏️</button>
        <button onClick={() => onDelete(item.id)} className="text-slate-400 hover:text-red-500 text-sm px-1">🗑️</button>
      </div>
    </div>
  )
}

function IncomeForm({ initial, settings, onSave, onCancel }) {
  const [form, setForm] = useState({
    source: 'salario',
    description: '',
    amount: '',
    owner: 'eu',
    type: 'fixed',
    ...initial,
    amount: initial?.amount || '',
  })
  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  function handleSubmit(e) {
    e.preventDefault()
    onSave({ ...form, amount: Number(form.amount) })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Fonte da renda">
        <Select value={form.source} onChange={e => set('source', e.target.value)}>
          {INCOME_SOURCES.map(s => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </Select>
      </FormField>

      <FormField label="Descrição">
        <Input
          value={form.description}
          onChange={e => set('description', e.target.value)}
          placeholder="Ex: Empresa X, Cliente Y, Aluguel Apto 2..."
        />
      </FormField>

      <FormField label="Valor (R$)">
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
        <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 rounded-lg text-sm">Salvar</button>
        <button type="button" onClick={onCancel} className="flex-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium py-2 rounded-lg text-sm">Cancelar</button>
      </div>
    </form>
  )
}

function Empty({ text }) {
  return <p className="text-sm text-slate-400 dark:text-slate-500 py-8 text-center">{text}</p>
}
