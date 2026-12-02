import { useCallback, useEffect, useState } from 'react'
import api from '../services/api'

function obtenerResultados(data) {
  return Array.isArray(data) ? data : data?.results || []
}

function obtenerMensajeError(error) {
  const data = error.response?.data

  if (typeof data === 'string') return data
  if (data?.detail) return data.detail
  if (data?.content) return data.content[0]

  return 'Ocurrió un problema. Inténtalo nuevamente.'
}

function formatearFecha(fecha) {
  const diferencia = Math.max(
    0,
    Math.floor((Date.now() - new Date(fecha).getTime()) / 1000)
  )

  if (diferencia < 60) return 'Hace unos segundos'
  if (diferencia < 3600) return `Hace ${Math.floor(diferencia / 60)} minutos`
  if (diferencia < 86400) return `Hace ${Math.floor(diferencia / 3600)} horas`
  if (diferencia < 604800) return `Hace ${Math.floor(diferencia / 86400)} días`

  return new Date(fecha).toLocaleDateString('es-CL')
}

function obtenerIniciales(nombre = '') {
  return nombre
    .split(/[._\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('')
}

function Comunidad() {
  const [publicaciones, setPublicaciones] = useState([])
  const [misLikes, setMisLikes] = useState([])
  const [usuarioActual, setUsuarioActual] = useState(null)

  const [contenido, setContenido] = useState('')
  const [editandoId, setEditandoId] = useState(null)

  const [cargando, setCargando] = useState(true)
  const [publicando, setPublicando] = useState(false)
  const [accionesLikes, setAccionesLikes] = useState([])
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const autenticado = Boolean(
    localStorage.getItem('access') ||
    sessionStorage.getItem('access')
  )

  const cargarPublicaciones = useCallback(async () => {
    try {
      setError('')

      const respuesta = await api.get('comunidad/publicaciones/')

      setPublicaciones(obtenerResultados(respuesta.data))
    } catch (err) {
      setError(obtenerMensajeError(err))
    }
  }, [])

  const cargarDatos = useCallback(async () => {
    setCargando(true)
    setError('')

    try {
      const respuestaPublicaciones = await api.get(
        'comunidad/publicaciones/'
      )

      setPublicaciones(obtenerResultados(respuestaPublicaciones.data))

      if (autenticado) {
        const [respuestaLikes, respuestaPerfil] = await Promise.allSettled([
          api.get('comunidad/me-gusta/'),
          api.get('usuarios/perfil/'),
        ])

        if (respuestaLikes.status === 'fulfilled') {
          setMisLikes(obtenerResultados(respuestaLikes.value.data))
        } else {
          setMisLikes([])
        }

        if (respuestaPerfil.status === 'fulfilled') {
          setUsuarioActual(respuestaPerfil.value.data)
        } else {
          setUsuarioActual(null)
        }
      } else {
        setMisLikes([])
        setUsuarioActual(null)
      }
    } catch (err) {
      setError(obtenerMensajeError(err))
    } finally {
      setCargando(false)
    }
  }, [autenticado])

  useEffect(() => {
    cargarDatos()
  }, [cargarDatos])

  const publicar = async (e) => {
    e.preventDefault()

    if (!contenido.trim() || publicando) return

    if (!autenticado) {
      setError('Debes iniciar sesión para publicar.')
      return
    }

    setPublicando(true)
    setError('')
    setMensaje('')

    try {
      if (editandoId !== null) {
        await api.patch(
          `comunidad/publicaciones/${editandoId}/`,
          { content: contenido.trim() }
        )

        setMensaje('Tu publicación se actualizó correctamente.')
      } else {
        await api.post('comunidad/publicaciones/', {
          content: contenido.trim(),
        })

        setMensaje('Tu publicación se compartió correctamente.')
      }

      setContenido('')
      setEditandoId(null)

      await cargarDatos()
    } catch (err) {
      setError(obtenerMensajeError(err))
    } finally {
      setPublicando(false)
    }
  }

  const editarPublicacion = (publicacion) => {
    setEditandoId(publicacion.id)
    setContenido(publicacion.content)
    setMensaje('')
    setError('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const cancelarEdicion = () => {
    setEditandoId(null)
    setContenido('')
    setError('')
    setMensaje('')
  }

  const eliminarPublicacion = async (id) => {
    const confirmar = window.confirm(
      '¿Estás seguro de que deseas eliminar esta publicación? Esta acción no se puede deshacer.'
    )

    if (!confirmar) return

    setError('')
    setMensaje('')

    try {
      await api.delete(`comunidad/publicaciones/${id}/`)

      setPublicaciones((actuales) =>
        actuales.filter((publicacion) => publicacion.id !== id)
      )

      setMisLikes((actuales) =>
        actuales.filter((like) => like.post !== id)
      )

      setMensaje('La publicación fue eliminada correctamente.')
    } catch (err) {
      setError(obtenerMensajeError(err))
    }
  }

  const alternarLike = async (publicacion) => {
    if (!autenticado) {
      setError('Debes iniciar sesión para dar Me gusta.')
      return
    }

    if (accionesLikes.includes(publicacion.id)) return

    setAccionesLikes((actuales) => [...actuales, publicacion.id])
    setError('')

    try {
      if (publicacion.is_liked) {
        const likeExistente = misLikes.find(
          (like) => Number(like.post) === Number(publicacion.id)
        )

        if (!likeExistente) {
          await cargarDatos()
          setError('No se encontró tu reacción. Actualizamos los datos.')
          return
        }

        await api.delete(
          `comunidad/me-gusta/${likeExistente.id}/`
        )

        setMisLikes((actuales) =>
          actuales.filter((like) => like.id !== likeExistente.id)
        )

        setPublicaciones((actuales) =>
          actuales.map((item) =>
            item.id === publicacion.id
              ? {
                  ...item,
                  is_liked: false,
                  likes_count: Math.max(0, item.likes_count - 1),
                }
              : item
          )
        )
      } else {
        const respuesta = await api.post('comunidad/me-gusta/', {
          post: publicacion.id,
        })

        setMisLikes((actuales) => [...actuales, respuesta.data])

        setPublicaciones((actuales) =>
          actuales.map((item) =>
            item.id === publicacion.id
              ? {
                  ...item,
                  is_liked: true,
                  likes_count: item.likes_count + 1,
                }
              : item
          )
        )
      }
    } catch (err) {
      setError(obtenerMensajeError(err))

      await cargarPublicaciones()
    } finally {
      setAccionesLikes((actuales) =>
        actuales.filter((id) => id !== publicacion.id)
      )
    }
  }

  return (
    <main className="community-page">
      <header className="community-header">
        <span className="section-label">
          CONECTA CON OTROS JUGADORES
        </span>

        <h1>
          Comunidad<span>.</span>
        </h1>

        <p>
          Comparte tus experiencias, descubre nuevos videojuegos
          y conversa con otros miembros de GameHub.
        </p>
      </header>

      <div className="community-layout">
        <section className="community-feed">
          <form className="community-composer" onSubmit={publicar}>
            <h2>
              {editandoId !== null
                ? 'Editar publicación'
                : '¿Qué estás jugando?'}
            </h2>

            <textarea
              placeholder="Comparte algo con la comunidad..."
              value={contenido}
              onChange={(e) => setContenido(e.target.value)}
              maxLength={2000}
              required
            />

            <div className="composer-footer">
              <span>{contenido.length}/2000 caracteres</span>

              <div className="composer-buttons">
                {editandoId !== null && (
                  <button
                    type="button"
                    onClick={cancelarEdicion}
                    disabled={publicando}
                  >
                    Cancelar
                  </button>
                )}

                <button
                  type="submit"
                  disabled={!contenido.trim() || publicando || !autenticado}
                >
                  {publicando
                    ? 'Guardando...'
                    : editandoId !== null
                      ? 'Guardar cambios'
                      : 'Publicar'}
                </button>
              </div>
            </div>

            {!autenticado && (
              <p className="community-login-message">
                Inicia sesión para compartir publicaciones y reaccionar.
              </p>
            )}
          </form>

          {error && (
            <div className="community-error" role="alert">
              {error}
            </div>
          )}

          {mensaje && (
            <div className="community-success" role="status">
              {mensaje}
            </div>
          )}

          <div className="community-feed-heading">
            <h2>Publicaciones recientes</h2>
            <span>{publicaciones.length} publicaciones</span>
          </div>

          {cargando ? (
            <div className="community-empty">
              <p>Cargando publicaciones...</p>
            </div>
          ) : publicaciones.length > 0 ? (
            publicaciones.map((publicacion) => {
              const esAutor =
                usuarioActual &&
                Number(usuarioActual.id) === Number(publicacion.user)

              const usuario = publicacion.username || 'Jugador'

              return (
                <article
                  className="community-post"
                  key={publicacion.id}
                >
                  <div className="post-header">
                    <div
                      className="post-avatar"
                      style={{
                        backgroundColor: '#7665ff',
                      }}
                    >
                      {obtenerIniciales(usuario)}
                    </div>

                    <div className="post-user-info">
                      <strong>{usuario}</strong>
                      <span>
                        {formatearFecha(publicacion.created_at)}
                      </span>
                    </div>
                  </div>

                  <p className="post-content">
                    {publicacion.content}
                  </p>

                  <span className="post-game-tag">
                    General
                  </span>

                  <div className="post-actions">
                    <button
                      type="button"
                      className={
                        publicacion.is_liked
                          ? 'post-like liked'
                          : 'post-like'
                      }
                      onClick={() => alternarLike(publicacion)}
                      disabled={accionesLikes.includes(publicacion.id)}
                      aria-pressed={Boolean(publicacion.is_liked)}
                    >
                      {publicacion.is_liked ? '♥' : '♡'} Me gusta
                      ({publicacion.likes_count})
                    </button>

                    {esAutor && (
                      <div className="community-post-owner-actions">
                        <button
                          type="button"
                          onClick={() => editarPublicacion(publicacion)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          onClick={() => eliminarPublicacion(publicacion.id)}
                        >
                          Eliminar
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              )
            })
          ) : (
            <div className="community-empty">
              <h3>Aún no hay publicaciones</h3>
              <p>
                ¡Sé el primero en compartir algo con la comunidad!
              </p>
            </div>
          )}
        </section>

        <aside className="community-sidebar">
          <div className="community-info-card">
            <h3>Sobre GameHub</h3>
            <p>
              GameHub es un espacio para compartir tu pasión
              por los videojuegos, conocer jugadores y descubrir
              nuevas aventuras.
            </p>
          </div>

          <div className="community-info-card">
            <h3>Normas de comunidad</h3>
            <ul>
              <li>Respeta a los demás jugadores.</li>
              <li>Evita el contenido ofensivo.</li>
              <li>Comparte opiniones constructivas.</li>
              <li>Disfruta y participa.</li>
            </ul>
          </div>

          <div className="community-info-card community-highlight">
            <span className="community-highlight-icon">✦</span>
            <h3>Tu comunidad</h3>
            <p>
              Cada publicación ayuda a construir una comunidad
              gamer más activa.
            </p>
          </div>
        </aside>
      </div>
    </main>
  )
}

export default Comunidad