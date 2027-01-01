import { createContext, useContext } from 'react'

export interface DashboardSearchValue {
  query: string
  setQuery: (value: string) => void
}

export const DashboardSearchContext = createContext<DashboardSearchValue>({ query: '', setQuery: () => undefined })

export function useDashboardSearch() {
  return useContext(DashboardSearchContext)
}
