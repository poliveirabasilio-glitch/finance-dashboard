import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/formatters'
import { OwnerBadge } from '../shared/Badge'

export function CardItem({ card, billTotal, totalCommitted = 0, settings, onEdit, onDelete }) {
  const usedPct = card.limit > 0 ? Math.min((totalCommitted / card.limit) * 100, 100) : 0

  return (
    <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
      {/* Card visual header */}
      <div
        className="p-5 relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${card.color}cc, ${card.color})` }}
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-white/80 text-xs font-medium uppercase tracking-wider">Cartão</p>
            <p className="text-white text-lg font-bold mt-0.5">{card.name}</p>
            {card.lastFourDigits && (
              <p className="text-white/70 text-sm mt-1">•••• {card.lastFourDigits}</p>
            )}
          </div>
          <OwnerBadge owner={card.owner} settings={settings} />
        </div>
        <div className="mt-4 text-white">
          <p className="text-xs text-white/70">Limite</p>
          <p className="font-semibold">{formatCurrency(card.limit)}</p>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-slate-500 dark:text-slate-400">
            Fecha dia {card.closingDay} · Vence dia {card.dueDay}
          </span>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-600 dark:text-slate-300 font-medium">Fatura atual</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {formatCurrency(billTotal)}
            </span>
          </div>
          {totalCommitted > billTotal && (
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400 dark:text-slate-500">Total comprometido</span>
              <span className="text-slate-500 dark:text-slate-400">{formatCurrency(totalCommitted)}</span>
            </div>
          )}
          <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${usedPct}%`,
                backgroundColor: usedPct > 80 ? '#ef4444' : usedPct > 60 ? '#f59e0b' : card.color,
              }}
            />
          </div>
          <p className="text-xs text-slate-400 mt-1">{usedPct.toFixed(0)}% do limite comprometido</p>
        </div>

        <div className="flex gap-2 pt-1">
          <Link
            to={`/cartoes/${card.id}`}
            className="flex-1 text-center py-1.5 text-sm font-medium rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
          >
            Ver fatura
          </Link>
          <button
            onClick={() => onEdit(card)}
            className="px-3 py-1.5 text-sm rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            ✏️
          </button>
          <button
            onClick={() => onDelete(card.id)}
            className="px-3 py-1.5 text-sm rounded-lg bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  )
}
