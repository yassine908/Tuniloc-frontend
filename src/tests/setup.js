import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, beforeEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import React from "react";
import { server, resetDb } from "./mocks/server";

// ── Environment: fige VITE_API_URL / VITE_FILE_URL comme http.jsx les lit ──
vi.stubEnv("VITE_API_URL", "http://127.0.0.1:8000/api/");
vi.stubEnv("VITE_FILE_URL", "http://127.0.0.1:8000/");
vi.stubEnv("VITE_ENABLE_REVIEWS", "false");

// ── MSW lifecycle ──
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  resetDb();
  globalThis.__TEST_SERVICES__ = undefined;
  globalThis.__TEST_REVIEWS__ = undefined;
  cleanup();
});
afterAll(() => server.close());

// ── localStorage isolé par test ──
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

// ── Timers réels par défaut (certains composants utilisent setTimeout) ──
beforeEach(() => {
  vi.useRealTimers();
});

// ── Leaflet : lourd en jsdom, mocké (default + react-leaflet) ──
const leafStubs = () => ({
  addTo: function () { return this; },
  remove: () => {},
  setView: function () { return this; },
  setLatLng: function () { return this; },
  bindPopup: function () { return this; },
  on: function () { return this; },
  off: () => {},
  getLatLng: () => ({ lat: 0, lng: 0 }),
});
const L = {
  map: () => ({ ...leafStubs(), invalidateSize: () => {}, fitBounds: () => {}, getBounds: () => leafStubs() }),
  latLngBounds: () => leafStubs(),
  tileLayer: () => leafStubs(),
  marker: () => leafStubs(),
  icon: () => ({}),
  divIcon: () => ({}),
  latLng: (lat, lng) => ({ lat, lng }),
  control: () => ({ ...leafStubs(), zoom: () => {} }),
  Icon: { Default: { prototype: { _getIconUrl: () => {} }, mergeOptions: () => {} } },
};
vi.mock("leaflet", () => ({ default: L, ...L }));
vi.mock("react-leaflet", () => ({
  MapContainer: (props) => React.createElement("div", { "data-testid": "map-container" }, props.children),
  TileLayer: () => React.createElement("div", { "data-testid": "tile-layer" }),
  Marker: (props) => React.createElement("div", { "data-testid": "marker" }, props.children),
  Popup: (props) => React.createElement("div", { "data-testid": "popup" }, props.children),
  useMap: () => ({ flyTo: () => {}, setView: () => {} }),
}));

// ── Effets WebGL (silk_effect via @react-three/fiber) — interdits en jsdom ──
vi.mock("../components/effects/silk_effect", () => ({
  __esModule: true,
  default: () => React.createElement("div", { "data-testid": "silk-effect-stub" }),
}));

// matchMedia / IntersectionObserver absents de jsdom
if (!window.matchMedia) {
  window.matchMedia = (q) => ({
    matches: false,
    media: q,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}
if (!window.IntersectionObserver) {
  window.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  };
}

// jsdom ne supporte pas startViewTransition (utilisé par toast)
document.startViewTransition = (fn) => (typeof fn === "function" ? fn() : undefined);

// Pas de scroll réel en jsdom
window.scrollTo = () => {};