import { useState } from 'react'

function TodoForm({ onAddTodo }) {
  const [title, setTitle] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    const cleanedTitle = title.trim()
    if (!cleanedTitle) return
    onAddTodo(cleanedTitle)
    setTitle('')
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Ajouter une nouvelle tache..."
        aria-label="Titre de la tache"
      />
      <button type="submit">Ajouter</button>
    </form>
  )
}

export default TodoForm
