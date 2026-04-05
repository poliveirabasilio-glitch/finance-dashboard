import { useState, useEffect, useCallback } from 'react'
import { supabase, toCamel, toSnake } from '../lib/supabase'
import { getIncome } from '../utils/storage'

export function useIncome() {
  const [income, setIncome] = useState(() => getIncome())

  const reload = useCallback(async () => {
    const { data, error } = await supabase.from('income').select('*').order('month', { ascending: false })
    if (!error && data && data.length > 0) setIncome(data.map(toCamel))
  }, [])

  useEffect(() => {
    reload()

    const onReady = () => reload()
    window.addEventListener('supabase-ready', onReady)

    const ch = supabase.channel('income_ch')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'income' }, reload)
      .subscribe()

    return () => {
      supabase.removeChannel(ch)
      window.removeEventListener('supabase-ready', onReady)
    }
  }, [reload])

  async function addIncome(data) {
    await supabase.from('income').insert(toSnake(data))
    await reload()
  }

  async function updateIncome(id, data) {
    await supabase.from('income').update(toSnake(data)).eq('id', id)
    await reload()
  }

  async function deleteIncome(id) {
    await supabase.from('income').delete().eq('id', id)
    await reload()
  }

  return { income, addIncome, updateIncome, deleteIncome }
}
