// Service d'images modulaire : sources ouvertes, crédits et licences, cache, lazy-loading, repli propre.
// Utilisation : const img = await Images.trouver({ commons: "File:Xxx.jpg", requete: "mots clés" });
//               Images.afficher(conteneur, demande)  → <figure> avec image paresseuse + crédit, ou visuel de secours.
// Ajouter une source : écrire un objet { nom, actif, chercher(demande) → { url, miniature, auteur, licence, lienLicence, page } | null }
// et l'insérer dans SOURCES (l'ordre = la priorité). Aucune dépendance à Google Custom Search (fermeture le 1er janvier 2027).

window.Images = (function () {
  const sansHtml = (s) => (s ? new DOMParser().parseFromString(s, "text/html").documentElement.textContent.trim() : "");

  async function json(url) {
    const ctrl = new AbortController();
    const m = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(url, { signal: ctrl.signal });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } finally { clearTimeout(m); }
  }

  // --- Wikimedia Commons : fichier précis (le plus fiable) ou recherche ---
  function depuisCommons(page) {
    const ii = page?.imageinfo?.[0];
    if (!ii) return null;
    const meta = ii.extmetadata || {};
    return {
      url: ii.thumburl || ii.url, auteur: sansHtml(meta.Artist?.value) || "Wikimedia Commons",
      licence: meta.LicenseShortName?.value || "", lienLicence: meta.LicenseUrl?.value || "",
      page: ii.descriptionurl, source: "Wikimedia Commons",
    };
  }
  const commons = {
    nom: "Wikimedia Commons", actif: true,
    async chercher(d) {
      const base = "https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=800";
      if (d.commons) {
        const j = await json(`${base}&titles=${encodeURIComponent(d.commons)}`);
        const r = depuisCommons(Object.values(j.query?.pages || {})[0]);
        if (r) return r;
      }
      if (!d.requete) return null;
      const j = await json(`${base}&generator=search&gsrnamespace=6&gsrlimit=1&gsrsearch=${encodeURIComponent(d.requete + " filetype:bitmap")}`);
      return depuisCommons(Object.values(j.query?.pages || {})[0]);
    },
  };

  // --- Openverse (WordPress) : 800 millions d'images sous licences ouvertes ---
  const openverse = {
    nom: "Openverse", actif: true,
    async chercher(d) {
      if (!d.requete) return null;
      const j = await json(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(d.requete)}&page_size=1&license_type=all-cc`);
      const r = j.results?.[0];
      return r ? { url: r.thumbnail || r.url, auteur: r.creator || "?", licence: `CC ${String(r.license).toUpperCase()} ${r.license_version || ""}`.trim(), lienLicence: r.license_url, page: r.foreign_landing_url, source: "Openverse" } : null;
    },
  };

  // --- Unsplash / Pexels : nécessitent une clé gratuite. Renseigner la clé et passer actif à true. ---
  const unsplash = {
    nom: "Unsplash", actif: false, cle: "",
    async chercher(d) {
      const j = await json(`https://api.unsplash.com/search/photos?per_page=1&query=${encodeURIComponent(d.requete)}&client_id=${this.cle}`);
      const r = j.results?.[0];
      return r ? { url: r.urls.regular, auteur: r.user.name, licence: "Unsplash License", lienLicence: "https://unsplash.com/license", page: r.links.html, source: "Unsplash" } : null;
    },
  };
  const pexels = {
    nom: "Pexels", actif: false, cle: "",
    async chercher(d) {
      const r0 = await fetch(`https://api.pexels.com/v1/search?per_page=1&query=${encodeURIComponent(d.requete)}`, { headers: { Authorization: this.cle } });
      const r = (await r0.json()).photos?.[0];
      return r ? { url: r.src.large, auteur: r.photographer, licence: "Pexels License", lienLicence: "https://www.pexels.com/license/", page: r.url, source: "Pexels" } : null;
    },
  };

  const SOURCES = [commons, openverse, unsplash, pexels];
  const memoire = new Map();

  async function trouver(demande) {
    const cle = "img-" + (demande.commons || demande.requete);
    if (memoire.has(cle)) return memoire.get(cle);
    try { const c = JSON.parse(localStorage.getItem(cle) || "null"); if (c && Date.now() - c.quand < 7 * 864e5) { memoire.set(cle, c.img); return c.img; } } catch { /* rien */ }
    const p = (async () => {
      for (const s of SOURCES.filter((x) => x.actif)) {
        try {
          const img = await s.chercher(demande);
          if (img?.url) {
            try { localStorage.setItem(cle, JSON.stringify({ quand: Date.now(), img })); } catch { /* plein */ }
            return img;
          }
        } catch { /* source suivante */ }
      }
      return null;
    })();
    memoire.set(cle, p);
    return p;
  }

  // Précharge les prochaines images (appelé par la chronologie) sans bloquer l'affichage
  const precharger = (demandes) => demandes.forEach((d) => trouver(d).then((img) => { if (img) { const i = new Image(); i.decoding = "async"; i.src = img.url; } }));

  function secours(conteneur, texte) {
    const div = document.createElement("div");
    div.className = "img-secours";
    div.setAttribute("role", "img");
    div.setAttribute("aria-label", texte);
    div.textContent = "IMG_??.JPG — 0 %";
    conteneur.replaceChildren(div);
  }

  async function afficher(conteneur, demande, alt = "") {
    conteneur.classList.add("img-boite");
    conteneur.replaceChildren(Object.assign(document.createElement("div"), { className: "img-chargement" }));
    const img = await trouver(demande);
    if (!img) return secours(conteneur, alt);
    const fig = document.createElement("figure");
    const el = new Image();
    el.loading = "lazy"; el.decoding = "async"; el.alt = alt; el.src = img.url;
    el.addEventListener("error", () => secours(conteneur, alt), { once: true });
    const cap = document.createElement("figcaption");
    const lien = (href, txt) => { const a = document.createElement("a"); a.href = href || "#"; a.target = "_blank"; a.rel = "noopener"; a.textContent = txt; return a; };
    cap.append("© ", img.auteur, " · ");
    cap.append(img.lienLicence ? lien(img.lienLicence, img.licence || "licence") : img.licence);
    cap.append(" · ", lien(img.page, img.source));
    fig.append(el, cap);
    conteneur.replaceChildren(fig);
  }

  return { SOURCES, trouver, afficher, precharger };
})();
