import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { fileUrl } from "./http";
import "../../css/MapView.css";

/* ── Overpass/tile mirrors not needed here — CartoDb only ── */

/* ── Build a price-pill divIcon (Airbnb style) ── */
function makePriceIcon(service, highlighted = false) {
  const price = parseFloat(service.price_per_day || service.price_per_month || 0);
  const label = price > 0 ? `${price.toFixed(0)} DT` : "—";
  return L.divIcon({
    className: "",
    html: `<div class="mv-price-pill${highlighted ? " mv-price-pill--hov" : ""}">${label}</div>`,
    iconSize: null,
    iconAnchor: [0, 0],
    popupAnchor: [0, -8],
  });
}

/* ── Build popup HTML for a service ── */
function buildPopupHtml(service, linkPrefix) {
  const imgUrl = service.images?.[0]?.name
    ? `${fileUrl}uploads/services/small/${service.images[0].name}`
    : null;

  const price = parseFloat(service.price_per_day || service.price_per_month || 0);
  const unit  = service.rental_type === "monthly" ? "mois" : "jour";
  const loc   = service.localisation || "";

  return `
    <div class="mv-popup">
      ${imgUrl
        ? `<div class="mv-popup__img-wrap"><img class="mv-popup__img" src="${imgUrl}" alt="${service.title}" loading="lazy" /></div>`
        : `<div class="mv-popup__img-wrap mv-popup__img-wrap--empty"><span>🏠</span></div>`
      }
      <div class="mv-popup__body">
        <h4 class="mv-popup__title">${service.title || ""}</h4>
        ${loc ? `<p class="mv-popup__loc">📍 ${loc}</p>` : ""}
        <div class="mv-popup__footer">
          <span class="mv-popup__price">${price > 0 ? `${price.toFixed(0)} DT` : "—"} <small>/${unit}</small></span>
          <a class="mv-popup__cta" href="${linkPrefix}/${service.id}">Voir détails →</a>
        </div>
      </div>
    </div>`;
}

/* ════════════════════════════════════
   MapView component
   Props:
   - services        : array of service objects
   - height          : CSS height string (default "100%")
   - hoveredServiceId: id of card currently hovered
   - linkPrefix      : route prefix, e.g. "/service"
   ════════════════════════════════════ */
const MapView = ({ services = [], height = "500px", hoveredServiceId = null, linkPrefix = "/service" }) => {
  const containerRef = useRef(null);
  const mapRef       = useRef(null);
  const markersRef   = useRef({}); // id → { marker, service }
  const prevHovRef   = useRef(null);

  /* ── A. Init map (once) ── */
  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;

    const map = L.map(containerRef.current, {
      center: [33.8869, 9.5375], // Tunisia center
      zoom: 6,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
      subdomains: "abcd",
      maxZoom: 20,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, []);

  /* ── B. Sync markers when services change ── */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove old markers
    Object.values(markersRef.current).forEach(({ marker }) => marker.remove());
    markersRef.current = {};

    const validServices = services.filter(
      (s) => s.latitude != null && s.longitude != null &&
             !isNaN(parseFloat(s.latitude)) && !isNaN(parseFloat(s.longitude))
    );

    if (validServices.length === 0) return;

    const bounds = [];

    validServices.forEach((s) => {
      const lat = parseFloat(s.latitude);
      const lng = parseFloat(s.longitude);

      const marker = L.marker([lat, lng], {
        icon: makePriceIcon(s, false),
        riseOnHover: true,
      }).addTo(map);

      marker.bindPopup(buildPopupHtml(s, linkPrefix), {
        maxWidth: 260,
        className: "mv-popup-wrapper",
      });

      markersRef.current[s.id] = { marker, service: s };
      bounds.push([lat, lng]);
    });

    // Fit map to all markers
    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 });
    }
  }, [services, linkPrefix]);

  /* ── C. Highlight marker on hover sync ── */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Restore previous hovered marker
    if (prevHovRef.current !== null) {
      const prev = markersRef.current[prevHovRef.current];
      if (prev) {
        prev.marker.setIcon(makePriceIcon(prev.service, false));
        prev.marker.setZIndexOffset(0);
      }
      prevHovRef.current = null;
    }

    // Highlight new hovered marker
    if (hoveredServiceId !== null) {
      const entry = markersRef.current[hoveredServiceId];
      if (entry) {
        entry.marker.setIcon(makePriceIcon(entry.service, true));
        entry.marker.setZIndexOffset(1000);
        prevHovRef.current = hoveredServiceId;
      }
    }
  }, [hoveredServiceId]);

  return (
    <div className="mv-map-wrapper" style={{ height }}>
      <div className="mv-map" ref={containerRef} />
    </div>
  );
};

export default MapView;
