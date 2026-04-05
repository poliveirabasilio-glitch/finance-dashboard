import { useState, useEffect, useCallback } from 'react'
import { supabase, toCamel, toSnake } from '../lib/supabase'
import { getTransactions } from '../utils/storage'

export function useTransactions() {
  const [transactions, setTransactions] = useState(() => getTransactions())

  const reload = useCallback(async () => {
    const { data, error } = await supabase.from('transactions').select('*').order('purchase_date', { ascending: false })
    if (!error && data && data.length > 0) setTransactions(data.map(toCamel))
  }, [])

  useEffect(() => {
    reload()

    const onReady = () => reload()
    window.addEventListener('supabase-ready', onReady)

    const ch = supabase.channel('transactions_ch')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, reload)
      .subscribe()

    return () => {
      supabase.removeChannel(ch)
      window.removeEventListener('supabase-ready', onReady)
    }
  }, [reload])

  async function addTransaction(data) {
    await supabase.from('transactions').insert(toSnake(data))
    await reload()
  }

  async function updateTransaction(id, data) {
    await supabase.from('transactions').update(toSnake(data)).eq('id', id)
    await reload()
  }

  async function deleteTransaction(id) {
    await supabase.from('transactions').delete().eq('id', id)
    await reload()
  }

  return { transactions, addTransaction, updateTransaction, deleteTransaction }
}
