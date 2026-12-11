import type { Todo } from '../types'
import { supabase } from './supabase'

type TodoRow = {
  id: string
  text: string
  done: boolean
  created_at: string
}

function toTodo(row: TodoRow): Todo {
  return {
    id: row.id,
    text: row.text,
    done: row.done,
    createdAt: row.created_at,
  }
}

export async function fetchTodos(userId: string): Promise<Todo[]> {
  const { data, error } = await supabase
    .from('todos')
    .select('id,text,done,created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })

  if (error) throw new Error(error.message)
  return ((data ?? []) as TodoRow[]).map(toTodo)
}

export async function insertTodo(todo: Todo, userId: string): Promise<void> {
  const { error } = await supabase.from('todos').upsert(
    {
      id: todo.id,
      user_id: userId,
      text: todo.text,
      done: todo.done,
      created_at: todo.createdAt,
    },
    { onConflict: 'id' },
  )

  if (error) throw new Error(error.message)
}

export async function updateTodo(id: string, patch: Partial<Pick<Todo, 'text' | 'done'>>): Promise<void> {
  const { error } = await supabase
    .from('todos')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) throw new Error(error.message)
}

export async function deleteTodo(id: string): Promise<void> {
  const { error } = await supabase.from('todos').delete().eq('id', id)

  if (error) throw new Error(error.message)
}
