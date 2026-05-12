import { useState } from 'react'
import { Link } from 'react-router-dom'

function AuthForm({ mode, onSubmit, loading, errorMessage }) {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' })
  const isRegister = mode === 'register'

  const handleSubmit = async (event) => {
    event.preventDefault()
    await onSubmit(formData)
  }

  return (
    <section className="auth-card">
      <h1>{isRegister ? 'Inscription' : 'Connexion'}</h1>
      <p>{isRegister ? 'Cree ton compte pour gerer tes taches.' : 'Connecte-toi pour continuer.'}</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        {isRegister && (
          <input
            type="text"
            placeholder="Nom complet"
            value={formData.name}
            onChange={(event) => setFormData((prev) => ({ ...prev, name: event.target.value }))}
            required
          />
        )}
        <input
          type="email"
          placeholder="Adresse email"
          value={formData.email}
          onChange={(event) => setFormData((prev) => ({ ...prev, email: event.target.value }))}
          required
        />
        <input
          type="password"
          placeholder="Mot de passe (min 6 caracteres)"
          value={formData.password}
          onChange={(event) => setFormData((prev) => ({ ...prev, password: event.target.value }))}
          required
          minLength={6}
        />

        {errorMessage && <p className="form-error">{errorMessage}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Veuillez patienter...' : isRegister ? "S'inscrire" : 'Se connecter'}
        </button>
      </form>

      <p className="switch-auth">
        {isRegister ? 'Deja un compte ? ' : 'Pas de compte ? '}
        <Link to={isRegister ? '/login' : '/register'}>
          {isRegister ? 'Se connecter' : "S'inscrire"}
        </Link>
      </p>
    </section>
  )
}

export default AuthForm
