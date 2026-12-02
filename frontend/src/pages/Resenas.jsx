import { useEffect, useState } from 'react'
import api from '../services/api'

function Resenas() {
  const [resenas, setResenas] = useState([])
  const [games, setGames] = useState([])
  const [usuarioActual, setUsuarioActual] = useState(null)

  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState('Todos')
  const [juego, setJuego] = useState('')
  const [puntuacion, setPuntuacion] = useState(5)
  const [comentario, setComentario] = useState('')

  const [editando, setEditando] = useState(null)
  const [resenaPendienteEliminar, setResenaPendienteEliminar] = useState(null)

  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [eliminando, setEliminando] = useState(false)

  useEffect(() => {
    cargarDatos()
  }, [])

  const obtenerLista = (data) =>
    Array.isArray(data) ? data : data.results || []

  const cargarDatos = async () => {
    try {
      setCargando(true)

      const [respuestaResenas, respuestaJuegos] = await Promise.all([
        api.get('resenas/'),
        api.get('catalogo/games/'),
      ])

      setResenas(obtenerLista(respuestaResenas.data))
      setGames(obtenerLista(respuestaJuegos.data))

      try {
        const respuestaPerfil = await api.get('usuarios/perfil/')
        setUsuarioActual(respuestaPerfil.data)
      } catch {
        setUsuarioActual(null)
      }
    } catch (error) {
      console.error('Error cargando reseñas:', error)
      setMensaje(
        'No fue posible cargar las reseñas. Comprueba la conexión con Django.'
      )
    } finally {
      setCargando(false)
    }
  }

  const juegosDisponibles = [
    'Todos',
    ...new Set(resenas.map((resena) => resena.game_title)),
  ]

  const resenasFiltradas = resenas.filter((resena) => {
    const termino = busqueda.toLowerCase()

    const coincideBusqueda =
      (resena.game_title || '').toLowerCase().includes(termino) ||
      (resena.comment || '').toLowerCase().includes(termino) ||
      (resena.username || '').toLowerCase().includes(termino)

    const coincideJuego =
      filtro === 'Todos' || resena.game_title === filtro

    return coincideBusqueda && coincideJuego
  })

  const publicarResena = async (e) => {
    e.preventDefault()

    if (!usuarioActual) {
      setMensaje('Inicia sesión para publicar una reseña.')
      return
    }

    if (!juego || !comentario.trim()) {
      setMensaje('Selecciona un videojuego y escribe tu opinión.')
      return
    }

    try {
      setGuardando(true)
      setMensaje('')

      const datos = {
        game: Number(juego),
        rating: puntuacion,
        comment: comentario.trim(),
      }

      if (editando) {
        await api.patch(`resenas/${editando}/`, datos)
        setMensaje('¡Tu reseña se actualizó correctamente!')
      } else {
        await api.post('resenas/', datos)
        setMensaje('¡Tu reseña se publicó correctamente!')
      }

      setJuego('')
      setPuntuacion(5)
      setComentario('')
      setEditando(null)

      await cargarDatos()
    } catch (error) {
      console.error('Error guardando reseña:', error)

      if (error.response?.status === 401) {
        setMensaje('Tu sesión expiró. Inicia sesión nuevamente.')
      } else if (error.response?.status === 400) {
        const errores = error.response.data
        const detalle = Object.values(errores).flat().join(' ')

        setMensaje(
          detalle || 'No se pudo guardar la reseña. Revisa los datos.'
        )
      } else {
        setMensaje('Ocurrió un error al guardar la reseña.')
      }
    } finally {
      setGuardando(false)
    }
  }

  const prepararEdicion = (resena) => {
    setEditando(resena.id)
    setJuego(String(resena.game))
    setPuntuacion(resena.rating)
    setComentario(resena.comment)
    setMensaje('Estás editando tu reseña.')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelarEdicion = () => {
    setEditando(null)
    setJuego('')
    setPuntuacion(5)
    setComentario('')
    setMensaje('')
  }

  const confirmarEliminacion = async () => {
    if (!resenaPendienteEliminar || eliminando) return

    const id = resenaPendienteEliminar

    try {
      setEliminando(true)

      await api.delete(`resenas/${id}/`)

      setResenas((actuales) =>
        actuales.filter((resena) => resena.id !== id)
      )

      if (editando === id) {
        cancelarEdicion()
      }

      setMensaje('La reseña se eliminó correctamente.')
      setResenaPendienteEliminar(null)
    } catch (error) {
      console.error('Error eliminando reseña:', error)

      if (error.response?.status === 401) {
        setMensaje('Tu sesión expiró. Inicia sesión nuevamente.')
      } else if (error.response?.status === 403) {
        setMensaje('No tienes permiso para eliminar esta reseña.')
      } else {
        setMensaje('No fue posible eliminar la reseña.')
      }

      setResenaPendienteEliminar(null)
    } finally {
      setEliminando(false)
    }
  }

  const cancelarEliminacion = () => {
    if (eliminando) return
    setResenaPendienteEliminar(null)
  }

  const promedio = resenas.length
    ? (
        resenas.reduce(
          (total, resena) => total + resena.rating,
          0
        ) / resenas.length
      ).toFixed(1)
    : '0.0'

  const fechaFormato = (fecha) => {
    if (!fecha) return ''

    return new Date(fecha).toLocaleDateString('es-CL', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  if (cargando) {
    return (
      <main className="reviews-page">
        <header className="reviews-header">
          <span className="section-label">GAMEHUB</span>
          <h1>Cargando reseñas...</h1>
          <p>Estamos consultando las opiniones de la comunidad.</p>
        </header>
      </main>
    )
  }

  return (
    <main className="reviews-page">
      <header className="reviews-header">
        <span className="section-label">
          OPINIONES DE LA COMUNIDAD
        </span>

        <h1>
          Reseñas<span>.</span>
        </h1>

        <p>
          Descubre opiniones de otros jugadores y comparte
          tu experiencia con tus videojuegos favoritos.
        </p>
      </header>

      <section className="reviews-stats">
        <article className="review-stat-card">
          <div className="review-stat-icon">✎</div>
          <div>
            <strong>{resenas.length}</strong>
            <span>Reseñas publicadas</span>
          </div>
        </article>

        <article className="review-stat-card">
          <div className="review-stat-icon rating-icon">★</div>
          <div>
            <strong>{promedio} / 5</strong>
            <span>Valoración promedio</span>
          </div>
        </article>
      </section>

      <div className="reviews-layout">
        <section className="reviews-feed">
          <div className="reviews-toolbar">
            <input
              type="text"
              placeholder="Buscar por juego, usuario o comentario..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar reseñas"
            />

            <select
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              aria-label="Filtrar reseñas por videojuego"
            >
              {juegosDisponibles.map((opcion) => (
                <option key={opcion} value={opcion}>
                  {opcion === 'Todos'
                    ? 'Todos los videojuegos'
                    : opcion}
                </option>
              ))}
            </select>
          </div>

          <div className="reviews-feed-heading">
            <h2>Opiniones recientes</h2>
            <span>{resenasFiltradas.length} resultados</span>
          </div>

          {resenasFiltradas.length > 0 ? (
            resenasFiltradas.map((resena) => {
              const esPropia =
                usuarioActual &&
                resena.user === usuarioActual.id

              return (
                <article className="review-card" key={resena.id}>
                  <div className="review-card-header">
                    <div>
                      <h3>{resena.game_title}</h3>
                      <span className="review-author">
                        Publicado por {resena.username}
                      </span>
                    </div>

                    <div className="review-score">
                      ★ {resena.rating}
                      <span>/5</span>
                    </div>
                  </div>

                  <p className="review-comment">
                    {resena.comment}
                  </p>

                  <div className="review-card-footer">
                    <span>{fechaFormato(resena.created_at)}</span>
                    <span className="review-opinion-label">
                      Opinión de jugador
                    </span>
                  </div>

                  {esPropia && (
                    <div className="review-actions">
                      <button
                        type="button"
                        onClick={() => prepararEdicion(resena)}
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setResenaPendienteEliminar(resena.id)
                        }
                      >
                        Eliminar
                      </button>
                    </div>
                  )}
                </article>
              )
            })
          ) : (
            <div className="reviews-empty">
              <span>✎</span>
              <h3>No encontramos reseñas</h3>
              <p>
                {resenas.length === 0
                  ? 'Todavía no hay reseñas publicadas. ¡Sé el primero!'
                  : 'Prueba con otra búsqueda o filtro.'}
              </p>
            </div>
          )}
        </section>

        <aside className="reviews-sidebar">
          <div className="review-form-card">
            <span className="section-label">
              COMPARTE TU EXPERIENCIA
            </span>

            <h2>
              {editando ? 'Editar reseña' : 'Escribe una reseña'}
            </h2>

            {usuarioActual ? (
              <form onSubmit={publicarResena}>
                <label htmlFor="review-user">
                  Publicando como
                </label>

                <input
                  id="review-user"
                  type="text"
                  value={usuarioActual.username}
                  readOnly
                />

                <label htmlFor="review-game">
                  Videojuego
                </label>

                <select
                  id="review-game"
                  value={juego}
                  onChange={(e) => {
                    setJuego(e.target.value)
                    setMensaje('')
                  }}
                  required
                >
                  <option value="">Selecciona un videojuego</option>

                  {games.map((game) => (
                    <option key={game.id} value={game.id}>
                      {game.title}
                    </option>
                  ))}
                </select>

                <label htmlFor="review-score">
                  Tu puntuación
                </label>

                <select
                  id="review-score"
                  value={puntuacion}
                  onChange={(e) =>
                    setPuntuacion(Number(e.target.value))
                  }
                >
                  {[5, 4, 3, 2, 1].map((valor) => (
                    <option key={valor} value={valor}>
                      {'★'.repeat(valor)} {valor} / 5
                    </option>
                  ))}
                </select>

                <label htmlFor="review-comment">
                  Tu opinión
                </label>

                <textarea
                  id="review-comment"
                  placeholder="¿Qué te pareció el videojuego?"
                  value={comentario}
                  onChange={(e) => {
                    setComentario(e.target.value)
                    setMensaje('')
                  }}
                  maxLength={2000}
                  required
                />

                <div className="review-character-count">
                  {comentario.length}/2000 caracteres
                </div>

                <button type="submit" disabled={guardando}>
                  {guardando
                    ? 'Guardando...'
                    : editando
                      ? 'Guardar cambios'
                      : 'Publicar reseña'}
                </button>

                {editando && (
                  <button
                    type="button"
                    onClick={cancelarEdicion}
                  >
                    Cancelar edición
                  </button>
                )}
              </form>
            ) : (
              <p>
                Inicia sesión para publicar, editar y administrar
                tus propias reseñas.
              </p>
            )}

            {mensaje && (
              <p className="review-message" role="status">
                {mensaje}
              </p>
            )}
          </div>

          <div className="review-community-card">
            <span>✦</span>
            <h3>Nuestra comunidad</h3>
            <p>
              Comparte opiniones honestas y ayuda a otros jugadores
              a descubrir sus próximas aventuras.
            </p>
          </div>
        </aside>
      </div>

      {resenaPendienteEliminar !== null && (
        <div
          className="review-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              cancelarEliminacion()
            }
          }}
        >
          <section
            className="review-delete-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            aria-describedby="delete-modal-description"
          >
            <div className="review-delete-icon">
              <span>!</span>
            </div>

            <h2 id="delete-modal-title">
              Eliminar reseña
            </h2>

            <p id="delete-modal-description">
              ¿Estás seguro de que deseas eliminar tu reseña?
              Esta acción no se puede deshacer.
            </p>

            <div className="review-delete-actions">
              <button
                type="button"
                className="review-delete-cancel"
                onClick={cancelarEliminacion}
                disabled={eliminando}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="review-delete-confirm"
                onClick={confirmarEliminacion}
                disabled={eliminando}
              >
                {eliminando ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}

export default Resenas