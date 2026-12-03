// Interface des jetons : compteur dans l'en-tête, notifications et section « Vos jetons de mémoire ».
// S'appuie sur window.Jetons (jetons.js).
(function () {
  "use strict";

  const J = window.Jetons;
  if (!J) return;

  const $ = (sel) => document.querySelector(sel);
  const totaux = { oeuvres: null, questions: null };
  const pluriel = (n, mot) => `${n} ${mot}${Math.abs(n) > 1 ? "s" : ""}`;

  function creer(tag, attrs = {}, enfants = []) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") el.textContent = v;
      else if (k === "class") el.className = v;
      else el.setAttribute(k, v);
    }
    for (const e of [].concat(enfants)) if (e !== null && e !== undefined) el.append(e);
    return el;
  }

  /* ---------- Compteur de l'en-tête ---------- */
  function majPastille(anime) {
    const pastille = $("#jetons-pastille");
    if (!pastille) return;
    const n = J.solde();
    $("#jetons-solde").textContent = String(n);
    const mot = pastille.querySelector(".jetons-mot");
    if (mot) mot.textContent = n > 1 ? "jetons" : "jeton";
    pastille.setAttribute("aria-label", `${pluriel(n, "jeton")} de mémoire. Voir le portefeuille`);
    if (anime) {
      pastille.classList.remove("bump");
      void pastille.offsetWidth; // relance l'animation
      pastille.classList.add("bump");
    }
  }

  /* ---------- Notifications ---------- */
  function notifier(texte, type = "gain") {
    const zone = $("#toasts");
    if (!zone) return;
    const toast = creer("div", { class: `toast toast-${type}` }, [
      creer("span", { class: "toast-icone", "aria-hidden": "true" }),
      creer("p", { text: texte }),
    ]);
    zone.append(toast);
    while (zone.children.length > 3) zone.firstElementChild.remove();
    setTimeout(() => toast.classList.add("sortie"), 3600);
    setTimeout(() => toast.remove(), 4000);
  }

  /* ---------- Section portefeuille ---------- */
  function texteAvecTotal(n, total) {
    return total ? `${n} / ${total}` : String(n);
  }

  function dateCourte(ms) {
    try {
      return new Date(ms).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  }

  function rendrePortefeuille() {
    if ($("#portefeuille-solde")) {
      const s = J.stats();
      $("#portefeuille-solde").textContent = String(J.solde());
      $("#portefeuille-unite").textContent = J.solde() > 1 ? "jetons" : "jeton";
      $("#portefeuille-total").textContent = String(J.totalGagne());
      $("#portefeuille-oeuvres").textContent = texteAvecTotal(s.oeuvres, totaux.oeuvres);
      $("#portefeuille-savoirs").textContent = texteAvecTotal(s.connaissances, totaux.questions);
      $("#portefeuille-bluffs").textContent = String(s.bluffsDemasques);

      const badges = J.badges();
      $("#badges-compte").textContent = `${badges.filter((b) => b.obtenu).length} / ${badges.length}`;
      $("#badges").replaceChildren(...badges.map((b) =>
        creer("li", { class: `badge${b.obtenu ? " obtenu" : ""}` }, [
          creer("span", { class: "badge-medaille", "aria-hidden": "true" }),
          creer("div", {}, [
            creer("p", { class: "badge-nom", text: b.nom }),
            creer("p", { class: "badge-desc", text: b.description }),
            creer("p", { class: "badge-etat", text: b.obtenu ? `Obtenu · ${dateCourte(b.date)}` : "À débloquer" }),
          ]),
        ])));
    }

    if ($("#historique")) {
      const histo = J.historique().slice(0, 30);
      $("#historique").replaceChildren(...(histo.length
        ? histo.map((h) => creer("li", { class: h.delta > 0 ? "plus" : "moins" }, [
          creer("span", { class: "delta", text: `${h.delta > 0 ? "+" : "−"}${Math.abs(h.delta)}` }),
          creer("span", { text: h.raison || "—" }),
          creer("span", { class: "quand", text: dateCourte(h.date) }),
        ]))
        : [creer("li", { class: "vide", text: "Aucun mouvement pour l'instant." })]));
    }
  }

  // Remise à zéro en deux clics, pour éviter les accidents (sans boîte de dialogue).
  function brancherRemiseAZero() {
    const bouton = $("#jetons-reset");
    if (!bouton) return;
    const libelle = bouton.textContent;
    let armeJusqua = 0;
    bouton.addEventListener("click", () => {
      if (Date.now() < armeJusqua) {
        armeJusqua = 0;
        bouton.textContent = libelle;
        J.reinitialiser();
        notifier("Portefeuille remis à zéro.", "info");
        return;
      }
      armeJusqua = Date.now() + 4000;
      bouton.textContent = "Cliquez encore pour confirmer";
      setTimeout(() => { if (Date.now() >= armeJusqua) bouton.textContent = libelle; }, 4100);
    });
  }

  J.ecouter((ev) => {
    if (ev.type === "gain") {
      if (!ev.discret) notifier(`+${pluriel(ev.delta, "jeton")} · ${ev.raison}`, "gain");
      majPastille(true);
    } else if (ev.type === "badge") {
      notifier(`Badge débloqué : ${ev.badge.nom}`, "badge");
    } else if (ev.type === "change") {
      majPastille(false);
      rendrePortefeuille();
    }
  });

  /* ---------- Menu déroulant de la pastille ---------- */
  function brancherMenuSolde() {
    const pastille = $("#jetons-pastille");
    const menu = $("#menu-carte-solde");
    if (!pastille || !menu) return;

    const basculer = (forcerEtat) => {
      const ouvrir = typeof forcerEtat === "boolean" ? forcerEtat : menu.hidden;
      menu.hidden = !ouvrir;
      pastille.setAttribute("aria-expanded", String(ouvrir));
    };

    pastille.addEventListener("click", (e) => {
      e.stopPropagation();
      basculer();
    });

    // Ferme si on clique en dehors du menu
    document.addEventListener("click", (e) => {
      if (!menu.hidden && !menu.contains(e.target) && !pastille.contains(e.target)) {
        basculer(false);
      }
    });

    // Ferme avec la touche Échap
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.hidden) {
        basculer(false);
        pastille.focus();
      }
    });

    // Ferme le menu au clic sur "Historique →"
    const lien = menu.querySelector(".menu-solde-lien");
    if (lien) {
      lien.addEventListener("click", () => basculer(false));
    }
  }

  window.Portefeuille = {
    /** Indique combien d'œuvres ou de questions existent, pour afficher « 3 / 16 ». */
    definirTotal(nom, n) {
      if (nom in totaux) totaux[nom] = n;
      rendrePortefeuille();
    },
    notifier,
  };
  
  brancherRemiseAZero();
  brancherMenuSolde();
  majPastille(false);
  rendrePortefeuille();
  // Premiers jetons offerts à la première visite (une seule fois).
  J.bienvenue();
})();
