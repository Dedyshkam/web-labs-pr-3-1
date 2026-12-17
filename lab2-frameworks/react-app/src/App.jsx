import { useState, useEffect } from 'react'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import { PAGES } from './data.js'
import './App.css'

// Список кнопок навігації, порядок збігається з порядком у PAGES
const NAV_ITEMS = Object.entries(PAGES).map(([id, page]) => ({ id, title: page.title }))

function App() {
  // useState: зберігає, яка сторінка зараз відкрита
  const [currentPage, setCurrentPage] = useState('home')

  // useEffect: після кожної зміни сторінки оновлює заголовок вкладки браузера
  useEffect(() => {
    document.title = `${PAGES[currentPage].title} | React-демо`
  }, [currentPage])

  return (
    <div className="app">
      <Header pages={NAV_ITEMS} currentPage={currentPage} onNavigate={setCurrentPage} />

      <main className="main">
        <h2>{PAGES[currentPage].title}</h2>
        <p>{PAGES[currentPage].text}</p>
      </main>

      <Footer />
    </div>
  )
}

export default App
