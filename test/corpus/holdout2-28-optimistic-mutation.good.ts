// @path src/hooks/use-toggle-todo.ts
// @why The optimistic update from the TanStack Query docs, with a rollback on error.
import { useMutation, useQueryClient } from '@tanstack/react-query'

type Todo = { id: string, title: string, done: boolean }

const todosKey = ['todos'] as const

async function updateTodo({ id, done }: Pick<Todo, 'id' | 'done'>): Promise<void> {
  const response = await fetch(`/api/todos/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ done }),
  })

  if (!response.ok) {
    throw new Error(`Could not update todo: ${response.status}`)
  }
}

export function useToggleTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateTodo,
    onMutate: async ({ id, done }) => {
      await queryClient.cancelQueries({ queryKey: todosKey })
      const previousTodos = queryClient.getQueryData<Todo[]>(todosKey)

      queryClient.setQueryData<Todo[]>(todosKey, todos =>
        todos?.map(todo => (todo.id === id ? { ...todo, done } : todo)))

      return { previousTodos }
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(todosKey, context?.previousTodos)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: todosKey }),
  })
}
