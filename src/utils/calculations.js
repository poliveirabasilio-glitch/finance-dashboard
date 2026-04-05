import { parseISO, getDate, getDaysInMonth, format, addMonths, subMonths } from 'date-fns'

/**
 * Returns the billing cycle {start, end} for a card in a given reference month.
 * Purchases on or before closingDay → current bill
 * Purchases after closingDay → next bill
 *
 * referenceMonth: 'YYYY-MM' string representing the bill month
 */
export function getBillingCycle(card, referenceMonth) {
  const [year, month] = referenceMonth.split('-').map(Number)
  const closingDay = card.closingDay

  // Cycle: (closingDay+1 of previous month) → (closingDay of current month)
  const prevMonth = new Date(year, month - 2, 1) // month-2 because month is 1-based
  const prevYear = prevMonth.getFullYear()
  const prevMonthNum = prevMonth.getMonth() + 1

  const maxPrev = getDaysInMonth(new Date(prevYear, prevMonthNum - 1))
  const maxCurr = getDaysInMonth(new Date(year, month - 1))

  const startDay = Math.min(closingDay + 1, maxPrev + 1)
  const endDay = Math.min(closingDay, maxCurr)

  // start = day after closing in previous month
  const start = `${prevYear}-${String(prevMonthNum).padStart(2, '0')}-${String(Math.min(closingDay + 1, maxPrev)).padStart(2, '0')}`
  const end = `${year}-${String(month).padStart(2, '0')}-${String(endDay).padStart(2, '0')}`

  return { start, end }
}

/**
 * Which bill month does a purchase date fall into for a given card?
 * Returns 'YYYY-MM'
 */
export function getBillMonth(card, purchaseDate) {
  const date = typeof purchaseDate === 'string' ? parseISO(purchaseDate) : purchaseDate
  const day = getDate(date)
  if (day <= card.closingDay) {
    // falls in current calendar month's bill
    return format(date, 'yyyy-MM')
  } else {
    // falls in next month's bill
    return format(addMonths(date, 1), 'yyyy-MM')
  }
}

/**
 * Get installment amount for a transaction in a specific bill month.
 * Returns 0 if the transaction doesn't have a installment in that month.
 */
export function getInstallmentAmount(transaction, card, referenceMonth) {
  const installments = transaction.installments || 1
  const purchaseDate = transaction.purchaseDate

  // Which bill month does the first installment land?
  const firstBillMonth = getBillMonth(card, purchaseDate)

  // Calculate offset in months
  const [fy, fm] = firstBillMonth.split('-').map(Number)
  const [ry, rm] = referenceMonth.split('-').map(Number)
  const monthOffset = (ry - fy) * 12 + (rm - fm)

  if (monthOffset < 0 || monthOffset >= installments) return 0
  return transaction.totalAmount / installments
}

/**
 * Get all transactions (with installment amounts) that appear in a bill.
 */
export function getTransactionsForBill(transactions, card, referenceMonth) {
  return transactions
    .filter(t => t.cardId === card.id)
    .map(t => ({
      ...t,
      installmentAmount: getInstallmentAmount(t, card, referenceMonth),
      installmentIndex: (() => {
        const firstBillMonth = getBillMonth(card, t.purchaseDate)
        const [fy, fm] = firstBillMonth.split('-').map(Number)
        const [ry, rm] = referenceMonth.split('-').map(Number)
        return (ry - fy) * 12 + (rm - fm) + 1
      })(),
    }))
    .filter(t => t.installmentAmount > 0)
}

/**
 * Total amount due for a card in a given bill month.
 */
export function getBillTotal(transactions, card, referenceMonth) {
  return getTransactionsForBill(transactions, card, referenceMonth)
    .reduce((sum, t) => sum + t.installmentAmount, 0)
}

/**
 * Get daily spending for a reference month across all transactions (no card filter).
 * Returns [{ day: 'DD', amount }]
 */
export function getDailySpending(transactions, referenceMonth) {
  const [year, month] = referenceMonth.split('-').map(Number)
  const daysInMonth = getDaysInMonth(new Date(year, month - 1))
  const days = {}

  for (let d = 1; d <= daysInMonth; d++) {
    days[d] = 0
  }

  transactions.forEach(t => {
    if (!t.purchaseDate) return
    const date = parseISO(t.purchaseDate)
    const tMonth = format(date, 'yyyy-MM')
    if (tMonth !== referenceMonth) return
    const day = getDate(date)
    const amount = t.totalAmount / (t.installments || 1)
    days[day] = (days[day] || 0) + amount
  })

  return Object.entries(days).map(([day, amount]) => ({
    day: String(day),
    amount: Math.round(amount * 100) / 100,
  }))
}

/**
 * Category spending for a reference month (purchase date in that month).
 * Returns [{ category, amount }]
 */
export function getCategorySpending(transactions, referenceMonth) {
  const map = {}
  transactions.forEach(t => {
    if (!t.purchaseDate) return
    const date = parseISO(t.purchaseDate)
    const tMonth = format(date, 'yyyy-MM')
    if (tMonth !== referenceMonth) return
    const amount = t.totalAmount / (t.installments || 1)
    map[t.category] = (map[t.category] || 0) + amount
  })
  return Object.entries(map)
    .map(([category, amount]) => ({ category, amount: Math.round(amount * 100) / 100 }))
    .sort((a, b) => b.amount - a.amount)
}

/**
 * Goal progress for a reference month.
 * Returns [{ category, limit, spent, remaining }]
 */
export function getGoalProgress(goals, transactions, referenceMonth) {
  const spending = getCategorySpending(transactions, referenceMonth)
  const spendMap = Object.fromEntries(spending.map(s => [s.category, s.amount]))

  return goals
    .filter(g => g.month === referenceMonth)
    .map(g => {
      const spent = spendMap[g.category] || 0
      return {
        category: g.category,
        limit: g.limit,
        spent,
        remaining: Math.max(0, g.limit - spent),
      }
    })
}

/**
 * Get all installments (across all cards) that land in a given month.
 * Returns enriched transaction objects with installmentAmount and installmentIndex.
 */
export function getAllInstallmentsForMonth(transactions, cards, referenceMonth) {
  const result = []
  cards.forEach(card => {
    const billTxs = getTransactionsForBill(transactions, card, referenceMonth)
    billTxs.forEach(t => {
      result.push({ ...t, _card: card })
    })
  })
  // deduplicate: same transaction can appear in multiple cards if cardId changes, keep by id+card
  return result.sort((a, b) => b.purchaseDate?.localeCompare(a.purchaseDate))
}

/**
 * Total amount still committed on a card's limit:
 * current bill + all future installments not yet paid.
 */
export function getTotalCommitted(transactions, card) {
  const [cy, cm] = format(new Date(), 'yyyy-MM').split('-').map(Number)

  return transactions
    .filter(t => t.cardId === card.id)
    .reduce((sum, t) => {
      const installments = t.installments || 1
      const perInstallment = t.totalAmount / installments
      const firstBillMonth = getBillMonth(card, t.purchaseDate)
      const [fy, fm] = firstBillMonth.split('-').map(Number)

      // How many months ahead is the first installment from current month?
      const offset = (cy - fy) * 12 + (cm - fm)

      if (offset >= installments) return sum // all installments already past
      const remaining = offset < 0 ? installments : installments - offset
      return sum + perInstallment * remaining
    }, 0)
}

/**
 * Monthly totals: income vs spending for a series of months.
 */
export function getMonthlyComparison(transactions, incomeList, months) {
  return months.map(month => {
    const spending = transactions
      .filter(t => t.purchaseDate && format(parseISO(t.purchaseDate), 'yyyy-MM') === month)
      .reduce((sum, t) => sum + t.totalAmount / (t.installments || 1), 0)

    const income = incomeList
      .filter(i => i.month === month)
      .reduce((sum, i) => sum + i.amount, 0)

    return { month, income: Math.round(income * 100) / 100, spending: Math.round(spending * 100) / 100 }
  })
}
