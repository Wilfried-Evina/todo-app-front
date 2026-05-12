function TodoItem({ todo, onToggleTodo, onDeleteTodo }) {
  return (
    <li className="todo-item">
      <label className="todo-main">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggleTodo(todo.id)}
          aria-label={`Marquer ${todo.title} comme terminee`}
        />
        <span className={todo.completed ? 'completed' : ''}>{todo.title}</span>
      </label>
      <button type="button" className="delete-btn" onClick={() => onDeleteTodo(todo.id)}>
        Supprimer
      </button>
    </li>
  )
}

export default TodoItem
