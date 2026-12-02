import { useEffect, useState } from 'react'
import api from '../services/api'

function Catalogo() {
  const [games, setGames] = useState([])
  const [genres, setGenres] = useState([])
  const [juegosAgregados, setJuegosAgregados] = useState([])
  const [favoritos, setFavoritos] = useState([])

  const [agregando, setAgregando] = useState([])
  const [procesandoFavorito, setProcesandoFavorito] = useState([])
  const [mensajes, setMensajes] = useState({})

  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('Todos')

  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    obtenerCatalogo()
  }, [])

  const obtenerCatalogo = async () => {
    try {
      setCargando(true)
      setError('')

      const [respuestaJuegos, respuestaGeneros] = await Promise.all([
        api.get('catalogo/games/'),
        api.get('catalogo/genres/'),
      ])

      const listaJuegos = Array.isArray(respuestaJuegos.data)
        ? respuestaJuegos.data
        : respuestaJuegos.data.results || []

      const listaGeneros = Array.isArray(respuestaGeneros.data)
        ? respuestaGeneros.data
        : respuestaGeneros.data.results || []

      setGames(listaJuegos)
      setGenres(listaGeneros)

      // Consultar biblioteca y favoritos del usuario.
      try {
        const [respuestaBiblioteca, respuestaFavoritos] =
          await Promise.all([
            api.get('biblioteca/juegos/'),
            api.get('biblioteca/favoritos/'),
          ])

        const registrosBiblioteca = Array.isArray(respuestaBiblioteca.data)
          ? respuestaBiblioteca.data
          : respuestaBiblioteca.data.results || []

        const registrosFavoritos = Array.isArray(respuestaFavoritos.data)
          ? respuestaFavoritos.data
          : respuestaFavoritos.data.results || []

        setJuegosAgregados(
          registrosBiblioteca.map((registro) => registro.game)
        )

        setFavoritos(
          registrosFavoritos.map((registro) => ({
            id: registro.id,
            game: registro.game,
          }))
        )
      } catch (err) {
        console.warn(
          'No se pudo consultar la biblioteca o los favoritos:',
          err
        )
      }
    } catch (err) {
      console.error('Error al cargar catálogo:', err)

      setError(
        'No fue posible cargar el catálogo. Comprueba que Django esté funcionando.'
      )
    } finally {
      setCargando(false)
    }
  }

  const agregarBiblioteca = async (gameId) => {
    const token =
      localStorage.getItem('access') ||
      sessionStorage.getItem('access')

    if (!token) {
      setMensajes((actuales) => ({
        ...actuales,
        [gameId]: 'Inicia sesión para agregar videojuegos.',
      }))
      return
    }

    try {
      setAgregando((actuales) => [...actuales, gameId])

      setMensajes((actuales) => ({
        ...actuales,
        [gameId]: '',
      }))

      await api.post('biblioteca/juegos/', {
        game: gameId,
        status: 'pending',
        progress: 0,
      })

      setJuegosAgregados((actuales) => [...actuales, gameId])

      setMensajes((actuales) => ({
        ...actuales,
        [gameId]: '¡Videojuego agregado correctamente!',
      }))
    } catch (err) {
      console.error('Error al agregar videojuego:', err)

      if (err.response?.status === 401) {
        setMensajes((actuales) => ({
          ...actuales,
          [gameId]: 'Tu sesión expiró. Inicia sesión nuevamente.',
        }))
      } else if (err.response?.status === 400) {
        setJuegosAgregados((actuales) =>
          actuales.includes(gameId) ? actuales : [...actuales, gameId]
        )

        setMensajes((actuales) => ({
          ...actuales,
          [gameId]: 'Este videojuego ya está en tu biblioteca.',
        }))
      } else {
        setMensajes((actuales) => ({
          ...actuales,
          [gameId]: 'No se pudo agregar. Inténtalo nuevamente.',
        }))
      }
    } finally {
      setAgregando((actuales) =>
        actuales.filter((id) => id !== gameId)
      )
    }
  }

  const alternarFavorito = async (gameId) => {
    const token =
      localStorage.getItem('access') ||
      sessionStorage.getItem('access')

    if (!token) {
      setMensajes((actuales) => ({
        ...actuales,
        [gameId]: 'Inicia sesión para guardar favoritos.',
      }))
      return
    }

    const favoritoExistente = favoritos.find(
      (favorito) => favorito.game === gameId
    )

    try {
      setProcesandoFavorito((actuales) => [...actuales, gameId])

      setMensajes((actuales) => ({
        ...actuales,
        [gameId]: '',
      }))

      if (favoritoExistente) {
        await api.delete(
          `biblioteca/favoritos/${favoritoExistente.id}/`
        )

        setFavoritos((actuales) =>
          actuales.filter(
            (favorito) => favorito.game !== gameId
          )
        )

        setMensajes((actuales) => ({
          ...actuales,
          [gameId]: 'Videojuego eliminado de favoritos.',
        }))
      } else {
        const respuesta = await api.post('biblioteca/favoritos/', {
          game: gameId,
        })

        setFavoritos((actuales) => [
          ...actuales,
          {
            id: respuesta.data.id,
            game: respuesta.data.game,
          },
        ])

        setMensajes((actuales) => ({
          ...actuales,
          [gameId]: '¡Agregado a tus favoritos!',
        }))
      }
    } catch (err) {
      console.error('Error al actualizar favorito:', err)

      if (err.response?.status === 401) {
        setMensajes((actuales) => ({
          ...actuales,
          [gameId]: 'Tu sesión expiró. Inicia sesión nuevamente.',
        }))
      } else {
        setMensajes((actuales) => ({
          ...actuales,
          [gameId]: 'No se pudo actualizar el favorito.',
        }))
      }
    } finally {
      setProcesandoFavorito((actuales) =>
        actuales.filter((id) => id !== gameId)
      )
    }
  }

  const filteredGames = games.filter((game) => {
    const texto = search.toLowerCase()

    const matchesSearch =
      game.title?.toLowerCase().includes(texto) ||
      game.developer?.toLowerCase().includes(texto) ||
      game.publisher?.toLowerCase().includes(texto)

    const matchesGenre =
      genre === 'Todos' ||
      game.genres?.some((item) => String(item.id) === genre)

    return matchesSearch && matchesGenre
  })

  const limpiarFiltros = () => {
    setSearch('')
    setGenre('Todos')
  }

  if (cargando) {
    return (
      <section className="catalog-page">
        <div className="catalog-page-header">
          <span className="section-label">GAMEHUB</span>
          <h1>
            Cargando <span>catálogo...</span>
          </h1>
          <p>Estamos preparando tus próximos videojuegos.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="catalog-page">
      <div className="catalog-page-header">
        <span className="section-label">
          DESCUBRE NUEVOS MUNDOS
        </span>

        <h1>
          Explora el <span>catálogo.</span>
        </h1>

        <p>
          Descubre nuevos videojuegos, explora diferentes géneros
          y encuentra tu próxima aventura.
        </p>
      </div>

      <div className="catalog-toolbar">
        <div className="catalog-controls">
          <input
            type="search"
            placeholder="Buscar videojuegos..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Buscar videojuegos"
          />

          <select
            value={genre}
            onChange={(event) => setGenre(event.target.value)}
            aria-label="Filtrar por género"
          >
            <option value="Todos">Todos los géneros</option>

            {genres.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="catalog-results">
          <span>
            <strong>{filteredGames.length}</strong> videojuegos encontrados
          </span>
        </div>
      </div>

      {error && (
        <div className="auth-message auth-message-error">
          {error}
          <button type="button" onClick={obtenerCatalogo}>
            Reintentar
          </button>
        </div>
      )}

      {!error && filteredGames.length > 0 ? (
        <div className="game-grid">
          {filteredGames.map((game) => {
            const agregado = juegosAgregados.includes(game.id)
            const favorito = favoritos.some(
              (item) => item.game === game.id
            )
            const estaAgregando = agregando.includes(game.id)
            const estaProcesandoFavorito =
              procesandoFavorito.includes(game.id)

            return (
              <article className="game-card" key={game.id}>
                <div className="game-cover">
                  {game.cover ? (
                    <img
                      src={game.cover}
                      alt={`Portada de ${game.title}`}
                      loading="lazy"
                    />
                  ) : (
                    <div className="game-cover-placeholder">
                      <span>🎮</span>
                      <p>Sin portada disponible</p>
                    </div>
                  )}

                  <button
                    type="button"
                    className={`catalog-favorite-button ${
                      favorito ? 'is-favorite' : ''
                    }`}
                    disabled={estaProcesandoFavorito}
                    onClick={() => alternarFavorito(game.id)}
                    aria-label={
                      favorito
                        ? `Quitar ${game.title} de favoritos`
                        : `Agregar ${game.title} a favoritos`
                    }
                    aria-pressed={favorito}
                    title={
                      favorito
                        ? 'Quitar de favoritos'
                        : 'Agregar a favoritos'
                    }
                  >
                    {favorito ? '♥' : '♡'}
                  </button>
                </div>

                <div className="game-info">
                  <span className="game-genre">
                    {game.genres?.length
                      ? game.genres.map((item) => item.name).join(' · ')
                      : 'Sin género'}
                  </span>

                  <h3>{game.title}</h3>

                  <span className="game-platform">
                    {game.platforms?.length
                      ? game.platforms.join(' · ')
                      : 'Plataforma no especificada'}
                  </span>

                  <button
                    type="button"
                    className="library-add-button"
                    disabled={agregado || estaAgregando}
                    onClick={() => agregarBiblioteca(game.id)}
                  >
                    {estaAgregando
                      ? 'Agregando...'
                      : agregado
                        ? '✓ En mi biblioteca'
                        : '＋ Agregar a mi biblioteca'}
                  </button>

                  {mensajes[game.id] && (
                    <p className="library-add-message" role="status">
                      {mensajes[game.id]}
                    </p>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        !error && (
          <div className="catalog-empty">
            <span>⌕</span>

            <h2>
              {games.length === 0
                ? 'Todavía no hay videojuegos'
                : 'No encontramos videojuegos'}
            </h2>

            <p>
              {games.length === 0
                ? 'Pronto agregaremos nuevos títulos al catálogo.'
                : 'Prueba con otro nombre o selecciona otro género.'}
            </p>

            {(search || genre !== 'Todos') && (
              <button type="button" onClick={limpiarFiltros}>
                Limpiar filtros
              </button>
            )}
          </div>
        )
      )}
    </section>
  )
}

export default Catalogo
