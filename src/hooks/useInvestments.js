import { useState, useEffect, useCallback } from 'react'
import { supabase, toCamel, toSnake } from '../lib/supabase'
import { getInvestments } from '../utils/storage'

export function useInvestments() {
  const [investments, setInvestments] = useState(() => getInvestments())

  const reload = useCallback(async () => {
    const { data, error } = await supabase.from('investments').select('*').order('created_at')
    if (!error && data && data.length > 0) setInvestments(data.map(toCamel))
  }, [])

  useEffect(() => {
    reload()

    const onReady = () => reload()
    window.addEventListener('supabase-ready', onReady)

    const ch = supabase.channel('investments_ch')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'investments' }, reload)
      .subscribe()

    return () => {
      supabase.removeChannel(ch)
      window.removeEventListener('supabase-ready', onReady)
    }
  }, [reload])

  async function addInvestment(data) {
    await supabase.from('investments').insert(toSnake(data))
    await reload()
  }

  async function updateInvestment(id, data) {
    await supabase.from('investments').update(toSnake(data)).eq('id', id)
    await reload()
  }

  async function deleteInvestment(id) {
    await supabase.from('investments').delete().eq('id', id)
    await reload()
  }

  return { investments, addInvestment, updateInvestment, deleteInvestment }
}
