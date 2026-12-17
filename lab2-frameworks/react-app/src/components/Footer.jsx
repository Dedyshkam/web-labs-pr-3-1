import { CONTACTS } from '../data.js'

// Підвал з контактами
export default function Footer() {
  return (
    <footer className="footer">
      <p>
        Email: <a href={`mailto:${CONTACTS.email}`}>{CONTACTS.email}</a> | Телефон: {CONTACTS.phone}
      </p>
      <p>&copy; 2024 Демо-сайт React</p>
    </footer>
  )
}
