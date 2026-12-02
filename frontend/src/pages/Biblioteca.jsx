import { useEffect, useState } from 'react'
import api from '../services/api'

const estados = [
  { value: 'pending', label: 'Pendiente' },
  { value: 'playing', label: 'Jugando' },
  { value: 'completed', label: 'Completado' },
  { value: 'paused', label: 'En pausa' },
  { value: 'dropped', label: 'Abandonado' },
]

function Biblioteca() {
  const [juegos, setJuegos] = useState([])
  const [progresos, setProgresos] = useState({})
  const [filtro, setFiltro] = useState('Todos')
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState({})

  useEffect(() => {
    obtenerBiblioteca()
  }, [])

  const obtenerBiblioteca = async () => {
    try {
      setCargando(true)
      setError('')

      const [bibliotecaResponse, catalogoResponse] = await Promise.all([
        api.get('biblioteca/juegos/'),
        api.get('catalogo/games/'),
      ])

      const registros = bibliotecaResponse.data.results ?? bibliotecaResponse.data
      const catalogo = catalogoResponse.data.results ?? catalogoResponse.data

      const juegosCompletos = registros.map((registro) => {
        const detalle = catalogo.find(
          (juego) => juego.id === registro.game
        )

        return {
          ...registro,
          titulo: registro.game_title || detalle?.title || 'Videojuego',
          imagen: detalle?.cover || '',
          plataformas: detalle?.platforms || [],
        }
      })

      setJuegos(juegosCompletos)
      setProgresos(
        Object.fromEntries(
          juegosCompletos.map((juego) => [
            juego.id,
            juego.progress,
          ])
        )
      )
    } catch (err) {
      console.error('Error al cargar biblioteca:', err)
      setError('No fue posible cargar tu biblioteca. Comprueba tu sesión e inténtalo nuevamente.')
    } finally {
      setCargando(false)
    }
  }

  const cambiarEstado = async (id, nuevoEstado) => {
    const juegoAnterior = juegos.find((juego) => juego.id === id)
    if (!juegoAnterior) return

    const nuevoProgreso =
      nuevoEstado === 'completed'
        ? 100
        : nuevoEstado === 'pending'
          ? 0
          : juegoAnterior.progress

    try {
      setGuardando((actual) => ({ ...actual, [id]: true }))

      const response = await api.patch(`biblioteca/juegos/${id}/`, {
        status: nuevoEstado,
        progress: nuevoProgreso,
      })

      setJuegos((actuales) =>
        actuales.map((juego) =>
          juego.id === id
            ? { ...juego, ...response.data }
            : juego
        )
      )

      setProgresos((actuales) => ({
        ...actuales,
        [id]: nuevoProgreso,
      }))
    } catch (err) {
      console.error('Error al cambiar estado:', err)
      alert('No se pudo actualizar el estado del videojuego.')
    } finally {
      setGuardando((actual) => ({ ...actual, [id]: false }))
    }
  }

  const guardarProgreso = async (id) => {
    const progreso = Number(progresos[id])

    try {
      setGuardando((actual) => ({ ...actual, [id]: true }))

      const response = await api.patch(`biblioteca/juegos/${id}/`, {
        progress: progreso,
      })

      setJuegos((actuales) =>
        actuales.map((juego) =>
          juego.id === id
            ? { ...juego, ...response.data }
            : juego
        )
      )
    } catch (err) {
      console.error('Error al guardar progreso:', err)
      alert('No se pudo guardar el progreso.')
    } finally {
      setGuardando((actual) => ({ ...actual, [id]: false }))
    }
  }

  const juegosFiltrados = juegos.filter((juego) => {
    const coincideEstado =
      filtro === 'Todos' ||
      juego.status === filtro

    const coincideBusqueda = juego.titulo
      .toLowerCase()
      .includes(busqueda.toLowerCase())

    return coincideEstado && coincideBusqueda
  })

  const total = juegos.length
  const completados = juegos.filter(
    (juego) => juego.status === 'completed'
  ).length
  const jugando = juegos.filter(
    (juego) => juego.status === 'playing'
  ).length
  const pendientes = juegos.filter(
    (juego) => juego.status === 'pending'
  ).length

  const nombreEstado = (valor) =>
    estados.find((estado) => estado.value === valor)?.label || valor

  if (cargando) {
    return (
      <section className="library-page">
        <h2>Cargando tu biblioteca...</h2>
      </section>
    )
  }

  return (
    <section className="library-page">
      <header className="library-header">
        <span className="section-label">TU ESPACIO PERSONAL</span>

        <h1>
          Mi Biblioteca<span>.</span>
        </h1>

        <p>
          Organiza tus videojuegos, administra tus aventuras
          y lleva un seguimiento de tu progreso.
        </p>
      </header>

      {error && (
        <div className="library-empty">
          <p>{error}</p>
          <button type="button" onClick={obtenerBiblioteca}>
            Reintentar
          </button>
        </div>
      )}

      {!error && (
        <>
          <div className="library-stats">
            <article className="library-stat-card">
              <span className="library-stat-icon">🎮</span>
              <strong>{total}</strong>
              <span>Juegos en biblioteca</span>
            </article>

            <article className="library-stat-card">
              <span className="library-stat-icon">▶</span>
              <strong>{jugando}</strong>
              <span>Jugando actualmente</span>
            </article>

            <article className="library-stat-card">
              <span className="library-stat-icon">✓</span>
              <strong>{completados}</strong>
              <span>Juegos completados</span>
            </article>

            <article className="library-stat-card">
              <span className="library-stat-icon">◷</span>
              <strong>{pendientes}</strong>
              <span>Juegos pendientes</span>
            </article>
          </div>

          <div className="library-toolbar">
            <input
              type="search"
              placeholder="Buscar videojuego..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar videojuego en biblioteca"
            />

            <div className="library-filters">
              {['Todos', ...estados.map((estado) => estado.value)].map(
                (estado) => (
                  <button
                    key={estado}
                    type="button"
                    className={filtro === estado ? 'active' : ''}
                    onClick={() => setFiltro(estado)}
                  >
                    {estado === 'Todos' ? 'Todos' : nombreEstado(estado)}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="library-results">
            <span>
              <strong>{juegosFiltrados.length}</strong> videojuegos encontrados
            </span>
          </div>

          {juegosFiltrados.length > 0 ? (
            <div className="library-grid">
              {juegosFiltrados.map((juego) => (
                <article className="library-card" key={juego.id}>
                  <div className="library-cover">
                    {juego.imagen ? (
                      <img
                        src={juego.imagen}
                        alt={juego.titulo}
                        loading="lazy"
                      />
                    ) : (
                      <div className="library-no-cover">
                        🎮
                      </div>
                    )}

                    <span
                      className={`library-status status-${nombreEstado(
                        juego.status
                      ).toLowerCase().replaceAll(' ', '-')}`}
                    >
                      {nombreEstado(juego.status)}
                    </span>
                  </div>

                  <div className="library-card-content">
                    <h3>{juego.titulo}</h3>

                    <span className="library-platform">
                      Plataforma:{' '}
                      {juego.plataformas.length > 0
                        ? juego.plataformas.join(', ')
                        : 'No especificada'}
                    </span>

                    <div className="library-progress-heading">
                      <span>Progreso</span>
                      <strong>{progresos[juego.id] ?? juego.progress}%</strong>
                    </div>

                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={progresos[juego.id] ?? juego.progress}
                      onChange={(e) =>
                        setProgresos((actuales) => ({
                          ...actuales,
                          [juego.id]: Number(e.target.value),
                        }))
                      }
                      aria-label={`Progreso de ${juego.titulo}`}
                    />

                    <div
                      className="library-progress-bar"
                      role="progressbar"
                      aria-valuenow={juego.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="library-progress-fill"
                        style={{ width: `${juego.progress}%` }}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => guardarProgreso(juego.id)}
                      disabled={
                        guardando[juego.id] ||
                        progresos[juego.id] === juego.progress
                      }
                    >
                      {guardando[juego.id]
                        ? 'Guardando...'
                        : 'Guardar progreso'}
                    </button>

                    <label className="library-select-label">
                      Cambiar estado
                    </label>

                    <select
                      value={juego.status}
                      onChange={(e) =>
                        cambiarEstado(juego.id, e.target.value)
                      }
                      disabled={guardando[juego.id]}
                      aria-label={`Cambiar estado de ${juego.titulo}`}
                    >
                      {estados.map((estado) => (
                        <option key={estado.value} value={estado.value}>
                          {estado.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="library-empty">
              <span>🎮</span>
              <h2>
                {juegos.length === 0
                  ? 'Tu biblioteca está vacía'
                  : 'No encontramos videojuegos'}
              </h2>
              <p>
                {juegos.length === 0
                  ? 'Visita el catálogo y agrega tus primeros videojuegos.'
                  : 'Prueba con otro nombre o selecciona otro estado.'}
              </p>

              {juegos.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setBusqueda('')
                    setFiltro('Todos')
                  }}
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          )}
        </>
      )}
    </section>
  )
}

export default Biblioteca