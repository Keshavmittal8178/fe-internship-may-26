import { useState, useEffect } from 'react'
import type { Item } from '../types'
import { searchItems } from '../services/mockApi'

export interface UseSearchReturn {
  query: string
  setQuery: (q: string) => void
  results: Item[]
  isLoading: boolean
  error: string | null
}

export function useSearch(): UseSearchReturn {
  // Get initial query from URL search params (bonus)
  const [query, setQuery] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('q') || ''
  })
  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Update URL parameter when search query changes
  useEffect(() => {
    const url = new URL(window.location.href)
    if (query.trim()) {
      url.searchParams.set('q', query)
    } else {
      url.searchParams.delete('q')
    }
    window.history.replaceState(null, '', url.pathname + url.search)
  }, [query])

  // Debounced search logic with stale-response prevention
  useEffect(() => {
    let active = true

    const timer = setTimeout(async () => {
      setIsLoading(true)
      setError(null)
      try {
        const data = await searchItems(query)
        if (active) {
          setResults(data)
          setIsLoading(false)
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to search items')
          setIsLoading(false)
        }
      }
    }, 300)

    // Cleanup pending timer and mark active flag as false on unmount/re-run
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query])

  return { query, setQuery, results, isLoading, error }
}

