import { useState, useEffect, useCallback } from 'react'
import { supabase, toCamel, toSnake } from '../lib/supabase'
import { getAccounts } from '../utils/storage'

export function useAccounts() {
  const [accounts, setAccounts] = useState(() => getAccounts())

  const reload = useCallback(async () => {
    const { data, error } = await supabase.from('accounts').select('*').order('created_at')
    if (!error && data && data.length > 0) setAccounts(data.map(toCamel))
  }, [])

  useEffect(() => {
    reload()

    const onReady = () => reload()
    window.addEventListener('supabase-ready', onReady)

    const ch = supabase.channel('accounts_ch')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'accounts' }, reload)
      .subscribe()

    return () => {
      supabase.removeChannel(ch)
      window.removeEventListener('supabase-ready', onReady)
    }
  }, [reload])

  async function addAccount(data) {
    await supabase.from('accounts').insert(toSnake(data))
    await reload()
  }

  async function updateAccount(id, data) {
    await supabase.from('accounts').update(toSnake(data)).eq('id', id)
    await reload()
  }

  async function deleteAccount(id) {
    await supabase.from('accounts').delete().eq('id', id)
    await reload()
  }

  return { accounts, addAccount, updateAccount, deleteAccount }
}
