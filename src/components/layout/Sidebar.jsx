import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/cartoes', label: 'Cartões', icon: '💳' },
  { to: '/transacoes', label: 'Transações', icon: '📋' },
  { to: '/metas', label: 'Metas', icon: '🎯' },
  { to: '/contas', label: 'Contas', icon: '🏦' },
  { to: '/configuracoes', label: 'Configurações', icon: '⚙️' },
]

export function Sidebar({ dark, onToggleDark }) {
  return (
    <aside className="w-64 shrink-0 h-screen sticky top-0 flex flex-col bg-white dark:bg-[#1e293b] border-r border-slate-200 dark:border-slate-700">
      <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-700">
        <h1 className="text-lg font-bold text-indigo-600 dark:text-indigo-400">💰 Finance</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Controle do Casal</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`
            }
          >
            <span>{icon}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-slate-200 dark:border-slate-700">
        <button
          onClick={onToggleDark}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {dark ? '☀️ Modo Claro' : '🌙 Modo Escuro'}
        </button>
      </div>
    </aside>
  )
}
