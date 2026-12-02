import { useEffect, useState } from 'react'
import api from '../services/api'

function Favoritos() {
  const [juegos, setJuegos] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [plataforma, setPlataforma] = useState('Todas')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [eliminando, setEliminando] = useState([])

  useEffect(() => {
    obtenerFavoritos()
  }, [])

  const obtenerFavoritos = async () => {
    try {
      setCargando(true)
      setError('')

      const [respuestaFavoritos, respuestaCatalogo] = await Promise.all([
        api.get('biblioteca/favoritos/'),
        api.get('catalogo/games/'),
      ])

      const favoritos = Array.isArray(respuestaFavoritos.data)
        ? respuestaFavoritos.data
        : respuestaFavoritos.data.results || []

      const catalogo = Array.isArray(respuestaCatalogo.data)
        ? respuestaCatalogo.data
        : respuestaCatalogo.data.results || []

      const juegosCompletos = favoritos.map((favorito) => {
        const detalle = catalogo.find(
          (juego) => juego.id === favorito.game
        )

        return {
          ...favorito,
          titulo: favorito.game_title || detalle?.title || 'Videojuego',
          imagen: detalle?.cover || '',
          plataformas: detalle?.platforms || [],
          generos: detalle?.genres || [],
        }
      })

      setJuegos(juegosCompletos)
    } catch (err) {
      console.error('Error al cargar favoritos:', err)

      setError(
        'No fue posible cargar tus favoritos. Comprueba tu sesión e inténtalo nuevamente.'
      )
    } finally {
      setCargando(false)
    }
  }

  const eliminarFavorito = async (id) => {
    try {
      setEliminando((actuales) => [...actuales, id])

      await api.delete(`biblioteca/favoritos/${id}/`)

      setJuegos((actuales) =>
        actuales.filter((juego) => juego.id !== id)
      )
    } catch (err) {
      console.error('Error al eliminar favorito:', err)
      alert('No se pudo quitar el videojuego de favoritos.')
    } finally {
      setEliminando((actuales) =>
        actuales.filter((favoritoId) => favoritoId !== id)
      )
    }
  }

  const plataformas = [
    'Todas',
    ...new Set(
      juegos.flatMap((juego) => juego.plataformas)
    ),
  ]

  const juegosFiltrados = juegos.filter((juego) => {
    const coincideNombre = juego.titulo
      .toLowerCase()
      .includes(busqueda.toLowerCase())

    const coincidePlataforma =
      plataforma === 'Todas' ||
      juego.plataformas.includes(plataforma)

    return coincideNombre && coincidePlataforma
  })

  if (cargando) {
    return (
      <main className="favorites-page">
        <header className="favorites-header">
          <span className="section-label">
            GAMEHUB
          </span>
          <h1>
            Cargando <span>favoritos...</span>
          </h1>
          <p>Estamos preparando tu colección personal.</p>
        </header>
      </main>
    )
  }

  return (
    <main className="favorites-page">
      <header className="favorites-header">
        <span className="section-label">
          TU COLECCIÓN PERSONAL
        </span>

        <h1>
          Mis Favoritos<span>.</span>
        </h1>

        <p>
          Guarda los videojuegos que más te gustan y tenlos
          siempre a mano.
        </p>
      </header>

      {error ? (
        <div className="favorites-empty">
          <span>!</span>
          <h3>No pudimos cargar tus favoritos</h3>
          <p>{error}</p>
          <button type="button" onClick={obtenerFavoritos}>
            Reintentar
          </button>
        </div>
      ) : (
        <>
          <section className="favorites-summary">
            <div className="favorites-summary-icon">♥</div>

            <div>
              <strong>{juegos.length}</strong>
              <span>Videojuegos en favoritos</span>
            </div>
          </section>

          <section className="favorites-toolbar">
            <input
              type="search"
              placeholder="Buscar videojuego..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar videojuegos favoritos"
            />

            <select
              value={plataforma}
              onChange={(e) => setPlataforma(e.target.value)}
              aria-label="Filtrar por plataforma"
            >
              {plataformas.map((opcion) => (
                <option key={opcion} value={opcion}>
                  {opcion === 'Todas'
                    ? 'Todas las plataformas'
                    : opcion}
                </option>
              ))}
            </select>
          </section>

          <div className="favorites-results">
            <h2>Tu selección</h2>
            <span>{juegosFiltrados.length} resultados</span>
          </div>

          {juegosFiltrados.length > 0 ? (
            <section className="favorites-grid">
              {juegosFiltrados.map((juego) => (
                <article className="favorite-card" key={juego.id}>
                  <div className="favorite-cover-container">
                    {juego.imagen ? (
                      <img
                        src={juego.imagen}
                        alt={`Portada de ${juego.titulo}`}
                        className="favorite-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="game-cover-placeholder">
                        <span>🎮</span>
                        <p>Sin portada disponible</p>
                      </div>
                    )}

                    <span className="favorite-heart">♥</span>
                  </div>

                  <div className="favorite-card-content">
                    <h3>{juego.titulo}</h3>

                    <span className="favorite-genre">
                      {juego.generos.length
                        ? juego.generos
                            .map((genero) => genero.name)
                            .join(' · ')
                        : 'Sin género'}
                    </span>

                    <div className="favorite-platform">
                      Plataforma:{' '}
                      {juego.plataformas.length
                        ? juego.plataformas.join(', ')
                        : 'No especificada'}
                    </div>

                    <button
                      type="button"
                      className="favorite-remove-button"
                      disabled={eliminando.includes(juego.id)}
                      onClick={() => eliminarFavorito(juego.id)}
                    >
                      {eliminando.includes(juego.id)
                        ? 'Eliminando...'
                        : '♥ Quitar de favoritos'}
                    </button>
                  </div>
                </article>
              ))}
            </section>
          ) : (
            <div className="favorites-empty">
              <span>♡</span>

              <h3>
                {juegos.length === 0
                  ? 'Todavía no tienes favoritos'
                  : 'No encontramos videojuegos'}
              </h3>

              <p>
                {juegos.length === 0
                  ? 'Explora el catálogo y guarda tus videojuegos preferidos.'
                  : 'Prueba con otra búsqueda o plataforma.'}
              </p>

              {juegos.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setBusqueda('')
                    setPlataforma('Todas')
                  }}
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          )}
        </>
      )}
    </main>
  )
}

export default Favoritos
