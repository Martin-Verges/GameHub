import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function Registro() {
  const [usuario, setUsuario] = useState('')
  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [correo, setCorreo] = useState('')
  const [password, setPassword] = useState('')
  const [confirmarPassword, setConfirmarPassword] = useState('')
  const [aceptarTerminos, setAceptarTerminos] = useState(false)
  const [mostrarPassword, setMostrarPassword] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [tipoMensaje, setTipoMensaje] = useState('')
  const [cargando, setCargando] = useState(false)

  const registrar = async (e) => {
    e.preventDefault()
    setMensaje('')

    if (usuario.trim().length < 3) {
      setTipoMensaje('error')
      setMensaje('El nombre de usuario debe tener al menos 3 caracteres.')
      return
    }

    if (password.length < 8) {
      setTipoMensaje('error')
      setMensaje('La contraseña debe tener al menos 8 caracteres.')
      return
    }

    if (password !== confirmarPassword) {
      setTipoMensaje('error')
      setMensaje('Las contraseñas no coinciden.')
      return
    }

    if (!aceptarTerminos) {
      setTipoMensaje('error')
      setMensaje('Debes aceptar los términos y condiciones.')
      return
    }

    try {
      setCargando(true)

      const respuesta = await api.post('usuarios/registro/', {
        username: usuario.trim(),
        email: correo.trim(),
        first_name: nombre.trim(),
        last_name: apellido.trim(),
        password: password,
      })

      setTipoMensaje('success')
      setMensaje(
        `¡Cuenta creada correctamente! Bienvenido a GameHub, ${respuesta.data.username}. Ya puedes iniciar sesión.`
      )

      setUsuario('')
      setNombre('')
      setApellido('')
      setCorreo('')
      setPassword('')
      setConfirmarPassword('')
      setAceptarTerminos(false)

    } catch (error) {
      setTipoMensaje('error')

      const errores = error.response?.data

      if (errores && typeof errores === 'object') {
        const primerError = Object.values(errores).flat()[0]
        setMensaje(
          primerError || 'No fue posible completar el registro.'
        )
      } else {
        setMensaje(
          'No se pudo conectar con el servidor. Comprueba que Django esté funcionando.'
        )
      }

    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-logo">G</div>

        <span className="auth-label">ÚNETE A NUESTRA COMUNIDAD</span>

        <h1>
          Crea tu cuenta en <span>GameHub</span>
        </h1>

        <p className="auth-description">
          Regístrate y comienza a formar parte de nuestra comunidad gamer.
        </p>

        <form className="auth-form" onSubmit={registrar}>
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
              minLength={3}
              maxLength={30}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="nombre">Nombre (opcional)</label>
            <input
              id="nombre"
              type="text"
              placeholder="Tu nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              autoComplete="given-name"
              maxLength={150}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="apellido">Apellido (opcional)</label>
            <input
              id="apellido"
              type="text"
              placeholder="Tu apellido"
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              autoComplete="family-name"
              maxLength={150}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="correo">Correo electrónico</label>
            <input
              id="correo"
              type="email"
              placeholder="ejemplo@correo.com"
              value={correo}
              onChange={(e) => {
                setCorreo(e.target.value)
                setMensaje('')
              }}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Contraseña</label>

            <div className="auth-password-wrapper">
              <input
                id="password"
                type={mostrarPassword ? 'text' : 'password'}
                placeholder="Mínimo 8 caracteres"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setMensaje('')
                }}
                autoComplete="new-password"
                minLength={8}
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

          <div className="auth-field">
            <label htmlFor="confirmar">Confirmar contraseña</label>
            <input
              id="confirmar"
              type={mostrarPassword ? 'text' : 'password'}
              placeholder="Repite tu contraseña"
              value={confirmarPassword}
              onChange={(e) => {
                setConfirmarPassword(e.target.value)
                setMensaje('')
              }}
              autoComplete="new-password"
              required
            />
          </div>

          <label className="auth-terms">
            <input
              type="checkbox"
              checked={aceptarTerminos}
              onChange={(e) => {
                setAceptarTerminos(e.target.checked)
                setMensaje('')
              }}
            />

            <span>
              Acepto los términos y condiciones y las políticas de privacidad
              de GameHub.
            </span>
          </label>

          <button
            type="submit"
            className="auth-submit"
            disabled={cargando}
          >
            {cargando ? 'Creando cuenta...' : 'Crear cuenta'}
            {!cargando && <span>→</span>}
          </button>
        </form>

        {mensaje && (
          <div
            className={
              tipoMensaje === 'error'
                ? 'auth-message auth-message-error'
                : 'auth-message auth-message-success'
            }
            role="status"
          >
            {mensaje}
          </div>
        )}

        <div className="auth-register">
          ¿Ya tienes una cuenta?{' '}
          <Link to="/login">Inicia sesión</Link>
        </div>

        <Link to="/" className="auth-back">
          ← Volver al inicio
        </Link>
      </section>
    </main>
  )
}

export default Registro