// « Fil_du_monde.exe » : le fil du monde de 2006 à 2046 ; les nouvelles défilent aussi dans le bandeau du bas (js/bandeau.js).
// Les événements eux-mêmes sont dans js/evenements.js (chargé juste avant ce fichier).

const EVENEMENTS = window.EVENEMENTS_DONNEES || [];

const TRADUCTIONS_CHRONO = {
  fr: { f_alertes: "Alertes_mondiales.exe", ch_titre: "Le fil du monde, 2006 → 2026", ch_desc: "Les grands tournants de l'époque. Les événements majeurs déclenchent une alerte plein écran.", ch_annee: "Année", ch_toutes: "Toutes", ch_alertes_on: "🔔 Grandes alertes : activées", ch_alertes_off: "🔕 Grandes alertes : masquées", ch_lecture: "▶ Lecture", ch_pause: "⏸ Pause", ch_rejouer: "↻ Rejouer les alertes", ch_details: "Voir les détails", ch_fermer: "Fermer", ch_aucun: "Aucun événement pour ce filtre.", g_critique: "CRITIQUE", g_majeure: "MAJEURE", g_info: "INFO", c_tous: "Tout", c_sante: "Santé", c_tech: "Tech & IA", c_climat: "Climat", c_science: "Science", c_economie: "Économie", ch_alerte: "ALERTE", ch_traduit: "⇄ traduction automatique" },
  en: { f_alertes: "World_alerts.exe", ch_titre: "The world's timeline, 2006 → 2026", ch_desc: "The great turning points of the era. Major events trigger a full-screen alert.", ch_annee: "Year", ch_toutes: "All", ch_alertes_on: "🔔 Major alerts: on", ch_alertes_off: "🔕 Major alerts: hidden", ch_lecture: "▶ Play", ch_pause: "⏸ Pause", ch_rejouer: "↻ Replay alerts", ch_details: "See details", ch_fermer: "Close", ch_aucun: "No event for this filter.", g_critique: "CRITICAL", g_majeure: "MAJOR", g_info: "INFO", c_tous: "All", c_sante: "Health", c_tech: "Tech & AI", c_climat: "Climate", c_science: "Science", c_economie: "Economy", ch_alerte: "ALERT", ch_traduit: "⇄ automatic translation" },
  ar: { f_alertes: "تنبيهات_العالم.exe", ch_titre: "مسار العالم، 2006 ← 2026", ch_desc: "المنعطفات الكبرى في هذه الحقبة. تُطلق الأحداث الكبرى تنبيهًا بملء الشاشة.", ch_annee: "السنة", ch_toutes: "الكل", ch_alertes_on: "🔔 التنبيهات الكبرى: مفعّلة", ch_alertes_off: "🔕 التنبيهات الكبرى: مخفية", ch_lecture: "▶ تشغيل", ch_pause: "⏸ إيقاف مؤقت", ch_rejouer: "↻ إعادة التنبيهات", ch_details: "عرض التفاصيل", ch_fermer: "إغلاق", ch_aucun: "لا توجد أحداث لهذا التصفية.", g_critique: "حرج", g_majeure: "كبير", g_info: "معلومة", c_tous: "الكل", c_sante: "الصحة", c_tech: "التقنية والذكاء الاصطناعي", c_climat: "المناخ", c_science: "العلوم", c_economie: "الاقتصاد", ch_alerte: "تنبيه", ch_traduit: "⇄ ترجمة آلية" },
  zh: { f_alertes: "世界警报.exe", ch_titre: "世界时间线，2006 → 2026", ch_desc: "这个时代的重大转折。重大事件会触发全屏警报。", ch_annee: "年份", ch_toutes: "全部", ch_alertes_on: "🔔 重大警报：开启", ch_alertes_off: "🔕 重大警报：隐藏", ch_lecture: "▶ 播放", ch_pause: "⏸ 暂停", ch_rejouer: "↻ 重播警报", ch_details: "查看详情", ch_fermer: "关闭", ch_aucun: "此筛选条件下没有事件。", g_critique: "严重", g_majeure: "重大", g_info: "信息", c_tous: "全部", c_sante: "健康", c_tech: "科技与 AI", c_climat: "气候", c_science: "科学", c_economie: "经济", ch_alerte: "警报", ch_traduit: "⇄ 自动翻译" },
  es: { f_alertes: "Alertas_mundiales.exe", ch_titre: "La cronología del mundo, 2006 → 2026", ch_desc: "Los grandes giros de la época. Los acontecimientos importantes activan una alerta a pantalla completa.", ch_annee: "Año", ch_toutes: "Todos", ch_alertes_on: "🔔 Grandes alertas: activadas", ch_alertes_off: "🔕 Grandes alertas: ocultas", ch_lecture: "▶ Reproducir", ch_pause: "⏸ Pausa", ch_rejouer: "↻ Repetir alertas", ch_details: "Ver detalles", ch_fermer: "Cerrar", ch_aucun: "No hay acontecimientos para este filtro.", g_critique: "CRÍTICA", g_majeure: "MAYOR", g_info: "INFO", c_tous: "Todo", c_sante: "Salud", c_tech: "Tecnología e IA", c_climat: "Clima", c_science: "Ciencia", c_economie: "Economía", ch_alerte: "ALERTA", ch_traduit: "⇄ traducción automática" },
  it: { f_alertes: "Allerte_mondiali.exe", ch_titre: "La cronologia del mondo, 2006 → 2026", ch_desc: "Le grandi svolte dell'epoca. Gli eventi principali fanno scattare un'allerta a schermo intero.", ch_annee: "Anno", ch_toutes: "Tutti", ch_alertes_on: "🔔 Grandi allerte: attive", ch_alertes_off: "🔕 Grandi allerte: nascoste", ch_lecture: "▶ Riproduci", ch_pause: "⏸ Pausa", ch_rejouer: "↻ Ripeti le allerte", ch_details: "Vedi dettagli", ch_fermer: "Chiudi", ch_aucun: "Nessun evento per questo filtro.", g_critique: "CRITICA", g_majeure: "MAGGIORE", g_info: "INFO", c_tous: "Tutto", c_sante: "Salute", c_tech: "Tech e IA", c_climat: "Clima", c_science: "Scienza", c_economie: "Economia", ch_alerte: "ALLERTA", ch_traduit: "⇄ traduzione automatica" },
  pt: { f_alertes: "Alertas_mundiais.exe", ch_titre: "A linha do tempo do mundo, 2006 → 2026", ch_desc: "As grandes viradas da época. Os acontecimentos importantes disparam um alerta em tela cheia.", ch_annee: "Ano", ch_toutes: "Todos", ch_alertes_on: "🔔 Grandes alertas: ativados", ch_alertes_off: "🔕 Grandes alertas: ocultos", ch_lecture: "▶ Reproduzir", ch_pause: "⏸ Pausar", ch_rejouer: "↻ Repetir alertas", ch_details: "Ver detalhes", ch_fermer: "Fechar", ch_aucun: "Nenhum acontecimento para este filtro.", g_critique: "CRÍTICO", g_majeure: "IMPORTANTE", g_info: "INFO", c_tous: "Tudo", c_sante: "Saúde", c_tech: "Tecnologia e IA", c_climat: "Clima", c_science: "Ciência", c_economie: "Economia", ch_alerte: "ALERTA", ch_traduit: "⇄ tradução automática" },
};
for (const [langue, textes] of Object.entries(TRADUCTIONS_CHRONO)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

// Textes ajoutés : le fil n'ouvre plus d'alertes plein écran, les nouvelles défilent dans le bandeau du bas (js/bandeau.js)
Object.entries({
  fr: { f_alertes: "Fil_du_monde.exe", ch_desc: "Les grands tournants de l'époque. Ils défilent aussi en direct dans le bandeau d'actualités en bas de l'écran.", ch_bandeau_on: "📰 Bandeau d'actus : affiché", ch_bandeau_off: "📰 Bandeau d'actus : masqué", ch_masquer: "Masquer les détails", ch_photos: "📷 Photos", ch_titre: "Le fil du monde, 2006 → 2046", c_societe: "Société", ch_projection: "Projection", ch_base: "Base" },
  en: { f_alertes: "World_feed.exe", ch_desc: "The great turning points of the era. They also scroll live in the news ticker at the bottom of the screen.", ch_bandeau_on: "📰 News ticker: shown", ch_bandeau_off: "📰 News ticker: hidden", ch_masquer: "Hide details", ch_photos: "📷 Photos", ch_titre: "The world's timeline, 2006 → 2046", c_societe: "Society", ch_projection: "Projection", ch_base: "Basis" },
  ar: { f_alertes: "خيط_العالم.exe", ch_desc: "المنعطفات الكبرى في هذه الحقبة. تمرّ أيضًا مباشرة في شريط الأخبار أسفل الشاشة.", ch_bandeau_on: "📰 شريط الأخبار: ظاهر", ch_bandeau_off: "📰 شريط الأخبار: مخفي", ch_masquer: "إخفاء التفاصيل", ch_photos: "📷 صور", ch_titre: "مسار العالم، 2006 ← 2046", c_societe: "المجتمع", ch_projection: "إسقاط", ch_base: "الأساس" },
  zh: { f_alertes: "世界动态.exe", ch_desc: "这个时代的重大转折。它们也会在屏幕底部的新闻滚动条中实时滚动。", ch_bandeau_on: "📰 新闻滚动条：显示", ch_bandeau_off: "📰 新闻滚动条：隐藏", ch_masquer: "隐藏详情", ch_photos: "📷 图片", ch_titre: "世界时间线，2006 → 2046", c_societe: "社会", ch_projection: "预测", ch_base: "依据" },
  es: { f_alertes: "Hilo_del_mundo.exe", ch_desc: "Los grandes giros de la época. También pasan en directo por la cinta de noticias de la parte inferior.", ch_bandeau_on: "📰 Cinta de noticias: visible", ch_bandeau_off: "📰 Cinta de noticias: oculta", ch_masquer: "Ocultar detalles", ch_photos: "📷 Fotos", ch_titre: "La cronología del mundo, 2006 → 2046", c_societe: "Sociedad", ch_projection: "Proyección", ch_base: "Base" },
  it: { f_alertes: "Filo_del_mondo.exe", ch_desc: "Le grandi svolte dell'epoca. Scorrono anche in diretta nella barra delle notizie in basso.", ch_bandeau_on: "📰 Barra notizie: visibile", ch_bandeau_off: "📰 Barra notizie: nascosta", ch_masquer: "Nascondi dettagli", ch_photos: "📷 Foto", ch_titre: "La cronologia del mondo, 2006 → 2046", c_societe: "Società", ch_projection: "Proiezione", ch_base: "Base" },
  pt: { f_alertes: "Fio_do_mundo.exe", ch_desc: "As grandes viradas da época. Elas também passam ao vivo na faixa de notícias na parte de baixo da tela.", ch_bandeau_on: "📰 Faixa de notícias: visível", ch_bandeau_off: "📰 Faixa de notícias: oculta", ch_masquer: "Ocultar detalhes", ch_photos: "📷 Fotos", ch_titre: "A linha do tempo do mundo, 2006 → 2046", c_societe: "Sociedade", ch_projection: "Projeção", ch_base: "Base" },
}).forEach(([l, t]) => { if (window.I18N?.[l]) Object.assign(window.I18N[l], t); });

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const CATEGORIES = ["tous", "sante", "tech", "climat", "science", "economie", "societe"];
  const langue = () => window.langueCourante?.() || "fr";

  let filtreAnnee = "toutes", filtreCat = "tous";
  const ouverts = new Set(); // événements dont les détails sont dépliés

  // Texte d'un événement dans la langue courante : fr/en vérifiés, sinon API (repli anglais)
  function textes(ev) { return langue() === "fr" ? ev.fr : ev.en; }
  async function textesTraduits(ev) {
    const l = langue();
    if (l === "fr" || l === "en" || !window.traduireApi) return { ...textes(ev), api: false };
    const morceaux = [ev.fr.titre, ev.fr.texte, ...ev.fr.chiffres];
    const res = await Promise.all(morceaux.map((m) => window.traduireApi(m, "fr", l)));
    if (res.some((r) => !r)) return { ...ev.en, api: false };
    return { titre: res[0], texte: res[1], chiffres: res.slice(2), api: true };
  }

  const elt = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const badge = (g) => elt("span", `gravite ${g}`, window.t("g_" + g));

  // ---------- Filtres ----------
  function construireFiltres() {
    const sel = $("#ch-annee");
    const annees = [...new Set(EVENEMENTS.map((e) => e.annee))].sort();
    sel.replaceChildren(new Option(window.t("ch_toutes"), "toutes"), ...annees.map((a) => new Option(a, a)));
    sel.value = filtreAnnee;
    $("#ch-cats").replaceChildren(...CATEGORIES.map((c) => {
      const b = elt("button", "filtre", window.t("c_" + c));
      b.type = "button";
      b.setAttribute("aria-pressed", String(c === filtreCat));
      b.addEventListener("click", () => { filtreCat = c; construireFiltres(); afficherFil(); });
      return b;
    }));
    const actif = window.bandeauActif?.() ?? true;
    $("#ch-bandeau").textContent = window.t(actif ? "ch_bandeau_on" : "ch_bandeau_off");
    $("#ch-bandeau").setAttribute("aria-pressed", String(actif));
  }
  const visibles = () => EVENEMENTS.filter((e) => (filtreAnnee === "toutes" || e.annee == filtreAnnee) && (filtreCat === "tous" || e.categorie === filtreCat));

  // ---------- Fil d'événements (détails dépliés sur place, plus de plein écran) ----------
  let observateur;
  function afficherFil() {
    const fil = $("#ch-fil");
    observateur?.disconnect();
    const liste = visibles();
    if (!liste.length) { fil.replaceChildren(elt("li", "ch-vide", window.t("ch_aucun"))); return; }
    fil.replaceChildren(...liste.map((ev) => {
      const tx = textes(ev);
      const li = elt("li", `evenement ${ev.gravite}`);
      li.dataset.id = ev.id;
      const tete = elt("div", "ev-tete");
      tete.append(elt("span", "ev-annee", ev.annee), badge(ev.gravite), elt("span", "ev-cat", window.t("c_" + ev.categorie)));
      if (ev.projection) { li.classList.add("projection"); tete.append(elt("span", "ev-projection", "◇ " + window.t("ch_projection"))); }
      const corps = elt("div", "ev-corps");
      const h3 = elt("h3", null, tx.titre), p = elt("p", null, tx.texte);
      const ul = elt("ul", "ev-chiffres");
      ul.id = "ev-" + ev.id;
      ul.replaceChildren(...tx.chiffres.map((c) => elt("li", null, c)));
      ul.hidden = !ouverts.has(ev.id);
      const actions = elt("div", "ev-actions");
      const det = elt("button", "btn", window.t(ouverts.has(ev.id) ? "ch_masquer" : "ch_details"));
      det.type = "button";
      det.setAttribute("aria-expanded", String(ouverts.has(ev.id)));
      det.setAttribute("aria-controls", ul.id);
      det.addEventListener("click", () => {
        ul.hidden = !ul.hidden;
        if (ul.hidden) ouverts.delete(ev.id); else ouverts.add(ev.id);
        det.textContent = window.t(ul.hidden ? "ch_details" : "ch_masquer");
        det.setAttribute("aria-expanded", String(!ul.hidden));
      });
      const ph = elt("button", "btn", window.t("ch_photos"));
      ph.type = "button";
      ph.addEventListener("click", () => window.ouvrirPhototheque?.(ev.image.requete, tx.titre));
      actions.append(det, ph);
      corps.append(h3, p);
      if (ev.base) corps.append(elt("p", "ev-base", `${window.t("ch_base")} : ${ev.base}`));
      corps.append(ul, actions);
      const vignette = elt("div", "ev-image");
      vignette.dataset.charge = "0";
      li.append(tete, vignette, corps);
      // Traduction API des 5 autres langues
      textesTraduits(ev).then((t) => {
        if (!li.isConnected) return;
        h3.textContent = t.titre; p.textContent = t.texte;
        ul.replaceChildren(...t.chiffres.map((c) => elt("li", null, c)));
        if (t.api) p.append(elt("small", "badge-trad", " " + window.t("ch_traduit")));
      });
      return li;
    }));
    // Images chargées seulement quand l'événement apparaît (lazy-loading)
    observateur = new IntersectionObserver((entrees) => {
      for (const e of entrees) {
        if (!e.isIntersecting) continue;
        const ev = EVENEMENTS.find((x) => x.id === e.target.dataset.id);
        const v = $(".ev-image", e.target);
        if (v.dataset.charge === "0") { v.dataset.charge = "1"; Images.afficher(v, ev.image, textes(ev).titre); }
        observateur.unobserve(e.target);
      }
    }, { root: fil, rootMargin: "120px" });
    fil.querySelectorAll(".evenement").forEach((li) => observateur.observe(li));
  }

  // Ouvre le fil sur un événement, détails dépliés et surlignés (bandeau, portail temporel)
  function montrer(id) {
    const ev = EVENEMENTS.find((e) => e.id === id);
    if (!ev) return;
    window.ouvrirFenetre?.("alertes");
    if (!visibles().includes(ev)) { filtreAnnee = "toutes"; filtreCat = "tous"; construireFiltres(); }
    ouverts.add(id);
    afficherFil();
    const li = $(`#ch-fil [data-id="${id}"]`);
    li?.scrollIntoView({ block: "center", behavior: "smooth" });
    li?.classList.add("surligne");
    setTimeout(() => li?.classList.remove("surligne"), 2200);
  }

  window.EVENEMENTS_CHRONO = EVENEMENTS;
  window.montrerEvenement = montrer;
  window.ouvrirAlerteChrono = montrer; // compatibilité : plus d'alerte plein écran
  window.textesEvenement = textesTraduits;

  document.addEventListener("DOMContentLoaded", () => {
    if (!$("#fen-alertes")) return;
    construireFiltres();
    afficherFil();
    $("#ch-annee").addEventListener("change", (e) => { filtreAnnee = e.target.value; afficherFil(); });
    $("#ch-bandeau").addEventListener("click", () => { window.basculerBandeau?.(); construireFiltres(); });
    document.addEventListener("langue", () => { construireFiltres(); afficherFil(); });
  });
})();
