import { useCallback, useEffect, useMemo, useState } from 'react'
import { loadSite } from '../services/siteApi'
import { getTotals } from '../utils/finance'

export function useSiteData() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const reload = useCallback(async () => {
    try { setData(await loadSite()); setError('') }
    catch (err) { setError(err.message) }
  }, [])
  useEffect(() => { reload() }, [reload])
  const totals = useMemo(() => data && getTotals(data), [data])
  return { data, totals, error, reload }
}
