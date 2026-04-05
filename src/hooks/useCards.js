import { useState, useEffect, useCallback } from 'react'
import { supabase, toCamel, toSnake } from '../lib/supabase'
import { getCards } from '../utils/storage'

export function useCards() {
  const [cards, setCards] = useState(() => getCards())

  const reload = useCallback(async () => {
    const { data, error } = await supabase.from('cards').select('*').order('created_at')
    if (!error && data && data.length > 0) setCards(data.map(toCamel))
  }, [])

  useEffect(() => {
    reload()

    const onReady = () => reload()
    window.addEventListener('supabase-ready', onReady)

    const ch = supabase.channel('cards_ch')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cards' }, reload)
      .subscribe()

    return () => {
      supabase.removeChannel(ch)
      window.removeEventListener('supabase-ready', onReady)
    }
  }, [reload])

  async function addCard(data) {
    await supabase.from('cards').insert(toSnake(data))
    await reload()
  }

  async function updateCard(id, data) {
    await supabase.from('cards').update(toSnake(data)).eq('id', id)
    await reload()
  }

  async function deleteCard(id) {
    await supabase.from('cards').delete().eq('id', id)
    await reload()
  }

  return { cards, addCard, updateCard, deleteCard }
}
