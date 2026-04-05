import { useState, useEffect, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { supabase, toCamel, toSnake } from '../lib/supabase'
import { getExpenses } from '../utils/storage'

function addMonths(dateStr, n) {
  const [year, month, day] = dateStr.split('-').map(Number)
  const targetMonth = month - 1 + n
  const targetYear = year + Math.floor(targetMonth / 12)
  const targetMonthMod = ((targetMonth % 12) + 12) % 12
  const lastDay = new Date(targetYear, targetMonthMod + 1, 0).getDate()
  const d = new Date(targetYear, targetMonthMod, Math.min(day, lastDay))
  return d.toISOString().split('T')[0]
}

export function useExpenses() {
  const [expenses, setExpenses] = useState(() => getExpenses())

  const reload = useCallback(async () => {
    const { data, error } = await supabase.from('expenses').select('*').order('date', { ascending: false })
    if (!error && data && data.length > 0) setExpenses(data.map(toCamel))
  }, [])

  useEffect(() => {
    reload()

    const onReady = () => reload()
    window.addEventListener('supabase-ready', onReady)

    const ch = supabase.channel('expenses_ch')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'expenses' }, reload)
      .subscribe()

    return () => {
      supabase.removeChannel(ch)
      window.removeEventListener('supabase-ready', onReady)
    }
  }, [reload])

  async function addExpense(data) {
    const installments = data.installments || 1
    if (installments > 1) {
      const groupId = uuidv4()
      const perInstallment = Math.round((data.amount / installments) * 100) / 100
      const newItems = Array.from({ length: installments }, (_, i) => ({
        ...data,
        groupId,
        installmentNumber: i + 1,
        installments,
        totalAmount: data.amount,
        amount: perInstallment,
        date: addMonths(data.date, i),
      }))
      await supabase.from('expenses').insert(newItems.map(toSnake))
    } else {
      await supabase.from('expenses').insert(toSnake(data))
    }
    await reload()
  }

  async function updateExpense(id, data) {
    await supabase.from('expenses').update(toSnake(data)).eq('id', id)
    await reload()
  }

  async function deleteExpense(id) {
    await supabase.from('expenses').delete().eq('id', id)
    await reload()
  }

  async function deleteExpenseGroup(groupId) {
    await supabase.from('expenses').delete().eq('group_id', groupId)
    await reload()
  }

  return { expenses, addExpense, updateExpense, deleteExpense, deleteExpenseGroup }
}
