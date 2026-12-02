import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import { useState, useEffect } from 'react'

import Home from './pages/Home'
import Catalogo from './pages/Catalogo'
import Biblioteca from './pages/Biblioteca'
import Comunidad from './pages/Comunidad'
import Favoritos from './pages/Favoritos'
import Login from './pages/Login'
import Registro from './pages/Registro'
import Resenas from './pages/Resenas'
import Perfil from './pages/Perfil'

import './App.css'

function PageNotFound() {
  return (
    <section className="categories-section">
      <span className="section-label">GAMEHUB</span>
      <h2>
        PÁGINA NO ENCONTRADA<span>.</span>
      </h2>
      <p style={{ color: '#9299ad', marginTop: '15px' }}>
        La página que buscas no existe.
      </p>
      <Link to="/" className="register-button">
        Volver al inicio
      </Link>
    </section>
  )
}

function Layout() {
  const location = useLocation()
  const navigate = useNavigate()

  const [autenticado, setAutenticado] = useState(
    () => Boolean(
      localStorage.getItem('access') ||
      sessionStorage.getItem('access')
    )
  )

  useEffect(() => {
    const token =
      localStorage.getItem('access') ||
      sessionStorage.getItem('access')

    setAutenticado(Boolean(token))
  }, [location.pathname])

  const cerrarSesion = () => {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')

    sessionStorage.removeItem('access')
    sessionStorage.removeItem('refresh')

    setAutenticado(false)
    navigate('/')
  }

  return (
    <div className="app">
      <header className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">G</span>
          <span>
            GAME<span className="brand-highlight">HUB</span>
          </span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end>
            Inicio
          </NavLink>

          <NavLink to="/catalogo">
            Catálogo
          </NavLink>

          <NavLink to="/biblioteca">
            Biblioteca
          </NavLink>

          <NavLink to="/favoritos">
            Favoritos
          </NavLink>

          <NavLink to="/resenas">
            Reseñas
          </NavLink>

          <NavLink to="/comunidad">
            Comunidad
          </NavLink>
        </nav>

        <div className="nav-actions">
          {autenticado ? (
            <>
              <Link to="/perfil" className="login-button">
                Mi cuenta
              </Link>

              <button
                type="button"
                className="register-button"
                onClick={cerrarSesion}
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="login-button">
                Iniciar sesión
              </Link>

              <Link to="/registro" className="register-button">
                Registrarse
              </Link>
            </>
          )}
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalogo" element={<Catalogo />} />
          <Route path="/biblioteca" element={<Biblioteca />} />
          <Route path="/favoritos" element={<Favoritos />} />
          <Route path="/resenas" element={<Resenas />} />
          <Route path="/comunidad" element={<Comunidad />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </main>

      <footer className="footer">
        <Link to="/" className="brand">
          <span className="brand-icon">G</span>
          <span>
            GAME<span className="brand-highlight">HUB</span>
          </span>
        </Link>

        <p>Tu universo gamer, en un solo lugar.</p>

        <span className="copyright">
          © 2026 GAMEHUB
        </span>
      </footer>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}

export default App
