import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { EchoProvider } from './context/EchoContext.jsx'
import Graph from './pages/Graph.jsx'
import Landing from './pages/Landing.jsx'
import Profile from './pages/Profile.jsx'
import Recommendations from './pages/Recommendations.jsx'
import Register from './pages/Register.jsx'

function App() {
  return (
    <EchoProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/recommendations" element={<Recommendations />} />
          <Route path="/graph" element={<Graph />} />
        </Routes>
      </BrowserRouter>
    </EchoProvider>
  )
}

export default App
