import { useEffect, useState } from 'react'

import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from 'react-leaflet'

import L from 'leaflet'
import { LocateFixed, LoaderCircle } from 'lucide-react'
import toast from 'react-hot-toast'

import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

import 'leaflet/dist/leaflet.css'

const defaultCenter = [18.5204, 73.8567]

const locationIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  shadowSize: [41, 41],
})

function MapInteraction({ position, onChange, readOnly }) {
  const map = useMap()

  useMapEvents({
    click(event) {
      if (!readOnly) {
        onChange({
          latitude: event.latlng.lat,
          longitude: event.latlng.lng,
        })
      }
    },
  })

  useEffect(() => {
    if (position) {
      map.setView(
        [position.latitude, position.longitude],
        15
      )
    }
  }, [position, map])

  return position ? (
    <Marker
      position={[position.latitude, position.longitude]}
      icon={locationIcon}
    />
  ) : null
}

export default function LocationPicker({
  position,
  onChange,
  readOnly = false,
}) {
  const [locating, setLocating] = useState(false)

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported')
      return
    }

    setLocating(true)

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        onChange({
          latitude: coords.latitude,
          longitude: coords.longitude,
        })

        setLocating(false)
      },

      () => {
        toast.error('Unable to access your location. Select it on the map.')
        setLocating(false)
      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    )
  }

  return (
    <div className="space-y-3">

      <div className="flex flex-wrap items-center
        justify-between gap-3">

        <h3 className="font-semibold text-slate-800">
          Issue Location
        </h3>

        {!readOnly && (
          <button
            type="button"
            disabled={locating}
            onClick={getCurrentLocation}
            className="flex items-center gap-2
              text-blue-600 text-sm font-medium cursor-pointer"
          >
            {locating ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <LocateFixed size={18} />
            )}

            Use Current Location

          </button>
        )}

      </div>

      <div className="rounded-xl overflow-hidden
        border border-slate-200 relative z-0">

        <MapContainer
          center={
            position
              ? [position.latitude, position.longitude]
              : defaultCenter
          }
          zoom={13}
          scrollWheelZoom={false}
          className="h-80 w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapInteraction
            position={position}
            onChange={onChange}
            readOnly={readOnly}
          />

        </MapContainer>

      </div>

      {position ? (
        <p className="text-xs text-slate-500">
          Latitude: {position.latitude.toFixed(6)}
          {' · '}
          Longitude: {position.longitude.toFixed(6)}
        </p>
      ) : (
        <p className="text-sm text-slate-500">
          Click on the map to select the issue location.
        </p>
      )}

    </div>
  )
}