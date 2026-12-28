// @path src/hooks/use-toggle-todo.ts
// @why The documented optimistic update: cancel, snapshot, update, roll back on error, refetch at the end.
'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'

interface Todo {
  done: boolean
  id: string
  title: string
}

const todosKey = ['todos'] as const

async function patchTodo({ done, id }: Pick<Todo, 'done' | 'id'>): Promise<void> {
  const response = await fetch(`/api/todos/${encodeURIComponent(id)}`, {
    body: JSON.stringify({ done }),
    headers: { 'Content-Type': 'application/json' },
    method: 'PATCH',
  })
  if (!response.ok) {
    throw new Error('Failed to update the todo')
  }
}

export function useToggleTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: patchTodo,
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: todosKey })
      const previousTodos = queryClient.getQueryData<Todo[]>(todosKey)
      queryClient.setQueryData<Todo[]>(todosKey, todos =>
        todos?.map(todo => todo.id === variables.id ? { ...todo, done: variables.done } : todo))
      return { previousTodos }
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(todosKey, context?.previousTodos)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: todosKey }),
  })
}
