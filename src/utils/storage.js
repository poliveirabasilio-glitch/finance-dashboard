const KEYS = {
  CARDS: 'finance_cards',
  TRANSACTIONS: 'finance_transactions',
  ACCOUNTS: 'finance_accounts',
  INVESTMENTS: 'finance_investments',
  GOALS: 'finance_goals',
  INCOME: 'finance_income',
  SETTINGS: 'finance_settings',
  DARK_MODE: 'finance_dark_mode',
}

function get(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function getCards() { return get(KEYS.CARDS) || [] }
export function saveCards(data) { save(KEYS.CARDS, data) }

export function getTransactions() { return get(KEYS.TRANSACTIONS) || [] }
export function saveTransactions(data) { save(KEYS.TRANSACTIONS, data) }

export function getAccounts() { return get(KEYS.ACCOUNTS) || [] }
export function saveAccounts(data) { save(KEYS.ACCOUNTS, data) }

export function getInvestments() { return get(KEYS.INVESTMENTS) || [] }
export function saveInvestments(data) { save(KEYS.INVESTMENTS, data) }

export function getGoals() { return get(KEYS.GOALS) || [] }
export function saveGoals(data) { save(KEYS.GOALS, data) }

export function getIncome() { return get(KEYS.INCOME) || [] }
export function saveIncome(data) { save(KEYS.INCOME, data) }

export function getExpenses() {
  try { return JSON.parse(localStorage.getItem('finance_expenses') || '[]') } catch { return [] }
}

export function getSettings() {
  return get(KEYS.SETTINGS) || { userName: 'Priscila', partnerName: 'Paulo' }
}
export function saveSettings(data) { save(KEYS.SETTINGS, data) }

export function getDarkMode() { return get(KEYS.DARK_MODE) ?? false }
export function saveDarkMode(value) { save(KEYS.DARK_MODE, value) }

export function exportAll() {
  return {
    cards: getCards(),
    transactions: getTransactions(),
    accounts: getAccounts(),
    investments: getInvestments(),
    goals: getGoals(),
    income: getIncome(),
    expenses: JSON.parse(localStorage.getItem('finance_expenses') || '[]'),
    settings: getSettings(),
    exportedAt: new Date().toISOString(),
  }
}

export function importAll(data) {
  if (data.cards) saveCards(data.cards)
  if (data.transactions) saveTransactions(data.transactions)
  if (data.accounts) saveAccounts(data.accounts)
  if (data.investments) saveInvestments(data.investments)
  if (data.goals) saveGoals(data.goals)
  if (data.income) saveIncome(data.income)
  if (data.expenses) localStorage.setItem('finance_expenses', JSON.stringify(data.expenses))
  if (data.settings) saveSettings(data.settings)
}
