import { useQuery } from '@tanstack/react-query'
import { fetchAmbients, fetchCategories } from '../lib/ambients'

export function useAmbients() {
  return useQuery({
    queryKey: ['ambients'],
    queryFn: fetchAmbients,
  })
}

export function useCategories() {
    return useQuery({
        queryKey: ['categories'],
        queryFn: fetchCategories,
    })
}