import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

function Login() {
  const [mostrarPassword, setMostrarPassword] = useState(false)
  const [recordarme, setRecordarme] = useState(false)
  const [usuario, setUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)

  const navigate = useNavigate()

  const iniciarSesion = async (e) => {
    e.preventDefault()
    setMensaje('')

    try {
      setCargando(true)

      const respuesta = await api.post('token/', {
        username: usuario.trim(),
        password: password,
      })

      const { access, refresh } = respuesta.data

      // Limpiar posibles tokens anteriores
      localStorage.removeItem('access')
      localStorage.removeItem('refresh')

      sessionStorage.removeItem('access')
      sessionStorage.removeItem('refresh')

      // Guardar los nuevos tokens
      const almacenamiento = recordarme ? localStorage : sessionStorage

      almacenamiento.setItem('access', access)
      almacenamiento.setItem('refresh', refresh)

      setMensaje('¡Inicio de sesión exitoso! Bienvenido a GameHub.')

      navigate('/')

    } catch (error) {
      const errores = error.response?.data

      if (errores?.detail) {
        setMensaje('Usuario o contraseña incorrectos.')
      } else if (!error.response) {
        setMensaje(
          'No se pudo conectar con el servidor. Comprueba que Django esté funcionando.'
        )
      } else {
        setMensaje('No fue posible iniciar sesión. Inténtalo nuevamente.')
      }

    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-logo">G</div>

        <span className="auth-label">BIENVENIDO DE NUEVO</span>

        <h1>
          Inicia sesión en <span>GameHub</span>
        </h1>

        <p className="auth-description">
          Accede a tu cuenta y continúa disfrutando de tu universo gamer.
        </p>

        <form className="auth-form" onSubmit={iniciarSesion}>
          <div className="auth-field">
            <label htmlFor="usuario">Nombre de usuario</label>

            <input
              id="usuario"
              type="text"
              placeholder="Tu nombre de jugador"
              value={usuario}
              onChange={(e) => {
                setUsuario(e.target.value)
                setMensaje('')
              }}
              autoComplete="username"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Contraseña</label>

            <div className="auth-password-wrapper">
              <input
                id="password"
                type={mostrarPassword ? 'text' : 'password'}
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setMensaje('')
                }}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="auth-show-password"
                onClick={() => setMostrarPassword(!mostrarPassword)}
              >
                {mostrarPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>

          <div className="auth-options">
            <label className="auth-remember">
              <input
                type="checkbox"
                checked={recordarme}
                onChange={(e) => setRecordarme(e.target.checked)}
              />
              Recordarme
            </label>

            <a
              href="mailto:soporte@gamehub.com?subject=Recuperar%20contrase%C3%B1a"
              className="auth-link"
            >
              ¿Olvidaste tu contraseña?
            </a>
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={cargando}
          >
            {cargando ? 'Iniciando sesión...' : 'Iniciar sesión'}
            {!cargando && <span>→</span>}
          </button>
        </form>

        {mensaje && (
          <div className="auth-message" role="status">
            {mensaje}
          </div>
        )}

        <div className="auth-register">
          ¿Todavía no tienes cuenta?{' '}
          <Link to="/registro">Regístrate aquí</Link>
        </div>

        <Link to="/" className="auth-back">
          ← Volver al inicio
        </Link>
      </section>
    </main>
  )
}

export default Login
