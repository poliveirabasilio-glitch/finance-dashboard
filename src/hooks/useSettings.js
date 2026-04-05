import { useState, useEffect } from 'react'
import { supabase, toCamel, toSnake } from '../lib/supabase'
import { getSettings } from '../utils/storage'

export function useSettings() {
  const [settings, setSettings] = useState(() => getSettings())

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('settings').select('*').eq('id', 'default').single()
      if (data) setSettings(toCamel(data))
    }
    load()

    const ch = supabase.channel('settings_ch')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, load)
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [])

  async function updateSettings(newData) {
    const merged = { ...settings, ...newData }
    setSettings(merged)
    const { id: _id, createdAt: _c, ...fields } = merged
    await supabase.from('settings').upsert({ id: 'default', ...toSnake(fields) })
  }

  return { settings, updateSettings }
}
