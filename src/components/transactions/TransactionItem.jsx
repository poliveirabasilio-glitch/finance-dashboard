import { formatCurrency, formatDate } from '../../utils/formatters'
import { OwnerBadge, Badge } from '../shared/Badge'
import { CATEGORY_COLORS } from '../../data/categories'

export function TransactionItem({ transaction, card, settings, onEdit, onDelete, showInstallment }) {
  const amount = showInstallment != null ? showInstallment : transaction.totalAmount
  const isInstallment = transaction.installments > 1
  const installmentIndex = transaction.installmentIndex // set by getTransactionsForBill

  return (
    <div className="flex items-center gap-3 py-3 border-b border-slate-100 dark:border-slate-700/50 last:border-0">
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-sm shrink-0"
        style={{ backgroundColor: `${CATEGORY_COLORS[transaction.category] || '#94a3b8'}22` }}
      >
        <span style={{ color: CATEGORY_COLORS[transaction.category] || '#94a3b8' }}>
          {getCategoryEmoji(transaction.category)}
        </span>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
            {transaction.description}
          </p>
          {isInstallment && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 shrink-0">
              {installmentIndex != null
                ? `${installmentIndex}/${transaction.installments}`
                : `${transaction.installments}×`}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(transaction.purchaseDate)}</span>
          {card && <span className="text-xs text-slate-400">· {card.name}</span>}
          <Badge color="slate">{transaction.category}</Badge>
          <OwnerBadge owner={transaction.owner} settings={settings} />
        </div>
      </div>

      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {formatCurrency(amount)}
        </p>
        {isInstallment && showInstallment != null && (
          <p className="text-xs text-slate-400">de {formatCurrency(transaction.totalAmount)}</p>
        )}
      </div>

      {onEdit && (
        <div className="shrink-0 flex gap-1">
          <button onClick={() => onEdit(transaction)} className="text-slate-400 hover:text-indigo-500 text-sm px-1">✏️</button>
          <button onClick={() => onDelete(transaction.id)} className="text-slate-400 hover:text-red-500 text-sm px-1">🗑️</button>
        </div>
      )}
    </div>
  )
}

function getCategoryEmoji(category) {
  const map = {
    'Alimentação': '🍽️', 'Restaurantes/Delivery': '🍕', 'Supermercado': '🛒',
    'Saúde': '💊', 'Farmácia': '💊', 'Lazer': '🎮', 'Vestuário': '👗',
    'Estética/Autocuidado': '💅', 'Moradia': '🏠', 'Educação': '📚',
    'Viagem': '✈️', 'Pets': '🐾', 'Assinaturas': '📱',
    'Estacionamento': '🅿️', 'Juros/IOF': '📉', 'Nissan Sentra': '🚗',
    'Jeep Renegade': '🚙', 'Invest. na Casa': '🏡', 'Presentes': '🎁', 'Outros': '💰',
  }
  return map[category] || '💰'
}
