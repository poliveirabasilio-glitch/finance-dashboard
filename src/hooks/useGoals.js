import { useState, useEffect, useCallback } from 'react'
import { supabase, toCamel, toSnake } from '../lib/supabase'
import { getGoals } from '../utils/storage'

export function useGoals() {
  const [goals, setGoals] = useState(() => getGoals())

  const reload = useCallback(async () => {
    const { data, error } = await supabase.from('goals').select('*').order('created_at')
    if (!error && data && data.length > 0) setGoals(data.map(toCamel))
  }, [])

  useEffect(() => {
    reload()

    const onReady = () => reload()
    window.addEventListener('supabase-ready', onReady)

    const ch = supabase.channel('goals_ch')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'goals' }, reload)
      .subscribe()

    return () => {
      supabase.removeChannel(ch)
      window.removeEventListener('supabase-ready', onReady)
    }
  }, [reload])

  async function addGoal(data) {
    await supabase.from('goals').upsert(toSnake(data), { onConflict: 'category,month' })
    await reload()
  }

  async function updateGoal(id, data) {
    await supabase.from('goals').update(toSnake(data)).eq('id', id)
    await reload()
  }

  async function deleteGoal(id) {
    await supabase.from('goals').delete().eq('id', id)
    await reload()
  }

  return { goals, addGoal, updateGoal, deleteGoal }
}
