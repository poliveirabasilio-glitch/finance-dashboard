import { supabase, toSnake } from './supabase'
import { exportAll } from '../utils/storage'

const MIGRATION_KEY = 'sb_migrated_v1'

export async function migrateLocalStorageToSupabase() {
  try {
    const { data, error } = await supabase.from('cards').select('id').limit(1)
    if (error) return // Supabase not ready

    if (data && data.length > 0) {
      // Supabase already has data — all good
      localStorage.setItem(MIGRATION_KEY, 'true')
      window.dispatchEvent(new CustomEvent('supabase-ready'))
      return
    }

    // Supabase is empty — clear the flag so hooks don't overwrite localStorage with []
    localStorage.removeItem(MIGRATION_KEY)

    const all = exportAll()
    const hasData = [all.cards, all.transactions, all.expenses, all.income, all.accounts, all.investments, all.goals]
      .some(arr => arr && arr.length > 0)

    if (!hasData) {
      localStorage.setItem(MIGRATION_KEY, 'true')
      window.dispatchEvent(new CustomEvent('supabase-ready'))
      return
    }

    console.log('[Migration] Enviando dados para o Supabase...')

    if (all.cards?.length) await supabase.from('cards').insert(all.cards.map(toSnake))
    if (all.transactions?.length) await supabase.from('transactions').insert(all.transactions.map(toSnake))
    if (all.expenses?.length) await supabase.from('expenses').insert(all.expenses.map(toSnake))
    if (all.income?.length) await supabase.from('income').insert(all.income.map(toSnake))
    if (all.accounts?.length) await supabase.from('accounts').insert(all.accounts.map(toSnake))
    if (all.investments?.length) await supabase.from('investments').insert(all.investments.map(toSnake))
    if (all.goals?.length) await supabase.from('goals').upsert(all.goals.map(toSnake), { onConflict: 'category,month' })
    if (all.settings) {
      const s = all.settings
      await supabase.from('settings').upsert({
        id: 'default',
        user_name: s.userName || 'Priscila',
        partner_name: s.partnerName || 'Paulo',
        currency: s.currency || 'BRL',
      })
    }

    localStorage.setItem(MIGRATION_KEY, 'true')
    window.dispatchEvent(new CustomEvent('supabase-ready'))
    console.log('[Migration] Concluída!')
  } catch (e) {
    console.error('[Migration] Erro:', e)
  }
}
