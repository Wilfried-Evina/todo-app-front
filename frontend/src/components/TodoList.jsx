const COLUMNS = [
  { key: 'todo', title: 'A faire' },
  { key: 'in_progress', title: 'En cours' },
  { key: 'done', title: 'Terminees' },
]

function TodoList({ todos, onDeleteTodo, onMoveTodo }) {
  if (todos.length === 0) {
    return <p className="empty-state">Aucune tache pour ce filtre.</p>
  }

  return (
    <section className="board">
      {COLUMNS.map((column) => {
        const columnTodos = todos.filter((todo) => (todo.status || 'todo') === column.key)
        return (
          <article
            key={column.key}
            className="board-column"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              const todoId = event.dataTransfer.getData('todo-id')
              if (todoId) onMoveTodo(todoId, column.key)
            }}
          >
            <h3>{column.title}</h3>
            <div className="column-content">
              {columnTodos.map((todo) => (
                <div
                  key={todo.id}
                  className="todo-card-item"
                  draggable
                  onDragStart={(event) => event.dataTransfer.setData('todo-id', todo.id)}
                >
                  <p>{todo.title}</p>
                  <button type="button" className="delete-btn" onClick={() => onDeleteTodo(todo.id)}>
                    Supprimer
                  </button>
                </div>
              ))}
            </div>
          </article>
        )
      })}
    </section>
  )
}

export default TodoList
