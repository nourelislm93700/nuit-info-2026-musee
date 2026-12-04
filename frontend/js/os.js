// « Système d'exploitation » du musée : fenêtres, barre des tâches, menu Démarrer, erreurs, horloge.
// Chaque fenêtre a trois boutons : Ranger (dans la barre des tâches), Agrandir (grand format, plus de détails) et Fermer.

Object.entries({
  fr: { os_ranger: "Ranger dans la barre des tâches", os_agrandir: "Agrandir", os_restaurer: "Taille normale" },
  en: { os_ranger: "Put away in the taskbar", os_agrandir: "Enlarge", os_restaurer: "Normal size" },
  ar: { os_ranger: "وضع في شريط المهام", os_agrandir: "تكبير", os_restaurer: "الحجم العادي" },
  zh: { os_ranger: "收到任务栏", os_agrandir: "放大", os_restaurer: "正常大小" },
  es: { os_ranger: "Guardar en la barra de tareas", os_agrandir: "Ampliar", os_restaurer: "Tamaño normal" },
  it: { os_ranger: "Metti nella barra delle applicazioni", os_agrandir: "Ingrandisci", os_restaurer: "Dimensione normale" },
  pt: { os_ranger: "Guardar na barra de tarefas", os_agrandir: "Ampliar", os_restaurer: "Tamanho normal" },
}).forEach(([l, t]) => { if (window.I18N?.[l]) Object.assign(window.I18N[l], t); });

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const petitEcran = () => matchMedia("(max-width: 760px)").matches;
  let zMax = 100;

  const fenetre = (app) => $(`.fenetre[data-app="${app}"]`);

  /* ---------- Barre des tâches ---------- */
  function boutonTache(app) {
    let b = $(`.tache[data-app="${app}"]`);
    if (!b) {
      const f = fenetre(app);
      b = document.createElement("button");
      b.type = "button";
      b.className = "tache";
      b.dataset.app = app;
      b.textContent = f.dataset.titre;
      b.addEventListener("click", () => {
        if (f.hidden) ouvrir(app);
        else if (f.classList.contains("active")) reduire(app);
        else activer(f);
      });
      $("#taches").append(b);
    }
    return b;
  }
  function majTaches() {
    $$(".tache").forEach((b) => {
      const f = fenetre(b.dataset.app);
      b.setAttribute("aria-pressed", String(!f.hidden && f.classList.contains("active")));
    });
  }

  /* ---------- Fenêtres ---------- */
  function activer(f) {
    $$(".fenetre.active").forEach((x) => x.classList.remove("active"));
    f.classList.add("active");
    f.style.zIndex = ++zMax;
    majTaches();
  }
  function ouvrir(app) {
    const f = fenetre(app);
    if (!f) return;
    f.hidden = false;
    boutonTache(app);
    activer(f);
    fermerMenu();
    if (petitEcran()) f.scrollIntoView({ behavior: "smooth", block: "start" });
    else ($("h1, h2, .contenu p", f) || f).focus?.({ preventScroll: true });
  }
  function fermer(app) {
    const f = fenetre(app);
    f.hidden = true;
    f.classList.remove("active");
    $(`.tache[data-app="${app}"]`)?.remove();
    majTaches();
  }
  function reduire(app) {
    const f = fenetre(app);
    f.hidden = true;
    f.classList.remove("active");
    majTaches();
  }
  window.ouvrirFenetre = ouvrir;

  /* Agrandir : la fenêtre occupe tout le bureau et affiche plus de détails (voir .agrandie dans style.css) */
  function agrandir(f, etat = !f.classList.contains("agrandie")) {
    f.classList.toggle("agrandie", etat);
    activer(f);
    libellesCommandes(f);
    dispatchEvent(new Event("resize")); // globe, cartes et bandeau reprennent la bonne taille
  }
  function libellesCommandes(f) {
    const g = $("[data-agrandir]", f);
    if (g) {
      const grand = f.classList.contains("agrandie");
      g.textContent = grand ? "❐" : "□";
      g.setAttribute("aria-label", window.t(grand ? "os_restaurer" : "os_agrandir"));
      g.setAttribute("aria-pressed", String(grand));
      g.title = g.getAttribute("aria-label");
    }
    const r = $("[data-reduire]", f);
    if (r) { r.setAttribute("aria-label", window.t("os_ranger")); r.title = window.t("os_ranger"); }
    const x = $(".barre-titre [data-fermer]", f);
    if (x) x.title = window.t("os_fermer");
  }
  // Ajoute le bouton Agrandir entre Ranger et Fermer dans chaque fenêtre du musée
  function ajouterAgrandir(f) {
    const cmd = $(".barre-titre .commandes", f);
    if (!cmd || $("[data-agrandir]", cmd)) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "cmd agrandir";
    b.dataset.agrandir = "";
    cmd.insertBefore(b, $("[data-fermer]", cmd));
    $(".barre-titre", f).addEventListener("dblclick", (e) => { if (!e.target.closest("button")) agrandir(f); });
    libellesCommandes(f);
  }

  /* Déplacement à la souris / au doigt par la barre de titre */
  function rendreDeplacable(f) {
    const barre = $(".barre-titre", f);
    barre.addEventListener("pointerdown", (e) => {
      if (petitEcran() || f.classList.contains("agrandie") || e.target.closest("button")) return;
      activer(f);
      const r = f.getBoundingClientRect();
      const bureau = $("#bureau").getBoundingClientRect();
      const dx = e.clientX - r.left, dy = e.clientY - r.top;
      barre.setPointerCapture(e.pointerId);
      const bouger = (ev) => {
        const x = Math.min(Math.max(ev.clientX - dx, -r.width + 80), bureau.width - 80);
        const y = Math.min(Math.max(ev.clientY - dy, 0), bureau.height - 30);
        f.style.left = x + "px";
        f.style.top = y + "px";
      };
      const lacher = () => { barre.removeEventListener("pointermove", bouger); barre.removeEventListener("pointerup", lacher); };
      barre.addEventListener("pointermove", bouger);
      barre.addEventListener("pointerup", lacher);
    });
    f.addEventListener("pointerdown", () => activer(f));
  }

  /* ---------- Menu Démarrer ---------- */
  function fermerMenu() {
    $("#menu-demarrer").hidden = true;
    $("#demarrer").setAttribute("aria-expanded", "false");
  }
  function basculerMenu() {
    const m = $("#menu-demarrer");
    m.hidden = !m.hidden;
    $("#demarrer").setAttribute("aria-expanded", String(!m.hidden));
    if (!m.hidden) $("button", m).focus();
  }

  /* ---------- Pop-ups d'erreur ---------- */
  const MESSAGES = ["err_msg", "err_msg2", "err_msg3"];
  let nbErreurs = 0;
  function erreur(cle, focus = true) {
    const f = $("#modele-erreur").content.firstElementChild.cloneNode(true);
    $$("[data-i18n]", f).forEach((el) => { el.textContent = window.t(el.dataset.i18n); });
    $$("[data-i18n-aria]", f).forEach((el) => el.setAttribute("aria-label", window.t(el.dataset.i18nAria)));
    const msg = $(".erreur-message", f);
    msg.dataset.i18n = cle || MESSAGES[nbErreurs++ % MESSAGES.length];
    msg.textContent = window.t(msg.dataset.i18n);
    const decal = (nbErreurs % 4) * 24;
    f.style.setProperty("--x", `calc(50% - 200px + ${decal}px)`);
    f.style.setProperty("--y", `calc(30% + ${decal}px)`);
    f.querySelectorAll("[data-fermer]").forEach((b) => b.addEventListener("click", () => f.remove()));
    $("[data-reessayer]", f).addEventListener("click", () => {
      f.classList.remove("tremble"); void f.offsetWidth; f.classList.add("tremble");
      msg.dataset.i18n = MESSAGES[nbErreurs++ % MESSAGES.length];
      msg.textContent = window.t(msg.dataset.i18n);
    });
    if (!petitEcran()) rendreDeplacable(f);
    $("#bureau").append(f);
    activer(f);
    if (focus) $("[data-fermer].btn", f).focus();
  }
  window.erreurSysteme = erreur;

  /* ---------- Horloge (bloquée en 2046) ---------- */
  function horloge() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, "0"), mm = String(d.getMinutes()).padStart(2, "0");
    const jj = String(d.getDate()).padStart(2, "0"), mo = String(d.getMonth() + 1).padStart(2, "0");
    $("#horloge").textContent = `${hh}:${mm}  ${jj}/${mo}/2046`;
  }

  /* ---------- Démarrage ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    $$(".fenetre[data-app]").forEach(rendreDeplacable);
    $$(".fenetre[data-app]").forEach(ajouterAgrandir);
    // Les fenêtres s'ouvrent à droite des icônes : on mesure la largeur réelle de la zone d'icônes
    const zoneIcones = () => { const n = $(".icones"); if (n) document.documentElement.style.setProperty("--zone-icones", Math.round(n.getBoundingClientRect().right + 12) + "px"); };
    zoneIcones();
    addEventListener("resize", zoneIcones);
    document.addEventListener("langue", () => $$(".fenetre[data-app]").forEach(libellesCommandes));

    document.addEventListener("click", (e) => {
      const o = e.target.closest("[data-ouvrir]");
      if (o) { ouvrir(o.dataset.ouvrir); return; }
      const f = e.target.closest(".fenetre[data-app]");
      if (e.target.closest("[data-fermer]") && f) fermer(f.dataset.app);
      if (e.target.closest("[data-reduire]") && f) reduire(f.dataset.app);
      if (e.target.closest("[data-agrandir]") && f) agrandir(f);
      if (!e.target.closest("#menu-demarrer, #demarrer")) fermerMenu();
    });

    $("#demarrer").addEventListener("click", basculerMenu);
    $("#eteindre").addEventListener("click", () => {
      fermerMenu();
      document.body.classList.add("eteint");
      setTimeout(() => { document.body.classList.remove("eteint"); erreur("err_eteindre"); }, 1400);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!$("#menu-demarrer").hidden) { fermerMenu(); $("#demarrer").focus(); return; }
      const err = $(".fenetre.erreur.active");
      if (err) { err.remove(); return; }
      const f = $(".fenetre.active[data-app]");
      if (f && f.dataset.app !== "journal") fermer(f.dataset.app);
    });

    ouvrir("journal");
    horloge();
    setInterval(() => { if (!document.hidden) horloge(); }, 30000); // GreenSkill JS03 : rien à faire onglet caché
    // Un souvenir se corrompt après quelques secondes…
    setTimeout(() => erreur("err_msg", false), 12000);
  });
})();
