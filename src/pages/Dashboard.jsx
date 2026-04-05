import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line,
} from 'recharts'
import { formatCurrency, formatDate, currentMonth, formatMonth, monthsList } from '../utils/formatters'
import {
  getCategorySpending,
  getDailySpending,
  getGoalProgress,
  getMonthlyComparison,
  getBillTotal,
} from '../utils/calculations'
import { CATEGORY_COLORS } from '../data/categories'

export function Dashboard({ cards, transactions, expenses = [], accounts, investments, income, goals, settings }) {
  const [month, setMonth] = useState(currentMonth)
  const months = monthsList(6)

  const totalAccountBalance = useMemo(() => accounts.reduce((s, a) => s + (a.balance || 0), 0), [accounts])
  const totalInvested = useMemo(() => investments.reduce((s, i) => s + (i.amount || 0), 0), [investments])
  const totalBills = useMemo(() => cards.reduce((s, c) => s + getBillTotal(transactions, c, month), 0), [cards, transactions, month])
  const totalExpenses = useMemo(() => expenses.filter(e => e.date?.startsWith(month)).reduce((s, e) => s + e.amount, 0), [expenses, month])
  const totalIncome = useMemo(() => income.filter(i => i.month === month).reduce((s, i) => s + i.amount, 0), [income, month])

  // Merge card + direct expense categories for pie chart
  const categoryData = useMemo(() => {
    const cardCats = getCategorySpending(transactions, month)
    const map = Object.fromEntries(cardCats.map(c => [c.category, c.amount]))
    expenses.filter(e => e.date?.startsWith(month)).forEach(e => {
      map[e.category] = (map[e.category] || 0) + e.amount
    })
    return Object.entries(map).map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount)
  }, [transactions, expenses, month])

  const dailyData = useMemo(() => getDailySpending(transactions, month), [transactions, month])
  const goalData = useMemo(() => getGoalProgress(goals, transactions, month), [goals, transactions, month])
  const monthlyData = useMemo(() => getMonthlyComparison(transactions, income, months), [transactions, income, months])

  // Pagamentos pendentes nos próximos 7 dias (ou vencidos)
  const pendingWeek = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const in7days = new Date(today)
    in7days.setDate(today.getDate() + 7)

    return expenses
      .filter(e => {
        if (e.paid) return false
        if (!e.date) return false
        const d = new Date(e.date + 'T00:00:00')
        return d <= in7days
      })
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [expenses])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Dashboard</h1>
        <select
          value={month}
          onChange={e => setMonth(e.target.value)}
          className="text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {months.map(m => <option key={m} value={m}>{formatMonth(m)}</option>)}
        </select>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard title="Saldo em Contas" value={formatCurrency(totalAccountBalance)} icon="🏦" color="indigo" />
        <SummaryCard title="Investido" value={formatCurrency(totalInvested)} icon="📈" color="cyan" />
        <SummaryCard title="Fatura Cartão" value={formatCurrency(totalBills)} icon="💳" color="amber" />
        <SummaryCard title="Pagamentos Diretos" value={formatCurrency(totalExpenses)} icon="⚡" color="red" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-2 gap-4">
        <SummaryCard title="Total Gastos" value={formatCurrency(totalBills + totalExpenses)} icon="💸" color="slate" />
        <SummaryCard title="Renda do Mês" value={formatCurrency(totalIncome)} icon="💵" color="green" />
      </div>

      {/* Charts + Pending sidebar */}
      <div className="flex gap-4 items-start">
        {/* Charts area */}
        <div className="flex-1 min-w-0 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard title="Gastos por Categoria">
              {categoryData.length === 0 ? (
                <EmptyChart />
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={categoryData} dataKey="amount" nameKey="category" cx="50%" cy="50%" outerRadius={80} label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}>
                      {categoryData.map(entry => (
                        <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] || '#94a3b8'} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatCurrency(v)} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            <ChartCard title="Gastos por Dia">
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={dailyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `R$${v}`} />
                  <Tooltip formatter={(v) => formatCurrency(v)} />
                  <Line type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard title="Metas vs Gastos">
              {goalData.length === 0 ? (
                <EmptyChart text="Nenhuma meta definida para este mês" />
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={goalData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                    <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `R$${v}`} />
                    <Tooltip formatter={(v) => formatCurrency(v)} />
                    <Bar dataKey="spent" name="Gasto" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="limit" name="Meta" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                    <Legend />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            <ChartCard title="Renda vs Gastos (6 meses)">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} tickFormatter={m => m.slice(5)} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `R$${v}`} />
                  <Tooltip formatter={(v) => formatCurrency(v)} labelFormatter={m => formatMonth(m)} />
                  <Bar dataKey="income" name="Renda" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="spending" name="Gastos" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  <Legend />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>

        {/* Pending payments sidebar */}
        <div className="w-64 shrink-0">
          <PendingPanel expenses={pendingWeek} />
        </div>
      </div>
    </div>
  )
}

function SummaryCard({ title, value, icon, color }) {
  const colors = {
    indigo: 'from-indigo-500 to-indigo-600',
    cyan: 'from-cyan-500 to-cyan-600',
    amber: 'from-amber-500 to-amber-600',
    green: 'from-emerald-500 to-emerald-600',
    red: 'from-rose-500 to-rose-600',
    slate: 'from-slate-500 to-slate-600',
  }
  return (
    <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
      <div className={`inline-flex w-10 h-10 rounded-xl items-center justify-center text-lg bg-gradient-to-br ${colors[color]} mb-3`}>
        {icon}
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
      <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-0.5">{value}</p>
    </div>
  )
}

function ChartCard({ title, children }) {
  return (
    <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">{title}</h3>
      {children}
    </div>
  )
}

function EmptyChart({ text = 'Nenhuma transação neste mês' }) {
  return (
    <div className="h-[250px] flex items-center justify-center text-slate-400 dark:text-slate-500 text-sm">
      {text}
    </div>
  )
}

function PendingPanel({ expenses }) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  function diff(dateStr) {
    return Math.round((new Date(dateStr + 'T00:00:00') - today) / 86400000)
  }

  function urgencyLabel(d) {
    if (d < 0) return `${Math.abs(d)}d atraso`
    if (d === 0) return 'Hoje'
    if (d === 1) return 'Amanhã'
    return `${d}d`
  }

  function dotColor(d) {
    if (d < 0)  return 'bg-red-500'
    if (d === 0) return 'bg-orange-500'
    if (d <= 3)  return 'bg-amber-400'
    return 'bg-yellow-300'
  }

  function badgeColor(d) {
    if (d < 0)  return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
    if (d === 0) return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
    if (d <= 3)  return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
    return 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
  }

  const total = expenses.reduce((s, e) => s + e.amount, 0)
  const hasUrgent = expenses.some(e => diff(e.date) <= 0)

  return (
    <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
      {/* Header */}
      <div className={`px-4 py-3 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2 ${hasUrgent ? 'bg-red-50 dark:bg-red-900/10' : ''}`}>
        <span className="text-base">{hasUrgent ? '🚨' : '🔔'}</span>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">Pendentes esta semana</p>
          <p className="text-xs text-slate-400">{expenses.length} item{expenses.length > 1 ? 's' : ''} · {formatCurrency(total)}</p>
        </div>
      </div>

      {/* Lista compacta */}
      <div className="divide-y divide-slate-100 dark:divide-slate-700/50 max-h-[520px] overflow-y-auto">
        {expenses.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">Nenhum pendente 🎉</p>
        ) : (
          expenses.map(e => {
            const d = diff(e.date)
            return (
              <div key={e.id} className="px-4 py-3 flex items-start gap-2">
                <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${dotColor(d)}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 flex-wrap">
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">{e.description}</p>
                    {e.fileData && (
                      <a href={e.fileData} download={e.fileName} target="_blank" rel="noreferrer" className="text-blue-400 hover:text-blue-600 text-xs" title="Baixar boleto">📎</a>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${badgeColor(d)}`}>
                      {urgencyLabel(d)}
                    </span>
                    <span className="text-[10px] text-slate-400">{formatDate(e.date)}</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 shrink-0">{formatCurrency(e.amount)}</span>
              </div>
            )
          })
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-700">
        <Link to="/transacoes" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">
          Ver todos os pagamentos →
        </Link>
      </div>
    </div>
  )
}
