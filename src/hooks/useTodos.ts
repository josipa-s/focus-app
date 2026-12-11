import { useCallback, useEffect, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { Todo } from '../types'
import { deleteTodo, fetchTodos, insertTodo, updateTodo } from '../lib/todos'

const STORAGE_KEY = 'focus-app:todos'

export type TodoSyncState = 'loading' | 'synced' | 'local'

type RemoteState = 'idle' | 'synced' | 'local'

function isTodo(value: unknown): value is Todo {
  if (!value || typeof value !== 'object') return false
  const todo = value as Record<string, unknown>
  return (
    typeof todo.id === 'string' &&
    typeof todo.text === 'string' &&
    typeof todo.done === 'boolean' &&
    typeof todo.createdAt === 'string'
  )
}

function readLocal(): Todo[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isTodo) : []
  } catch {
    return []
  }
}

function writeLocal(todos: Todo[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  } catch {
    // Private mode/quota: the in-memory list still works.
  }
}

function sortTodos(todos: Todo[]) {
  return [...todos].sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

function mergeTodos(local: Todo[], remote: Todo[]) {
  const merged = new Map(remote.map((todo) => [todo.id, todo]))
  for (const todo of local) {
    if (!merged.has(todo.id)) merged.set(todo.id, todo)
  }
  return sortTodos([...merged.values()])
}

export function useTodos(session: Session | null) {
  const userId = session?.user.id ?? null
  const [todos, setTodos] = useState<Todo[]>(readLocal)
  const [sync, setSync] = useState<{ userId: string | null; state: RemoteState }>({
    userId: null,
    state: 'local',
  })
  const todosRef = useRef(todos)
  const remoteRef = useRef(false)

  const status: TodoSyncState = !userId
    ? 'local'
    : sync.userId === userId && sync.state !== 'idle'
      ? sync.state
      : 'loading'

  useEffect(() => {
    todosRef.current = todos
  }, [todos])

  const markLocal = useCallback(() => {
    remoteRef.current = false
    setSync({ userId, state: 'local' })
  }, [userId])

  const commit = useCallback((next: Todo[]) => {
    const sorted = sortTodos(next)
    todosRef.current = sorted
    setTodos(sorted)
    writeLocal(sorted)
  }, [])

  // Load once per session user and merge remote rows into the local cache.
  useEffect(() => {
    let cancelled = false
    remoteRef.current = false
    if (!userId) return

    fetchTodos(userId)
      .then(async (remote) => {
        if (cancelled) return
        remoteRef.current = true
        const merged = mergeTodos(todosRef.current, remote)
        todosRef.current = merged
        setTodos(merged)
        writeLocal(merged)
        setSync({ userId, state: 'synced' })

        const remoteIds = new Set(remote.map((todo) => todo.id))
        const localOnly = merged.filter((todo) => !remoteIds.has(todo.id))
        const uploads = await Promise.allSettled(
          localOnly.map((todo) => insertTodo(todo, userId)),
        )
        if (uploads.some((result) => result.status === 'rejected')) markLocal()
      })
      .catch(() => {
        if (!cancelled) markLocal()
      })

    return () => {
      cancelled = true
    }
  }, [userId, markLocal])

  const addTodo = useCallback(
    (text: string) => {
      const trimmed = text.trim()
      if (!trimmed) return

      const todo: Todo = {
        id: crypto.randomUUID(),
        text: trimmed.slice(0, 500),
        done: false,
        createdAt: new Date().toISOString(),
      }
      commit([...todosRef.current, todo])

      if (userId && remoteRef.current) {
        insertTodo(todo, userId).catch(markLocal)
      }
    },
    [commit, markLocal, userId],
  )

  const toggleTodo = useCallback(
    (id: string) => {
      const target = todosRef.current.find((todo) => todo.id === id)
      if (!target) return

      commit(
        todosRef.current.map((todo) =>
          todo.id === id ? { ...todo, done: !todo.done } : todo,
        ),
      )

      if (userId && remoteRef.current) {
        updateTodo(id, { done: !target.done }).catch(markLocal)
      }
    },
    [commit, markLocal, userId],
  )

  const removeTodo = useCallback(
    (id: string) => {
      commit(todosRef.current.filter((todo) => todo.id !== id))

      if (userId && remoteRef.current) {
        deleteTodo(id).catch(markLocal)
      }
    },
    [commit, markLocal, userId],
  )

  const clearCompleted = useCallback(() => {
    const completed = todosRef.current.filter((todo) => todo.done)
    if (!completed.length) return

    commit(todosRef.current.filter((todo) => !todo.done))

    if (userId && remoteRef.current) {
      Promise.all(completed.map((todo) => deleteTodo(todo.id))).catch(markLocal)
    }
  }, [commit, markLocal, userId])

  return {
    todos,
    status,
    addTodo,
    toggleTodo,
    removeTodo,
    clearCompleted,
  }
}
