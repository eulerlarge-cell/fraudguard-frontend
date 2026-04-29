import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Leaflet heat is a plain script — we load it manually
function loadHeatPlugin() {
  return new Promise(resolve => {
    if (window.L && window.L.heatLayer) { resolve(); return }
    const script = document.createElement('script')
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet.heat/0.2.0/leaflet-heat.js'
    script.onload = resolve
    document.head.appendChild(script)
  })
}

function HeatLayer({ points }) {
  const map = useMap()
  const layerRef = useRef(null)

  useEffect(() => {
    if (!points || points.length === 0) return

    loadHeatPlugin().then(() => {
      if (layerRef.current) map.removeLayer(layerRef.current)

      const heatPoints = points.map(p => [p.lat, p.lng, Math.min(p.count / 10, 1)])

      layerRef.current = window.L.heatLayer(heatPoints, {
        radius: 35,
        blur: 25,
        maxZoom: 10,
        gradient: { 0.0: '#00E5A0', 0.4: '#FFB300', 0.8: '#FF4560', 1.0: '#FF0020' },
      }).addTo(map)

      // Circle markers for top 50
      points.slice(0, 50).forEach(p => {
        L.circleMarker([p.lat, p.lng], {
          radius:      Math.min(4 + p.count, 14),
          fillColor:   p.count > 10 ? '#FF4560' : p.count > 5 ? '#FFB300' : '#00E5A0',
          color:       'rgba(255,255,255,.3)',
          weight:      1,
          fillOpacity: .8,
        })
        .bindPopup(`<b>${p.userId}</b><br>${p.count} flags<br>${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`)
        .addTo(map)
      })
    })

    return () => {
      if (layerRef.current) map.removeLayer(layerRef.current)
    }
  }, [points, map])

  return null
}

export default function Heatmap({ points = [] }) {
  return (
    <MapContainer
      center={[20, 10]}
      zoom={2}
      style={{ height: '480px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution="© OpenStreetMap © CARTO"
        subdomains="abcd"
        maxZoom={19}
      />
      <HeatLayer points={points} />
    </MapContainer>
  )
}
