import { useCallback, useMemo, useState } from "react"

export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const
export type PageSizeOption = (typeof PAGE_SIZE_OPTIONS)[number]
export const DEFAULT_PAGE_SIZE: PageSizeOption = 10

export function usePagination<T>(
  items: readonly T[],
  initialPageSize: PageSizeOption = DEFAULT_PAGE_SIZE
) {
  const [page, setPageState] = useState(1)
  const [pageSize, setPageSizeState] = useState<PageSizeOption>(initialPageSize)

  const totalItems = items.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const startIndex = totalItems === 0 ? 0 : (safePage - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, totalItems)

  const pageItems = useMemo(
    () => items.slice(startIndex, endIndex),
    [items, startIndex, endIndex]
  )

  const setPage = useCallback(
    (next: number) => {
      setPageState(Math.min(Math.max(1, next), totalPages))
    },
    [totalPages]
  )

  const setPageSize = useCallback((nextSize: PageSizeOption) => {
    setPageSizeState(nextSize)
    setPageState(1)
  }, [])

  const resetPage = useCallback(() => {
    setPageState(1)
  }, [])

  return {
    page: safePage,
    pageSize,
    totalItems,
    totalPages,
    startIndex,
    endIndex,
    pageItems,
    setPage,
    setPageSize,
    resetPage,
  }
}
