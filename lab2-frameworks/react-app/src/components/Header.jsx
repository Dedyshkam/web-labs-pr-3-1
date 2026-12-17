// Шапка сайту з навігаційними кнопками.
// Отримує список сторінок і поточну сторінку через props.
export default function Header({ pages, currentPage, onNavigate }) {
  return (
    <header className="header">
      <h1>React: демо-сайт</h1>
      <nav>
        {pages.map((page) => (
          <button
            key={page.id}
            type="button"
            className={page.id === currentPage ? 'nav-btn active' : 'nav-btn'}
            onClick={() => onNavigate(page.id)}
          >
            {page.title}
          </button>
        ))}
      </nav>
    </header>
  )
}
