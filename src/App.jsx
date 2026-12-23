
import { useState } from 'react'
import Sidebar from './Sidebar.jsx'
import MainContent from './MainContent.jsx'
import LoginPage from './LoginPage/Login.jsx'
import './index.css'

function App() {
  const [activePage, setActivePage] = useState('home')
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  if (!isLoggedIn) {
    return <LoginPage onLogin={() => setIsLoggedIn(true)} />
  }

  return (
    <div className="frame">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <MainContent activePage={activePage} onNavigate={setActivePage} />
    </div>
  )
}

export default App
