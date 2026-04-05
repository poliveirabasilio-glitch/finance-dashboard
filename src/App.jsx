import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { migrateLocalStorageToSupabase } from './lib/migrate'
import { Sidebar } from './components/layout/Sidebar'
import { Dashboard } from './pages/Dashboard'
import { Cards } from './pages/Cards'
import { CardDetail } from './pages/CardDetail'
import { Transactions } from './pages/Transactions'
import { Goals } from './pages/Goals'
import { Accounts } from './pages/Accounts'
import { Settings } from './pages/Settings'
import { useDarkMode } from './hooks/useDarkMode'
import { useCards } from './hooks/useCards'
import { useTransactions } from './hooks/useTransactions'
import { useAccounts } from './hooks/useAccounts'
import { useInvestments } from './hooks/useInvestments'
import { useGoals } from './hooks/useGoals'
import { useIncome } from './hooks/useIncome'
import { useSettings } from './hooks/useSettings'
import { useExpenses } from './hooks/useExpenses'

export default function App() {
  const [dark, setDark] = useDarkMode()
  const { cards, addCard, updateCard, deleteCard } = useCards()
  const { transactions, addTransaction, updateTransaction, deleteTransaction } = useTransactions()
  const { accounts, addAccount, updateAccount, deleteAccount } = useAccounts()
  const { investments, addInvestment, updateInvestment, deleteInvestment } = useInvestments()
  const { goals, addGoal, updateGoal, deleteGoal } = useGoals()
  const { income, addIncome, updateIncome, deleteIncome } = useIncome()
  const { settings, updateSettings } = useSettings()
  const { expenses, addExpense, updateExpense, deleteExpense, deleteExpenseGroup } = useExpenses()

  useEffect(() => {
    migrateLocalStorageToSupabase()
  }, [])

  const _dbg = {
    cartoes: JSON.parse(localStorage.getItem('finance_cards') || '[]').length,
    transacoes: JSON.parse(localStorage.getItem('finance_transactions') || '[]').length,
    despesas: JSON.parse(localStorage.getItem('finance_expenses') || '[]').length,
    migrado: localStorage.getItem('sb_migrated_v1') || 'não',
  }

  const sharedProps = { cards, transactions, settings }

  return (
    <BrowserRouter>
      <div style={{position:'fixed',bottom:8,right:8,background:'#1e293b',color:'#94a3b8',fontSize:11,padding:'6px 10px',borderRadius:8,zIndex:9999,fontFamily:'monospace'}}>
        💾 localStorage → cartões:{_dbg.cartoes} transações:{_dbg.transacoes} despesas:{_dbg.despesas} | migrado:{_dbg.migrado}
      </div>
      <div className="flex min-h-screen">
        <Sidebar dark={dark} onToggleDark={() => setDark(d => !d)} />
        <main className="flex-1 p-6 overflow-y-auto min-w-0">
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  cards={cards}
                  transactions={transactions}
                  expenses={expenses}
                  accounts={accounts}
                  investments={investments}
                  income={income}
                  goals={goals}
                  settings={settings}
                />
              }
            />
            <Route
              path="/cartoes"
              element={
                <Cards
                  {...sharedProps}
                  onAdd={addCard}
                  onUpdate={updateCard}
                  onDelete={deleteCard}
                />
              }
            />
            <Route
              path="/cartoes/:id"
              element={
                <CardDetail
                  {...sharedProps}
                  onAddTransaction={addTransaction}
                  onUpdateTransaction={updateTransaction}
                  onDeleteTransaction={deleteTransaction}
                />
              }
            />
            <Route
              path="/transacoes"
              element={
                <Transactions
                  {...sharedProps}
                  expenses={expenses}
                  onAdd={addTransaction}
                  onUpdate={updateTransaction}
                  onDelete={deleteTransaction}
                  onAddExpense={addExpense}
                  onUpdateExpense={updateExpense}
                  onDeleteExpense={deleteExpense}
                  onDeleteExpenseGroup={deleteExpenseGroup}
                  income={income}
                  onAddIncome={addIncome}
                  onUpdateIncome={updateIncome}
                  onDeleteIncome={deleteIncome}
                />
              }
            />
            <Route
              path="/metas"
              element={
                <Goals
                  goals={goals}
                  transactions={transactions}
                  expenses={expenses}
                  onAdd={addGoal}
                  onUpdate={updateGoal}
                  onDelete={deleteGoal}
                />
              }
            />
            <Route
              path="/contas"
              element={
                <Accounts
                  accounts={accounts}
                  investments={investments}
                  settings={settings}
                  onAddAccount={addAccount}
                  onUpdateAccount={updateAccount}
                  onDeleteAccount={deleteAccount}
                  onAddInvestment={addInvestment}
                  onUpdateInvestment={updateInvestment}
                  onDeleteInvestment={deleteInvestment}
                />
              }
            />
            <Route
              path="/configuracoes"
              element={
                <Settings
                  settings={settings}
                  income={income}
                  onUpdateSettings={updateSettings}
                  dark={dark}
                  onToggleDark={() => setDark(d => !d)}
                  onAddIncome={addIncome}
                  onUpdateIncome={updateIncome}
                  onDeleteIncome={deleteIncome}
                />
              }
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
