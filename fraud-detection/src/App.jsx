import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Navbar from './components/Navbar'
import Dashboard    from './pages/Dashboard'
import FraudChecker from './pages/FraudChecker'
import LiveAnalyser from './pages/LiveAnalyser'
import HeatmapPage  from './pages/HeatmapPage'
import Ingest       from './pages/Ingest'

export default function App() {
  return (
    <>
      <Header />
      <Navbar />
      <Routes>
        <Route path="/"         element={<Dashboard />}    />
        <Route path="/checker"  element={<FraudChecker />} />
        <Route path="/analyser" element={<LiveAnalyser />} />
        <Route path="/heatmap"  element={<HeatmapPage />}  />
        <Route path="/ingest"   element={<Ingest />}       />
      </Routes>
    </>
  )
}
