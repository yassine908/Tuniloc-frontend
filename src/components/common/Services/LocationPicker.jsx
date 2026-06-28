import React, { useEffect, useRef, useState, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { httpExternalGet } from "../http";
import "./Locationpicker.css"; // CSS file kept as-is (no rename needed)

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const pinIcon = L.divIcon({
  className: "lp-icon-wrapper",
  html: `<div class="lp-pin">
    <div class="lp-pin-pulse"></div>
    <svg viewBox="0 0 24 32" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 0C7.58 0 4 3.58 4 8c0 5.25 8 16 8 16s8-10.75 8-16c0-4.42-3.58-8-8-8z" fill="#0A3D62"/>
      <circle cx="12" cy="8" r="3.5" fill="white"/>
    </svg>
  </div>`,
  iconSize: [36, 48],
  iconAnchor: [18, 48],
  popupAnchor: [0, -48],
});

const geocodeAddress = async (address) => {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=5&countrycodes=tn&addressdetails=1`;
  const res = await httpExternalGet(url, { "User-Agent": "TuniLoc/1.0" });
  if (!res.ok) return [];
  return res.json();
};

const reverseGeocode = async (lat, lng) => {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`;
  const res = await httpExternalGet(url, { "User-Agent": "TuniLoc/1.0" });
  if (!res.ok) return null;
  return res.json();
};

const LocationPicker = ({ value, address, onChange }) => {
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const containerRef = useRef(null);
  const debounceRef = useRef(null);
  // ⚡ FIX: store initial value in a ref so the map-init effect can
  // read it without needing it as a dependency (avoids infinite loop)
  const initialValueRef = useRef(value || null);
  const onChangeRef = useRef(onChange);
  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  const [coords, setCoords] = useState(value || null);
  const [suggestions, setSuggestions] = useState([]);
  // FIX: initialize searchText from address prop directly
  const [searchText, setSearchText] = useState(address || "");
  const [searching, setSearching] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [showSugg, setShowSugg] = useState(false);
  const [reverseLabel, setReverseLabel] = useState("");

  // ⚡ updateCoords uses onChangeRef so it never needs onChange in deps
  const updateCoords = useCallback(async (lat, lng) => {
    const newCoords = { lat: +lat.toFixed(6), lng: +lng.toFixed(6) };
    setCoords(newCoords);
    try {
      const rev = await reverseGeocode(lat, lng);
      const label = rev?.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      setReverseLabel(label);
      onChangeRef.current?.({ ...newCoords, label });
    } catch {
      onChangeRef.current?.(newCoords);
    }
  }, []);

  const placePin = useCallback((lat, lng, map, notify = true) => {
    const m = map || mapRef.current;
    if (!m) return;

    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    } else {
      const marker = L.marker([lat, lng], { icon: pinIcon, draggable: true }).addTo(m);
      marker.on("dragend", (e) => {
        const { lat: newLat, lng: newLng } = e.target.getLatLng();
        updateCoords(newLat, newLng);
      });
      markerRef.current = marker;
    }

    m.setView([lat, lng], Math.max(m.getZoom(), 14));
    setCoords({ lat: +lat.toFixed(6), lng: +lng.toFixed(6) });
    if (notify) updateCoords(lat, lng);
  }, [updateCoords]);

  // ⚡ FIX: empty deps [] — map is initialised exactly once.
  // We read the initial coords from the ref, not from state.
  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;

    const initCoords = initialValueRef.current;
    const defaultCenter = initCoords
      ? [initCoords.lat, initCoords.lng]
      : [33.8869, 9.5375]; // Tunisia centre

    const map = L.map(containerRef.current, {
      center: defaultCenter,
      zoom: initCoords ? 15 : 6,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
      subdomains: "abcd",
      maxZoom: 20,
    }).addTo(map);

    map.on("click", (e) => {
      placePin(e.latlng.lat, e.latlng.lng, map);
    });

    mapRef.current = map;

    if (initCoords) {
      placePin(initCoords.lat, initCoords.lng, map, false);
    }

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- intentional: one-time map init

  // FIX: Removed useEffect that synced address -> searchText (line 136-139)
  // searchText is now initialized from address prop via useState

  // FIX react-hooks/set-state-in-effect + no-unused-vars:
  // - suppression de prevSearchTextRef (jamais utilisée)
  // - le clear de suggestions (cas "texte trop court") est déplacé dans
  //   le timeout async, donc plus aucun setState synchrone au top-level
  //   du corps de l'effet : seul setTimeout/clearTimeout s'exécutent en synchrone.
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!searchText || searchText.length < 3) {
      // setState différé : planifié via microtask, plus "nu" dans le corps de l'effet
      debounceRef.current = setTimeout(() => {
        setSuggestions((prev) => (prev.length > 0 ? [] : prev));
      }, 0);
      return () => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
      };
    }

    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await geocodeAddress(searchText);
        setSuggestions(results);
        setShowSugg(true);
        // Auto-place only if no pin yet and map is ready
        if (results.length > 0 && !markerRef.current) {
          placePin(parseFloat(results[0].lat), parseFloat(results[0].lon));
        }
      } catch {
        setSuggestions([]);
      }
      setSearching(false);
    }, 600);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  const selectSuggestion = (s) => {
    setSearchText(s.display_name);
    setSuggestions([]);
    setShowSugg(false);
    placePin(parseFloat(s.lat), parseFloat(s.lon));
  };

  const useGPS = () => {
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        placePin(pos.coords.latitude, pos.coords.longitude);
        setGpsLoading(false);
      },
      () => setGpsLoading(false),
      { timeout: 8000 }
    );
  };

  const reset = () => {
    if (markerRef.current && mapRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }
    setCoords(null);
    setReverseLabel("");
    onChange?.(null);
  };

  return (
    <div className="lp-wrapper">
      <div className="lp-search-bar">
        <div className="lp-search-input-wrap">
          <i className="bi bi-search lp-search-icon" />
          <input
            type="text"
            className="lp-search-input"
            placeholder="Rechercher une adresse en Tunisie..."
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setShowSugg(true);
            }}
            onFocus={() => suggestions.length > 0 && setShowSugg(true)}
            onBlur={() => setTimeout(() => setShowSugg(false), 180)}
            autoComplete="off"
          />
          {searching && <span className="lp-spin" />}
          {searchText && !searching && (
            <button
              type="button"
              className="lp-clear-btn"
              onClick={() => {
                setSearchText("");
                setSuggestions([]);
              }}
            >
              <i className="bi bi-x" />
            </button>
          )}
        </div>

        <button
          type="button"
          className="lp-gps-btn"
          onClick={useGPS}
          disabled={gpsLoading}
          title="Utiliser ma position GPS"
        >
          {gpsLoading ? <span className="lp-spin lp-spin--dark" /> : <i className="bi bi-geo-alt-fill" />}
          <span>Ma position</span>
        </button>
      </div>

      {showSugg && suggestions.length > 0 && (
        <ul className="lp-suggestions">
          {suggestions.map((s, i) => (
            <li key={i} className="lp-suggestion-item" onMouseDown={() => selectSuggestion(s)}>
              <i className="bi bi-pin-map" />
              <div>
                <span className="lp-sugg-main">{s.display_name.split(",")[0]}</span>
                <span className="lp-sugg-sub">{s.display_name.split(",").slice(1, 3).join(",")}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="lp-hint">
        <i className="bi bi-info-circle" />
        <span>Cliquez sur la carte ou faites glisser le pin pour ajuster la position exacte</span>
      </div>

      <div className="lp-map-container" ref={containerRef} />

      {coords ? (
        <div className="lp-coords-bar">
          <div className="lp-coords-info">
            <div className="lp-coords-row">
              <i className="bi bi-crosshair" />
              <span className="lp-coords-label">Latitude</span>
              <code className="lp-coords-val">{coords.lat}</code>
              <span className="lp-coords-label" style={{ marginLeft: "1rem" }}>
                Longitude
              </span>
              <code className="lp-coords-val">{coords.lng}</code>
            </div>
            {reverseLabel && (
              <div className="lp-coords-address">
                <i className="bi bi-geo-alt" />
                <span>{reverseLabel.split(",").slice(0, 3).join(", ")}</span>
              </div>
            )}
          </div>
          <button type="button" className="lp-reset-btn" onClick={reset} title="Supprimer le pin">
            <i className="bi bi-trash3" />
            <span>Reinitialiser</span>
          </button>
        </div>
      ) : (
        <div className="lp-no-coords">
          <i className="bi bi-map" />
          <span>Aucune position selectionnee - cliquez sur la carte pour commencer</span>
        </div>
      )}
    </div>
  );
};

export default LocationPicker;