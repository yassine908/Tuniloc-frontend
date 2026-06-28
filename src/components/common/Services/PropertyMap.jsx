import React, { useEffect, useState, useRef, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { httpExternalGet, httpExternalPost } from "../http";
import "./PropertyMap.css";

/* ── Leaflet default icon fix ── */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

/* ── POI category config ── */
const POI_CATEGORIES = [
  { id: "pharmacy",    label: "Pharmacie",      icon: "bi-plus-circle-fill",  bi: "bi-plus-lg",          color: "#10b981", bg: "#d1fae5", query: "amenity=pharmacy",    radius: 2000 },
  { id: "school",      label: "École",          icon: "bi-mortarboard-fill",  bi: "bi-mortarboard-fill", color: "#3b82f6", bg: "#dbeafe", query: "amenity=school",       radius: 3000 },
  { id: "faculty",     label: "Faculté",        icon: "bi-building",          bi: "bi-building",         color: "#2563eb", bg: "#dbeafe", query: "amenity=university",   radius: 6000 },
  { id: "hospital",    label: "Hôpital",        icon: "bi-heart-pulse-fill",  bi: "bi-hospital-fill",    color: "#ef4444", bg: "#fee2e2", query: "amenity=hospital",     radius: 8000 },
  { id: "bank",        label: "Banque",         icon: "bi-bank2",             bi: "bi-bank2",            color: "#f59e0b", bg: "#fef3c7", query: "amenity=bank",         radius: 2000 },
  { id: "supermarket", label: "Supermarché",    icon: "bi-cart-fill",         bi: "bi-cart-fill",        color: "#8b5cf6", bg: "#ede9fe", query: "shop=supermarket",     radius: 3000 },
  { id: "fuel",        label: "Station service", icon: "bi-fuel-pump-fill",    bi: "bi-fuel-pump-fill",   color: "#6b7280", bg: "#f3f4f6", query: "amenity=fuel",         radius: 5000 },
  { id: "parking",     label: "Parking",        icon: "bi-p-circle-fill",     bi: "bi-p-circle-fill",    color: "#0A3D62", bg: "#dbeafe", query: "amenity=parking",      radius: 1500 },
  { id: "bus_stop",    label: "Transport",      icon: "bi-bus-front-fill",    bi: "bi-bus-front-fill",   color: "#06b6d4", bg: "#cffafe", query: "highway=bus_stop",     radius: 1000 },
];

/* ── Overpass mirrors (tried in order on failure) ── */
const OVERPASS_MIRRORS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];

/* ── Haversine distance in meters ── */
function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/* ── Custom icon factories ── */
function makePropertyIcon() {
  return L.divIcon({
    className: "",
    html: `<div class="pmap-property-marker"></div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -38],
  });
}

const createPoiIcon = (color, bg, biClass) =>
  L.divIcon({
    className: "pmap-icon-wrapper",
    html: `<div class="pmap-poi-marker" style="--c:${color};--bg:${bg};">
             <i class="bi ${biClass}"></i>
           </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });

/* ── Overpass fetch with mirror fallback ── */
async function fetchFromOverpass(body) {
  for (const url of OVERPASS_MIRRORS) {
    try {
      const res = await httpExternalPost(url, body, {}, {
        signal: AbortSignal.timeout(15000), // 15 s per mirror
      });
      if (!res.ok) continue;
      return await res.json();
    } catch {
      // try next mirror
    }
  }
  return null;
}

/* ── Internal sub-component: renders POI markers imperatively ── */
function PoiLayer({ centerLat, centerLng, activeCategories, poiData }) {
  const map = useMap();
  const markersRef = useRef({});

  useEffect(() => {
    // Remove markers for inactive categories
    Object.keys(markersRef.current).forEach((catId) => {
      if (!activeCategories.has(catId)) {
        markersRef.current[catId]?.forEach((m) => m.remove());
        delete markersRef.current[catId];
      }
    });

    // Add markers for active categories with data
    activeCategories.forEach((catId) => {
      if (markersRef.current[catId]) return; // already rendered
      const pois = poiData[catId];
      if (!pois || pois.length === 0) return;

      const cat = POI_CATEGORIES.find((c) => c.id === catId);
      if (!cat) return;

      const icon = createPoiIcon(cat.color, cat.bg, cat.bi);
      const markers = pois.map((poi) => {
        const dist = haversineMeters(centerLat, centerLng, poi.lat, poi.lon);
        const distStr = dist >= 1000 ? `${(dist / 1000).toFixed(1)} km` : `${dist} m`;
        const name = poi.name || "Sans nom";
        const m = L.marker([poi.lat, poi.lon], { icon }).addTo(map);

        // Tooltip au survol (nom + distance)
        m.bindTooltip(
          `<span style="font-weight:600">${name}</span> &nbsp;<span style="color:#6b7280">·</span>&nbsp; 📍 ${distStr}`,
          { direction: "top", offset: [0, -16], opacity: 0.95 }
        );
        // Popup au clic (détails complets)
        m.bindPopup(
          `<strong>${name}</strong><br/><span style="color:#6b7280;font-size:0.82rem">${cat.label}</span><br/>📍 À ${distStr}`
        );
        return m;
      });
      markersRef.current[catId] = markers;
    });
  }, [activeCategories, poiData, centerLat, centerLng, map]);

  useEffect(() => {
    const currentMarkers = markersRef.current;
    return () => {
      Object.values(currentMarkers).forEach((arr) =>
        arr?.forEach((m) => m.remove())
      );
    };
  }, []);

  return null;
}

/* ════════════════════════════════════════════════
   MAIN COMPONENT
   ════════════════════════════════════════════════ */
const PropertyMap = ({ latitude, longitude, localisation, serviceTitle }) => {
  const [coords, setCoords] = useState(null);
  const [isLoadingMap, setIsLoadingMap] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  // POI state
  const [activeCategories, setActiveCategories] = useState(new Set());
  // cache stored in a ref so fetchPoi doesn't need it in deps
  // but we also keep a state mirror to trigger re-renders when data arrives
  const poiCacheRef = useRef({});
  const [poiData, setPoiData] = useState({}); // triggers PoiLayer re-render
  const [loadingPoi, setLoadingPoi] = useState(new Set());
  const loadingPoiRef = useRef(new Set());
  const coordsRef = useRef(null); // stable ref for async callbacks

  /* ── A. Résolution des coordonnées ── */
  // FIX: inline the async logic in an IIFE to avoid synchronous setState in effect body
  useEffect(() => {
    let cancelled = false;

    (async () => {
      setIsLoadingMap(true);
      setUnavailable(false);

      if (
        latitude !== null &&
        latitude !== undefined &&
        longitude !== null &&
        longitude !== undefined
      ) {
        const c = { lat: parseFloat(latitude), lng: parseFloat(longitude) };
        if (!cancelled) {
          setCoords(c);
          coordsRef.current = c;
          setIsLoadingMap(false);
        }
        return;
      }

      if (!localisation) {
        if (!cancelled) {
          setUnavailable(true);
          setIsLoadingMap(false);
        }
        return;
      }

      // Fallback Nominatim
      try {
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          localisation
        )}&format=json&limit=1&countrycodes=tn`;
        const res = await httpExternalGet(url, { "User-Agent": "TuniLoc/1.0" });
        if (!res.ok) throw new Error("Nominatim error");
        const data = await res.json();
        if (data && data.length > 0) {
          const c = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
          if (!cancelled) {
            setCoords(c);
            coordsRef.current = c;
          }
        } else {
          if (!cancelled) setUnavailable(true);
        }
      } catch (err) {
        if (!cancelled && err.name !== "AbortError") setUnavailable(true);
      } finally {
        if (!cancelled) setIsLoadingMap(false);
      }
    })();

    return () => { cancelled = true; };
  }, [latitude, longitude, localisation]);

  /* ── D. Fetch Overpass POI ── */
  // no longer depends on poiCache state → no infinite loop
  const fetchPoi = useCallback(
    async (cat) => {
      // Use ref for cache check — avoids stale closure and dep cycle
      const categoryId = cat.id;
      const query = cat.query;
      if (poiCacheRef.current[categoryId] !== undefined) return;
      if (loadingPoiRef.current.size > 0) return;
      const c = coordsRef.current;
      if (!c) return;

      // Mark as pending so we don't double-fetch
      poiCacheRef.current[categoryId] = null;

      const nextLoading = new Set(loadingPoiRef.current);
      nextLoading.add(categoryId);
      loadingPoiRef.current = nextLoading;
      setLoadingPoi(nextLoading);

      try {
        const radiusMeters = cat.radius ?? 2000;
        const latDelta = radiusMeters / 111320;
        const lonDelta = radiusMeters / (111320 * Math.max(Math.cos((c.lat * Math.PI) / 180), 0.2));

        const south = c.lat - latDelta;
        const west  = c.lng - lonDelta;
        const north = c.lat + latDelta;
        const east  = c.lng + lonDelta;

        const [key, val] = query.split("=");
        // Increase timeout to 25s, fetch nodes AND ways for better coverage
        const body = `[out:json][timeout:25];
(
  node["${key}"="${val}"](${south},${west},${north},${east});
  way["${key}"="${val}"](${south},${west},${north},${east});
);
out center;`;

        const data = await fetchFromOverpass(body);

        if (!data) throw new Error("All mirrors failed");

        const elements = (data.elements || [])
          .map((el) => ({
            id: el.id,
            lat: el.lat ?? el.center?.lat,
            lon: el.lon ?? el.center?.lon,
            name: el.tags?.name || null,
          }))
          .filter((el) => el.lat && el.lon);

        poiCacheRef.current[categoryId] = elements;
        setPoiData((prev) => ({ ...prev, [categoryId]: elements }));
      } catch {
        // fallback silencieux — mark as empty so we don't retry
        poiCacheRef.current[categoryId] = [];
        setPoiData((prev) => ({ ...prev, [categoryId]: [] }));
      } finally {
        const nextLoading = new Set(loadingPoiRef.current);
        nextLoading.delete(categoryId);
        loadingPoiRef.current = nextLoading;
        setLoadingPoi(nextLoading);
      }
    },
    [] // stable — no external deps needed thanks to refs
  );

  /* ── E. Toggle catégorie ── */
  const toggleCategory = useCallback(
    (cat) => {
      if (loadingPoiRef.current.size > 0) return;

      setActiveCategories((prev) => {
        const next = new Set(prev);
        if (next.has(cat.id)) {
          next.delete(cat.id);
        } else {
          next.add(cat.id);
          fetchPoi(cat);
        }
        return next;
      });
    },
    [fetchPoi]
  );

  /* ── Render ── */
  if (isLoadingMap) {
    return (
      <div className="pmap-loading">
        <div
          className="spinner-border text-primary"
          role="status"
          style={{ width: "2.5rem", height: "2.5rem" }}
        >
          <span className="visually-hidden">Chargement de la carte…</span>
        </div>
        <span style={{ color: "#6b7280", fontSize: "0.875rem" }}>
          Localisation en cours…
        </span>
      </div>
    );
  }

  if (unavailable || !coords) {
    return (
      <div className="pmap-unavailable">
        <i className="bi bi-map" />
        <span>Carte non disponible pour cet hébergement</span>
      </div>
    );
  }

  const propertyIcon = makePropertyIcon();
  const isPoiBusy = loadingPoi.size > 0;

  return (
    <div className="pmap-wrapper">
      {/* Filtres POI */}
      <div className={`pmap-filters${isPoiBusy ? " pmap-filters--busy" : ""}`} aria-busy={isPoiBusy}>
        {POI_CATEGORIES.map((cat) => {
          const isActive = activeCategories.has(cat.id);
          const isLoading = loadingPoi.has(cat.id);
          const cachedResults = poiData[cat.id];
          const resultCount = Array.isArray(cachedResults) ? cachedResults.length : 0;
          const countDisplay = isLoading && !Array.isArray(cachedResults) ? "..." : resultCount;

          return (
            <button
              key={cat.id}
              className={`pmap-filter-btn${isActive ? " active" : ""}${
                isLoading ? " loading" : ""
              }${isPoiBusy && !isLoading ? " blocked" : ""}`}
              disabled={isPoiBusy}
              aria-disabled={isPoiBusy}
              aria-label={`${cat.label} (${resultCount} resultat${resultCount > 1 ? "s" : ""})`}
              style={{ "--pmap-cat-color": cat.color }}
              onClick={() => toggleCategory(cat)}
              title={cat.label}
              type="button"
            >
              <i className={`bi ${cat.icon}`} />
              <span className="pmap-filter-label">{cat.label}</span>
              <span className="pmap-filter-count">{countDisplay}</span>
            </button>
          );
        })}
      </div>

      {/* Carte Leaflet */}
      <div className="pmap-map-container">
        <MapContainer
          center={[coords.lat, coords.lng]}
          zoom={15}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom={true}   /* zoom molette activé */
          dragging={true}          /* déplacement activé */
          doubleClickZoom={true}
          zoomControl={true}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
            subdomains="abcd"
            maxZoom={20}
          />

          {/* Marker principal du bien */}
          <Marker position={[coords.lat, coords.lng]} icon={propertyIcon}>
            <Popup>
              <strong>{serviceTitle || "Hébergement"}</strong>
              {localisation && (
                <>
                  <br />
                  <span style={{ color: "#6b7280", fontSize: "0.82rem" }}>
                    <i className="bi bi-geo-alt-fill" /> {localisation}
                  </span>
                </>
              )}
            </Popup>
          </Marker>

          {/* Markers POI */}
          <PoiLayer
            centerLat={coords.lat}
            centerLng={coords.lng}
            activeCategories={activeCategories}
            poiData={poiData}
          />
        </MapContainer>
      </div>
    </div>
  );
};

export default PropertyMap;