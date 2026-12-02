import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function Perfil() {
  const [perfil, setPerfil] = useState(null)

  const [formulario, setFormulario] = useState({
    first_name: '',
    last_name: '',
    email: '',
    bio: '',
  })

  const [archivoAvatar, setArchivoAvatar] = useState(null)
  const [vistaPrevia, setVistaPrevia] = useState('')

  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [subiendoAvatar, setSubiendoAvatar] = useState(false)
  const [editando, setEditando] = useState(false)

  const [mensaje, setMensaje] = useState('')
  const [tipoMensaje, setTipoMensaje] = useState('')

  useEffect(() => {
    obtenerPerfil()
  }, [])

  useEffect(() => {
    if (!archivoAvatar) {
      setVistaPrevia('')
      return
    }

    const url = URL.createObjectURL(archivoAvatar)
    setVistaPrevia(url)

    return () => URL.revokeObjectURL(url)
  }, [archivoAvatar])

  const obtenerPerfil = async () => {
    try {
      const respuesta = await api.get('usuarios/perfil/')

      setPerfil(respuesta.data)

      setFormulario({
        first_name: respuesta.data.first_name || '',
        last_name: respuesta.data.last_name || '',
        email: respuesta.data.email || '',
        bio: respuesta.data.bio || '',
      })
    } catch (error) {
      setTipoMensaje('error')
      setMensaje(
        error.response?.data?.detail ||
        'No fue posible cargar tu perfil.'
      )
    } finally {
      setCargando(false)
    }
  }

  const manejarCambio = (e) => {
    const { name, value } = e.target

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }))
  }

  const seleccionarAvatar = (e) => {
    const archivo = e.target.files?.[0]

    if (!archivo) return

    if (!archivo.type.startsWith('image/')) {
      setTipoMensaje('error')
      setMensaje('Selecciona un archivo de imagen válido.')
      e.target.value = ''
      return
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setTipoMensaje('error')
      setMensaje('La imagen no puede superar los 5 MB.')
      e.target.value = ''
      return
    }

    setArchivoAvatar(archivo)
    setMensaje('')
  }

  const subirAvatar = async () => {
    if (!archivoAvatar) {
      setTipoMensaje('error')
      setMensaje('Primero selecciona una imagen.')
      return
    }

    try {
      setSubiendoAvatar(true)
      setMensaje('')

      const datos = new FormData()
      datos.append('avatar', archivoAvatar)

      const respuesta = await api.patch(
        'usuarios/perfil/',
        datos,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      )

      setPerfil(respuesta.data)
      setArchivoAvatar(null)

      setTipoMensaje('success')
      setMensaje('¡Tu fotografía de perfil se actualizó correctamente!')
    } catch (error) {
      const errores = error.response?.data

      setTipoMensaje('error')
      setMensaje(
        typeof errores === 'object' && errores !== null
          ? Object.values(errores).flat().join(' ')
          : 'No fue posible actualizar tu fotografía.'
      )
    } finally {
      setSubiendoAvatar(false)
    }
  }

  const guardarPerfil = async (e) => {
    e.preventDefault()

    try {
      setGuardando(true)
      setMensaje('')

      const respuesta = await api.patch(
        'usuarios/perfil/',
        formulario
      )

      setPerfil(respuesta.data)

      setFormulario({
        first_name: respuesta.data.first_name || '',
        last_name: respuesta.data.last_name || '',
        email: respuesta.data.email || '',
        bio: respuesta.data.bio || '',
      })

      setEditando(false)
      setTipoMensaje('success')
      setMensaje('¡Tu perfil se actualizó correctamente!')
    } catch (error) {
      const errores = error.response?.data

      setTipoMensaje('error')
      setMensaje(
        typeof errores === 'object' && errores !== null
          ? Object.values(errores).flat().join(' ')
          : 'No fue posible actualizar tu perfil.'
      )
    } finally {
      setGuardando(false)
    }
  }

  const cancelarEdicion = () => {
    setFormulario({
      first_name: perfil.first_name || '',
      last_name: perfil.last_name || '',
      email: perfil.email || '',
      bio: perfil.bio || '',
    })

    setEditando(false)
    setMensaje('')
  }

  if (cargando) {
    return (
      <section className="categories-section">
        <p>Cargando perfil...</p>
      </section>
    )
  }

  if (!perfil) {
    return (
      <section className="categories-section">
        <span className="section-label">GAMEHUB</span>
        <h2>No se pudo cargar tu perfil.</h2>

        <div className="auth-message auth-message-error">
          {mensaje}
        </div>

        <Link to="/" className="register-button">
          Volver al inicio
        </Link>
      </section>
    )
  }

  const avatarActual = vistaPrevia || perfil.avatar

  return (
    <section className="categories-section">
      <span className="section-label">GAMEHUB</span>

      <h2>
        MI <span>PERFIL</span>
      </h2>

      <p className="profile-description">
        Administra tu información personal y tu cuenta de jugador.
      </p>

      <div className="auth-card profile-card">

        <div className="profile-avatar">
          {avatarActual ? (
            <img
              src={avatarActual}
              alt="Fotografía de perfil"
              className="profile-avatar-image"
            />
          ) : (
            perfil.username?.charAt(0).toUpperCase() || 'G'
          )}
        </div>

        <h3 className="profile-username">
          {perfil.username}
        </h3>

        <p className="profile-email">
          {perfil.email}
        </p>

        <div className="avatar-upload">
          <label htmlFor="avatar">
            Cambiar fotografía de perfil
          </label>

          <input
            id="avatar"
            type="file"
            accept="image/*"
            onChange={seleccionarAvatar}
          />

          {archivoAvatar && (
            <button
              type="button"
              className="auth-submit"
              onClick={subirAvatar}
              disabled={subiendoAvatar}
            >
              {subiendoAvatar
                ? 'Subiendo fotografía...'
                : 'Guardar fotografía'}
            </button>
          )}
        </div>

        {mensaje && (
          <div
            className={`auth-message ${
              tipoMensaje === 'error'
                ? 'auth-message-error'
                : 'auth-message-success'
            }`}
            role="status"
          >
            {mensaje}
          </div>
        )}

        {editando ? (
          <form className="auth-form" onSubmit={guardarPerfil}>
            <div className="auth-field">
              <label htmlFor="first_name">Nombre</label>
              <input
                id="first_name"
                name="first_name"
                type="text"
                value={formulario.first_name}
                onChange={manejarCambio}
                placeholder="Tu nombre"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="last_name">Apellido</label>
              <input
                id="last_name"
                name="last_name"
                type="text"
                value={formulario.last_name}
                onChange={manejarCambio}
                placeholder="Tu apellido"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="email">Correo electrónico</label>
              <input
                id="email"
                name="email"
                type="email"
                value={formulario.email}
                onChange={manejarCambio}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="bio">Biografía</label>
              <textarea
                id="bio"
                name="bio"
                value={formulario.bio}
                onChange={manejarCambio}
                placeholder="Cuéntanos algo sobre ti..."
                rows={4}
              />
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={guardando}
            >
              {guardando ? 'Guardando cambios...' : 'Guardar cambios'}
            </button>

            <button
              type="button"
              className="profile-cancel"
              onClick={cancelarEdicion}
              disabled={guardando}
            >
              Cancelar
            </button>
          </form>
        ) : (
          <div className="profile-information">
            <div className="profile-data">
              <label>Nombre</label>
              <p>{perfil.first_name || 'No especificado'}</p>
            </div>

            <div className="profile-data">
              <label>Apellido</label>
              <p>{perfil.last_name || 'No especificado'}</p>
            </div>

            <div className="profile-data">
              <label>Correo electrónico</label>
              <p>{perfil.email || 'No especificado'}</p>
            </div>

            <div className="profile-data">
              <label>Biografía</label>
              <p>{perfil.bio || 'Todavía no has agregado una biografía.'}</p>
            </div>

            <button
              type="button"
              className="auth-submit"
              onClick={() => {
                setMensaje('')
                setEditando(true)
              }}
            >
              Editar perfil
            </button>
          </div>
        )}
      </div>

      <Link to="/" className="register-button profile-back">
        Volver al inicio
      </Link>
    </section>
  )
}

export default Perfil
