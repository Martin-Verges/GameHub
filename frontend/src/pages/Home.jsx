const games = [
  {
    id: 1,
    title: 'Cyberpunk 2077',
    genre: 'RPG · Mundo abierto',
    platform: 'PC',
    image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/library_600x900.jpg',
    rating: '9.2',
  },
  {
    id: 2,
    title: 'Elden Ring',
    genre: 'RPG · Acción',
    platform: 'PC',
    image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/library_600x900.jpg',
    rating: '9.8',
  },
  {
    id: 3,
    title: 'Red Dead Redemption 2',
    genre: 'Acción · Aventura',
    platform: 'PC',
    image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1174180/library_600x900.jpg',
    rating: '9.7',
  },
  {
    id: 4,
    title: 'Hogwarts Legacy',
    genre: 'Aventura · RPG',
    platform: 'PC',
    image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/990080/library_600x900.jpg',
    rating: '8.9',
  },
]

function Home() {
  return (
    <>
      <section className="hero-section">
        <div className="hero-content">
          <span className="eyebrow">
            <span className="status-dot"></span>
            TU UNIVERSO GAMER
          </span>

          <h1>
            DESCUBRE TU
            <br />
            PRÓXIMA <span>AVENTURA.</span>
          </h1>

          <p>
            Explora videojuegos, organiza tu biblioteca, comparte
            tus experiencias y conecta con una comunidad que vive
            el gaming tanto como tú.
          </p>

          <div className="hero-actions">
            <a href="/catalogo" className="primary-button">
              Explorar catálogo <span>→</span>
            </a>
            <a href="/comunidad" className="secondary-button">
              Conocer comunidad
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <strong>GAME</strong>
              <span>DISCOVERY</span>
            </div>
            <div>
              <strong>YOUR</strong>
              <span>COLLECTION</span>
            </div>
            <div>
              <strong>GAMER</strong>
              <span>COMMUNITY</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-glow"></div>
          <div className="hero-art">
            <div className="art-label">GAMEHUB / 001</div>
            <div className="art-symbol">GH</div>
            <div className="art-caption">
              <span>DISCOVER</span>
              <span>YOUR NEXT WORLD</span>
            </div>
          </div>
          <div className="floating-tag">LEVEL UP YOUR GAME</div>
        </div>
      </section>

      <section className="catalog-section" id="catalogo">
        <div className="section-heading">
          <div>
            <span className="section-label">SELECCIÓN GAMEHUB</span>
            <h2>JUEGOS DESTACADOS<span>.</span></h2>
          </div>
          <a href="/catalogo" className="view-all">
            Explorar todos <span>↗</span>
          </a>
        </div>

        <div className="game-grid">
          {games.map((game) => (
            <article className="game-card" key={game.id}>
              <div className="game-cover">
                <img src={game.image} alt={game.title} loading="lazy" />
                <span className="game-rating">★ {game.rating}</span>
              </div>
              <div className="game-info">
                <span className="game-genre">{game.genre}</span>
                <h3>{game.title}</h3>
                <span className="game-platform">{game.platform}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="categories-section" id="categorias">
        <div className="section-heading">
          <div>
            <span className="section-label">ENCUENTRA TU ESTILO</span>
            <h2>EXPLORA POR GÉNERO<span>.</span></h2>
          </div>
        </div>

        <div className="category-grid">
          <a href="/catalogo" className="category-card">
            <span>⚔</span>
            <strong>Acción</strong>
            <small>Combate y adrenalina</small>
          </a>
          <a href="/catalogo" className="category-card">
            <span>🌌</span>
            <strong>Aventura</strong>
            <small>Nuevos mundos</small>
          </a>
          <a href="/catalogo" className="category-card">
            <span>🎭</span>
            <strong>RPG</strong>
            <small>Historias épicas</small>
          </a>
          <a href="/catalogo" className="category-card">
            <span>🏎</span>
            <strong>Carreras</strong>
            <small>Velocidad extrema</small>
          </a>
        </div>
      </section>

      <section className="community-section" id="comunidad">
        <div>
          <span className="section-label">MÁS QUE VIDEOJUEGOS</span>
          <h2>EL GAMING SE VIVE <span>EN COMUNIDAD.</span></h2>
          <p>
            Comparte tus opiniones, publica reseñas y encuentra
            otros jugadores con tus mismos intereses.
          </p>
        </div>
        <a href="/comunidad" className="primary-button">
          Descubrir comunidad <span>→</span>
        </a>
      </section>
    </>
  )
}

export default Home
