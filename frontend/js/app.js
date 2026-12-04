// Point d'entrée du front : frise, salles et visite guidée.
// Les données viennent de l'API Spring Boot (GET /api/oeuvres) ou, en secours, de js/data.js.

// Relatif : marche quand Spring Boot sert le site (http://localhost:8080).
const API_URL = "/api/oeuvres";

async function chargerOeuvres() {
  // index.html ouvert directement (file://) : pas d'API, on prend js/data.js.
  if (location.protocol === "file:") return window.OEUVRES || [];
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    if (Array.isArray(data) && data.length) return data;
    throw new Error("vide");
  } catch {
    return window.OEUVRES || [];
  }
}

// Votes partagés avec la version terminal (curl -d "id=..." /vote). null : API absente, pas de bouton.
let VOTES = null;

async function chargerVotes() {
  if (location.protocol === "file:") return null;
  try {
    const res = await fetch("/api/votes");
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

const $ = (sel) => document.querySelector(sel);
const libelleEpoque = (e) => (e === "passe" ? t("ep_passe") : t("ep_futur"));

function creer(tag, attrs = {}, enfants = []) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "text") el.textContent = v;
    else if (k === "class") el.className = v;
    else el.setAttribute(k, v);
  }
  for (const e of [].concat(enfants)) if (e) el.append(e);
  return el;
}

/* ---------- Frise ---------- */
function afficherFrise(oeuvres, allerA) {
  const liste = $("#frise-liste");
  liste.replaceChildren();
  let basculePlacee = false;

  oeuvres.forEach((o, i) => {
    if (!basculePlacee && o.epoque === "futur") {
      liste.append(creer("li", { class: "bascule", "data-epoque": "bascule", "aria-hidden": "true" }, [
        creer("span", { class: "point" }),
        creer("p", {}, [creer("strong", { text: "2026" }), t("aujourdhui")]),
      ]));
      basculePlacee = true;
    }
    const bouton = creer("button", { type: "button", "aria-label": `${o.annee}, ${tTitre(o)} : ${t("voir_visite")}` }, [
      creer("p", { class: "annee", text: String(o.annee) }),
      creer("p", { class: "titre", text: tTitre(o) }),
    ]);
    bouton.addEventListener("click", () => allerA(i, true));
    liste.append(creer("li", { class: o.epoque, "data-epoque": o.epoque }, [creer("span", { class: "point", "aria-hidden": "true" }), bouton]));
  });

}

/* ---------- Filtres de la frise (liés une seule fois) ---------- */
function lierFiltres() {
  const liste = $("#frise-liste");
  document.querySelectorAll("#fen-frise .filtre").forEach((btn) => {
    btn.addEventListener("click", () => {
      const filtre = btn.dataset.filtre;
      document.querySelectorAll("#fen-frise .filtre").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      let visibles = 0;
      liste.querySelectorAll("li").forEach((li) => {
        const ep = li.dataset.epoque;
        const montrer = filtre === "tout" || ep === filtre;
        li.hidden = !montrer || (ep === "bascule" && filtre !== "tout");
        if (montrer && ep !== "bascule") visibles++;
      });
      $("#frise-statut").textContent = `${visibles} ${t("affichees")}`;
      liste.scrollTo({ left: 0 });
    });
  });
}

/* ---------- Votes ---------- */
function boutonVote(o) {
  if (!VOTES) return null;
  const bouton = creer("button", { type: "button", class: "vote", "aria-label": `${t("voter")} ${tTitre(o)}`, text: `♥ ${VOTES[o.id] ?? 0}` });
  bouton.addEventListener("click", async () => {
    try {
      const res = await fetch(`/api/votes/${encodeURIComponent(o.id)}`, { method: "POST" });
      if (!res.ok) return;
      const { votes } = await res.json();
      VOTES[o.id] = votes;
      bouton.textContent = `♥ ${votes}`;
    } catch {
      /* API indisponible : on garde l'ancien compteur */
    }
  });
  return bouton;
}

/* ---------- Salles ---------- */
function afficherSalle(conteneur, oeuvres, tous, allerA) {
  conteneur.replaceChildren();
  for (const o of oeuvres) {
    const index = tous.indexOf(o);
    const voir = creer("button", { type: "button", class: "voir", text: t("ecouter") });
    voir.addEventListener("click", () => allerA(index, true));
    conteneur.append(creer("article", { class: "cartel" }, [
      creer("div", { class: "cartel-visuel", "aria-hidden": "true" }, [creer("div", { class: "arche" }, [creer("span", { text: String(o.annee) })])]),
      creer("div", { class: "cartel-corps" }, [
        o.epoque === "futur" ? creer("span", { class: "etiquette", text: t("imaginee") }) : null,
        creer("h3", { text: tTitre(o) }),
        (() => { const p = creer("p", { text: tTexte(o) }); window.traduireOeuvre?.(p, o); return p; })(),
        boutonVote(o),
        voir,
        o.id === "smartphone" ? creer("button", { type: "button", class: "btn anim", "data-ouvrir": "smartphone", text: t("tel_voir") }) : null,
        window.ARTICLES_REELS?.[o.id] ? creer("button", { type: "button", class: "btn source", "data-source": o.id, "aria-expanded": "false", text: t("src_btn") }) : null,
      ]),
    ]));
  }
}

/* ---------- Visite guidée ---------- */
function creerVisite(oeuvres) {
  const guide = $("#guide");
  const prec = $("#guide-prec");
  const suiv = $("#guide-suiv");
  let position = 0;

  function afficher(i, focus = false) {
    position = Math.max(0, Math.min(oeuvres.length - 1, i));
    const o = oeuvres[position];
    guide.classList.toggle("passe", o.epoque === "passe");
    guide.classList.toggle("futur", o.epoque === "futur");
    $("#guide-arche-annee").textContent = o.annee;
    $("#guide-annee").textContent = `${t("oeuvre")} ${position + 1} · ${o.annee}`;
    $("#guide-titre").textContent = tTitre(o);
    $("#guide-texte").textContent = tTexte(o);
    window.traduireOeuvre?.($("#guide-texte"), o);
    $("#guide-epoque").textContent = libelleEpoque(o.epoque);
    $("#guide-pos").textContent = `${position + 1} / ${oeuvres.length}`;
    $("#guide-barre").style.width = `${((position + 1) / oeuvres.length) * 100}%`;
    prec.disabled = position === 0;
    suiv.disabled = position === oeuvres.length - 1;
    if (focus) {
      window.ouvrirFenetre?.("visite");
      guide.focus({ preventScroll: true });
    }
  }

  prec.addEventListener("click", () => afficher(position - 1));
  suiv.addEventListener("click", () => afficher(position + 1));
  guide.addEventListener("keydown", (e) => {
    const rtl = document.documentElement.dir === "rtl";
    if (e.key === "ArrowLeft") afficher(position + (rtl ? 1 : -1));
    if (e.key === "ArrowRight") afficher(position + (rtl ? -1 : 1));
  });

  afficher(0);
  return { afficher, rafraichir: () => afficher(position) };
}

/* ---------- Démarrage ---------- */
Promise.all([chargerOeuvres(), chargerVotes()]).then(([oeuvres, votes]) => {
  VOTES = votes;
  oeuvres = [...oeuvres].sort((a, b) => a.annee - b.annee);
  if (!oeuvres.length) return;
  const visite = creerVisite(oeuvres);
  const allerA = visite.afficher;
  // Ouvre la visite sur une œuvre précise (utilisé par le casino et le portail temporel)
  window.allerOeuvre = (id) => { const i = oeuvres.findIndex((o) => o.id === id); if (i >= 0) allerA(i, true); };
  document.addEventListener("click", (e) => { if (e.target.closest("#guide-suiv, #guide-prec, .cartel .voir")) setTimeout(() => document.dispatchEvent(new CustomEvent("oeuvre-vue", { detail: $("#guide-titre").textContent })), 0); });
  lierFiltres();
  const rendre = () => {
    afficherFrise(oeuvres, allerA);
    afficherSalle($("#cartels-passe"), oeuvres.filter((o) => o.epoque === "passe"), oeuvres, allerA);
    afficherSalle($("#cartels-futur"), oeuvres.filter((o) => o.epoque === "futur"), oeuvres, allerA);
    document.querySelectorAll("#fen-frise .filtre").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filtre === "tout")));
    visite.rafraichir();
  };
  rendre();
  document.addEventListener("langue", rendre);
});
