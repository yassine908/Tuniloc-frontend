import { describe, it, expect, beforeEach } from "vitest";
import { apiUrl, fileUrl, token, getUser, isAuthenticated, authHeaders } from "../../components/common/http";

beforeEach(() => {
  localStorage.clear();
});

describe("http helpers", () => {
  describe("apiUrl / fileUrl (normalisation trailing slash)", () => {
    it("garde un URL déjà slashé", () => {
      expect(apiUrl).toBe("http://127.0.0.1:8000/api/");
      expect(fileUrl).toBe("http://127.0.0.1:8000/");
    });
  });

  describe("token()", () => {
    it("retourne null si pas d'utilisateur stocké", () => {
      expect(token()).toBeNull();
    });
    it("retourne le token depuis localStorage userInfo", () => {
      localStorage.setItem("userInfo", JSON.stringify({ token: "abc123", role: "client" }));
      expect(token()).toBe("abc123");
    });
    it("retourne null si localStorage corrompu (JSON invalide)", () => {
      localStorage.setItem("userInfo", "{not json");
      expect(token()).toBeNull();
    });
    it("retourne null si l'objet n'a pas de token", () => {
      localStorage.setItem("userInfo", JSON.stringify({ role: "client" }));
      expect(token()).toBeNull();
    });
  });

  describe("getUser()", () => {
    it("retourne null si rien stocké", () => {
      expect(getUser()).toBeNull();
    });
    it("retourne l'objet parsé", () => {
      const u = { id: 1, token: "t", role: "partner" };
      localStorage.setItem("userInfo", JSON.stringify(u));
      expect(getUser()).toEqual(u);
    });
    it("retourne null si JSON corrompu", () => {
      localStorage.setItem("userInfo", "###");
      expect(getUser()).toBeNull();
    });
  });

  describe("isAuthenticated()", () => {
    it("false sans token", () => {
      expect(isAuthenticated()).toBe(false);
    });
    it("true avec token valide", () => {
      localStorage.setItem("userInfo", JSON.stringify({ token: "t" }));
      expect(isAuthenticated()).toBe(true);
    });
  });

  describe("authHeaders()", () => {
    it("sans token : n'inclut pas Authorization", () => {
      const h = authHeaders();
      expect(h.Authorization).toBeUndefined();
      expect(h["Content-Type"]).toBe("application/json");
      expect(h.Accept).toBe("application/json");
    });
    it("avec token : inclut Authorization Bearer", () => {
      localStorage.setItem("userInfo", JSON.stringify({ token: "xyz" }));
      const h = authHeaders();
      expect(h.Authorization).toBe("Bearer xyz");
    });
  });
});