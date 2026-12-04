// Guide de première utilisation (onboarding) du Musée 2046.
// - 4 étapes + écran final, barre de progression, points, transitions, astuce « Le saviez-vous ? » par étape
// - sélecteur de langue dès le premier écran (met à jour tout le musée, sans recharger)
// - bouton « Passer » permanent + toast, case « Ne plus afficher au démarrage » (localStorage), « Revoir le guide »
// Ajouter une langue : ajouter un bloc dans GUIDE_TRADUCTIONS (mêmes clés) — le reste du musée se traduit via i18n.js.

const GUIDE_TRADUCTIONS = {
  fr: {
    passer: "Passer", suivant: "Suivant", precedent: "Précédent", commencer: "Entrer dans le musée", revoir: "Revoir le guide",
    ne_plus: "Ne plus afficher au démarrage", astuce: "Le saviez-vous ?", etape: "Étape {n} sur {t}",
    toast: "Guide fermé. Vous le retrouverez dans le menu Démarrer.", menu: "Guide de démarrage", langue: "Langue du guide",
    etapes: [
      { titre: "Bienvenue en 2046", texte: "Cet ordinateur d'avant-guerre a survécu. Il contient le musée des réussites de l'humanité, de 2006 à 2046.", astuce: "Déplacez une fenêtre en la tenant par sa barre de titre. La touche Échap ferme la fenêtre active." },
      { titre: "Les salles du musée", texte: "Ouvrez les icônes du bureau : salle du passé réel, salle du futur imaginé, frise et visite guidée.", astuce: "Vos préférences restent sur votre appareil. Aucune donnée personnelle n'est envoyée : seuls les textes à traduire passent par un service de traduction." },
      { titre: "Le monde réel, en direct", texte: "Station spatiale, population mondiale, bandeau d'actualités en bas de l'écran, photothèque : ces fenêtres affichent des données réelles en direct et citent leurs sources.", astuce: "Les données déjà reçues sont gardées sur votre appareil : moins de téléchargements, donc moins d'énergie consommée." },
      { titre: "À votre façon", texte: "7 langues, traduction automatique des contenus, et un vieil écran qui grésille de temps en temps.", astuce: "Si votre système demande de réduire les animations, les glitches et le scintillement s'arrêtent tout seuls." },
    ],
    fin_titre: "Prêt pour la visite", fin_texte: "Le guide reste disponible dans le menu Démarrer.",
  },
  en: {
    passer: "Skip", suivant: "Next", precedent: "Back", commencer: "Enter the museum", revoir: "Replay the guide",
    ne_plus: "Don't show at startup", astuce: "Did you know?", etape: "Step {n} of {t}",
    toast: "Guide closed. You'll find it again in the Start menu.", menu: "Getting started guide", langue: "Guide language",
    etapes: [
      { titre: "Welcome to 2046", texte: "This pre-war computer survived. It holds the museum of humanity's achievements, from 2006 to 2046.", astuce: "Move a window by dragging its title bar. The Escape key closes the active window." },
      { titre: "The museum rooms", texte: "Open the desktop icons: the real past room, the imagined future room, the timeline and the guided tour.", astuce: "Your preferences stay on your device. No personal data is sent: only the texts to translate go through a translation service." },
      { titre: "The real world, live", texte: "Space station, world population, the news ticker at the bottom, the photo library: these windows show real live data and cite their sources.", astuce: "Data already received is kept on your device: fewer downloads means less energy used." },
      { titre: "Your way", texte: "7 languages, automatic translation of the content, and an old screen that crackles now and then.", astuce: "If your system asks for reduced motion, glitches and flicker stop on their own." },
    ],
    fin_titre: "Ready for the tour", fin_texte: "The guide stays available in the Start menu.",
  },
  ar: {
    passer: "تخطي", suivant: "التالي", precedent: "السابق", commencer: "ادخل المتحف", revoir: "إعادة عرض الدليل",
    ne_plus: "لا تعرض عند البدء", astuce: "هل تعلم؟", etape: "الخطوة {n} من {t}",
    toast: "أُغلق الدليل. ستجده مجددًا في قائمة ابدأ.", menu: "دليل البدء", langue: "لغة الدليل",
    etapes: [
      { titre: "مرحبًا بك في 2046", texte: "نجا هذا الحاسوب من زمن ما قبل الحرب. وهو يضم متحف إنجازات البشرية من 2006 إلى 2046.", astuce: "حرّك النافذة بسحب شريط عنوانها. يغلق مفتاح Échap النافذة النشطة." },
      { titre: "قاعات المتحف", texte: "افتح أيقونات سطح المكتب: قاعة الماضي الحقيقي، وقاعة المستقبل المتخيَّل، والخط الزمني، والجولة المرشدة.", astuce: "تبقى تفضيلاتك على جهازك. لا تُرسَل أي بيانات شخصية: فقط النصوص المراد ترجمتها تمر عبر خدمة ترجمة." },
      { titre: "العالم الحقيقي، مباشرة", texte: "محطة الفضاء، وسكان العالم، وشريط الأخبار أسفل الشاشة، ومكتبة الصور: تعرض هذه النوافذ بيانات حقيقية مباشرة وتذكر مصادرها.", astuce: "تُحفظ ردود الواجهات مؤقتًا: طلبات أقل تعني طاقة أقل." },
      { titre: "على طريقتك", texte: "7 لغات، وترجمة آلية للمحتوى، وشاشة قديمة تطقطق بين حين وآخر.", astuce: "إذا طلب نظامك تقليل الحركة، تتوقف التشويشات والوميض تلقائيًا." },
    ],
    fin_titre: "جاهز للجولة", fin_texte: "يبقى الدليل متاحًا في قائمة ابدأ.",
  },
  zh: {
    passer: "跳过", suivant: "下一步", precedent: "上一步", commencer: "进入博物馆", revoir: "重新查看指南",
    ne_plus: "启动时不再显示", astuce: "你知道吗？", etape: "第 {n} 步，共 {t} 步",
    toast: "指南已关闭。可以在开始菜单中再次找到它。", menu: "入门指南", langue: "指南语言",
    etapes: [
      { titre: "欢迎来到 2046 年", texte: "这台战前的电脑幸存了下来。它保存着 2006 年至 2046 年人类成就的博物馆。", astuce: "拖动标题栏即可移动窗口。按 Esc 键关闭当前窗口。" },
      { titre: "博物馆展厅", texte: "打开桌面图标：真实的过去展厅、想象的未来展厅、时间线和导览。", astuce: "你的偏好设置只保存在你的设备上。不会发送任何个人数据：只有需要翻译的文本会经过翻译服务。" },
      { titre: "真实世界，实时呈现", texte: "空间站、世界人口、屏幕底部的新闻滚动条、图片库：这些窗口实时显示真实数据并注明来源。", astuce: "已收到的数据会保存在你的设备上：下载越少，耗能越少。" },
      { titre: "随心所欲", texte: "7 种语言、自动翻译内容，还有一块不时闪烁的老旧屏幕。", astuce: "如果系统要求减少动画，故障效果和闪烁会自动停止。" },
    ],
    fin_titre: "准备参观", fin_texte: "指南始终可以在开始菜单中找到。",
  },
  es: {
    passer: "Omitir", suivant: "Siguiente", precedent: "Anterior", commencer: "Entrar en el museo", revoir: "Ver la guía de nuevo",
    ne_plus: "No mostrar al iniciar", astuce: "¿Sabías que…?", etape: "Paso {n} de {t}",
    toast: "Guía cerrada. La encontrarás de nuevo en el menú Inicio.", menu: "Guía de inicio", langue: "Idioma de la guía",
    etapes: [
      { titre: "Bienvenido a 2046", texte: "Este ordenador de antes de la guerra sobrevivió. Contiene el museo de los logros de la humanidad, de 2006 a 2046.", astuce: "Mueve una ventana arrastrando su barra de título. La tecla Escape cierra la ventana activa." },
      { titre: "Las salas del museo", texte: "Abre los iconos del escritorio: la sala del pasado real, la sala del futuro imaginado, la cronología y la visita guiada.", astuce: "Tus preferencias se quedan en tu dispositivo. No se envía ningún dato personal: solo los textos que hay que traducir pasan por un servicio de traducción." },
      { titre: "El mundo real, en directo", texte: "Estación espacial, población mundial, la cinta de noticias de abajo, la fototeca: estas ventanas muestran datos reales en directo y citan sus fuentes.", astuce: "Los datos ya recibidos se guardan en tu dispositivo: menos descargas, menos energía consumida." },
      { titre: "A tu manera", texte: "7 idiomas, traducción automática de los contenidos y una pantalla vieja que chisporrotea de vez en cuando.", astuce: "Si tu sistema pide reducir el movimiento, los fallos visuales y el parpadeo se detienen solos." },
    ],
    fin_titre: "Listo para la visita", fin_texte: "La guía sigue disponible en el menú Inicio.",
  },
  it: {
    passer: "Salta", suivant: "Avanti", precedent: "Indietro", commencer: "Entra nel museo", revoir: "Rivedi la guida",
    ne_plus: "Non mostrare all'avvio", astuce: "Lo sapevi?", etape: "Passo {n} di {t}",
    toast: "Guida chiusa. La ritroverai nel menu Start.", menu: "Guida introduttiva", langue: "Lingua della guida",
    etapes: [
      { titre: "Benvenuto nel 2046", texte: "Questo computer d'anteguerra è sopravvissuto. Contiene il museo dei successi dell'umanità, dal 2006 al 2046.", astuce: "Sposta una finestra trascinando la sua barra del titolo. Il tasto Esc chiude la finestra attiva." },
      { titre: "Le sale del museo", texte: "Apri le icone del desktop: la sala del passato reale, la sala del futuro immaginato, la cronologia e la visita guidata.", astuce: "Le tue preferenze restano sul tuo dispositivo. Nessun dato personale viene inviato: solo i testi da tradurre passano da un servizio di traduzione." },
      { titre: "Il mondo reale, in diretta", texte: "Stazione spaziale, popolazione mondiale, la barra delle notizie in basso, la fototeca: queste finestre mostrano dati reali in diretta e ne citano le fonti.", astuce: "I dati già ricevuti restano sul tuo dispositivo: meno download, meno energia consumata." },
      { titre: "A modo tuo", texte: "7 lingue, traduzione automatica dei contenuti e un vecchio schermo che ogni tanto sfrigola.", astuce: "Se il tuo sistema chiede di ridurre le animazioni, glitch e sfarfallio si fermano da soli." },
    ],
    fin_titre: "Pronto per la visita", fin_texte: "La guida resta disponibile nel menu Start.",
  },
  pt: {
    passer: "Pular", suivant: "Próximo", precedent: "Anterior", commencer: "Entrar no museu", revoir: "Rever o guia",
    ne_plus: "Não mostrar ao iniciar", astuce: "Você sabia?", etape: "Etapa {n} de {t}",
    toast: "Guia fechado. Você o encontra de novo no menu Iniciar.", menu: "Guia de primeiros passos", langue: "Idioma do guia",
    etapes: [
      { titre: "Bem-vindo a 2046", texte: "Este computador de antes da guerra sobreviveu. Ele guarda o museu das conquistas da humanidade, de 2006 a 2046.", astuce: "Mova uma janela arrastando a barra de título. A tecla Esc fecha a janela ativa." },
      { titre: "As salas do museu", texte: "Abra os ícones da área de trabalho: a sala do passado real, a sala do futuro imaginado, a linha do tempo e a visita guiada.", astuce: "Suas preferências ficam no seu dispositivo. Nenhum dado pessoal é enviado: só os textos a traduzir passam por um serviço de tradução." },
      { titre: "O mundo real, ao vivo", texte: "Estação espacial, população mundial, a faixa de notícias embaixo, a fototeca: estas janelas mostram dados reais ao vivo e citam suas fontes.", astuce: "Os dados já recebidos ficam no seu dispositivo: menos downloads, menos energia gasta." },
      { titre: "Do seu jeito", texte: "7 idiomas, tradução automática dos conteúdos e uma tela velha que chia de vez em quando.", astuce: "Se o seu sistema pedir menos movimento, as falhas visuais e a cintilação param sozinhas." },
    ],
    fin_titre: "Pronto para a visita", fin_texte: "O guia continua disponível no menu Iniciar.",
  },
};

(function () {
  const ICONES = [
    // pixel art 16×16 : écran CRT, dossiers, satellite, globe
    '<rect x="1" y="2" width="14" height="10" fill="#2b2d2e"/><rect x="2" y="3" width="12" height="8" fill="#0d140f"/><rect x="3" y="5" width="5" height="1" fill="#8fd694"/><rect x="3" y="7" width="8" height="1" fill="#8fd694"/><rect x="3" y="9" width="3" height="1" fill="#e0a040"/><rect x="6" y="12" width="4" height="2" fill="#4a4d4e"/><rect x="4" y="14" width="8" height="1" fill="#808080"/>',
    '<rect x="1" y="4" width="6" height="9" fill="#e0a040"/><rect x="1" y="3" width="3" height="1" fill="#e0a040"/><rect x="9" y="4" width="6" height="9" fill="#2f6b3d"/><rect x="9" y="3" width="3" height="1" fill="#2f6b3d"/><rect x="3" y="7" width="2" height="3" fill="#cfcbc0"/><rect x="11" y="7" width="2" height="3" fill="#cfcbc0"/>',
    '<rect x="6" y="6" width="4" height="4" fill="#cfcbc0"/><rect x="1" y="7" width="4" height="2" fill="#5fb3e8"/><rect x="11" y="7" width="4" height="2" fill="#5fb3e8"/><rect x="7" y="3" width="2" height="3" fill="#808080"/><rect x="7" y="1" width="2" height="1" fill="#d6336c"/><rect x="3" y="12" width="1" height="1" fill="#8fd694"/><rect x="12" y="13" width="1" height="1" fill="#8fd694"/>',
    '<rect x="3" y="2" width="10" height="12" fill="#2f6b3d"/><rect x="2" y="4" width="12" height="8" fill="#2f6b3d"/><rect x="5" y="4" width="3" height="3" fill="#8fd694"/><rect x="9" y="8" width="3" height="3" fill="#8fd694"/><rect x="4" y="10" width="2" height="2" fill="#8fd694"/><rect x="7" y="2" width="2" height="12" fill="rgba(0,0,0,.25)"/>',
  ];
  const CODES = { fr: "FR", en: "EN", ar: "AR", zh: "中文", es: "ES", it: "IT", pt: "PT" };
  const lire = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch { /* indisponible */ } };
  const tx = () => GUIDE_TRADUCTIONS[window.langueCourante?.()] || GUIDE_TRADUCTIONS.fr;

  let racine, etape = 0, focusAvant = null;
  const TOTAL = GUIDE_TRADUCTIONS.fr.etapes.length;

  function construire() {
    racine = document.createElement("div");
    racine.className = "guide-ecran";
    racine.setAttribute("role", "dialog");
    racine.setAttribute("aria-modal", "true");
    racine.setAttribute("aria-labelledby", "guide-titre-etape");
    racine.innerHTML = `
      <div class="guide-boite">
        <div class="guide-haut">
          <button type="button" class="btn guide-passer"></button>
          <div class="guide-langues" role="group"></div>
        </div>
        <div class="guide-progression" aria-hidden="true"><span></span></div>
        <div class="guide-scene" aria-live="polite">
          <svg class="guide-icone" viewBox="0 0 16 16" aria-hidden="true"></svg>
          <p class="guide-compteur"></p>
          <h2 id="guide-titre-etape"></h2>
          <p class="guide-texte"></p>
          <aside class="guide-astuce"><strong></strong> <span></span></aside>
        </div>
        <div class="guide-points" aria-hidden="true"></div>
        <div class="guide-bas">
          <label class="guide-case"><input type="checkbox"> <span></span></label>
          <div class="guide-nav">
            <button type="button" class="btn guide-prec"></button>
            <button type="button" class="btn btn-primary guide-suiv"></button>
          </div>
        </div>
      </div>`;
    const q = (s) => racine.querySelector(s);
    // langues
    const langues = q(".guide-langues");
    for (const l of Object.keys(GUIDE_TRADUCTIONS)) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "guide-langue"; b.dataset.langue = l; b.textContent = CODES[l] || l.toUpperCase(); b.lang = l;
      b.addEventListener("click", () => window.changerLangue(l));
      langues.append(b);
    }
    // points
    const points = q(".guide-points");
    for (let i = 0; i <= TOTAL; i++) {
      const p = document.createElement("button");
      p.type = "button"; p.tabIndex = -1;
      p.addEventListener("click", () => aller(i));
      points.append(p);
    }
    q(".guide-passer").addEventListener("click", () => fermer(true));
    q(".guide-prec").addEventListener("click", () => aller(etape - 1));
    q(".guide-suiv").addEventListener("click", () => { if (etape === TOTAL) fermer(false); else aller(etape + 1); });
    const caseNePlus = q(".guide-case input");
    caseNePlus.checked = lire("guide-masque") === "1";
    caseNePlus.addEventListener("change", () => ecrire("guide-masque", caseNePlus.checked ? "1" : "0"));
    racine.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.stopPropagation(); fermer(true); }
      if (e.key === "ArrowRight" && e.target.tagName !== "INPUT") aller(etape + 1);
      if (e.key === "ArrowLeft" && e.target.tagName !== "INPUT") aller(etape - 1);
      if (e.key === "Tab") { // garder le focus dans le guide
        const f = [...racine.querySelectorAll("button:not([tabindex='-1']), input")].filter((x) => !x.disabled && x.offsetParent);
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
        else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
      }
    });
    document.body.append(racine);
  }

  function rendre(animer = true) {
    const t = tx(), q = (s) => racine.querySelector(s);
    const fin = etape === TOTAL;
    const e = fin ? { titre: t.fin_titre, texte: t.fin_texte, astuce: t.etapes[0].astuce } : t.etapes[etape];
    racine.setAttribute("dir", document.documentElement.dir || "ltr");
    q(".guide-passer").textContent = t.passer;
    q(".guide-langues").setAttribute("aria-label", t.langue);
    racine.querySelectorAll(".guide-langue").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.langue === window.langueCourante())));
    q(".guide-progression span").style.width = `${(etape / TOTAL) * 100}%`;
    q(".guide-icone").innerHTML = ICONES[fin ? 0 : etape];
    q(".guide-compteur").textContent = fin ? "✓" : t.etape.replace("{n}", etape + 1).replace("{t}", TOTAL);
    q("#guide-titre-etape").textContent = e.titre;
    q(".guide-texte").textContent = e.texte;
    q(".guide-astuce").hidden = fin;
    q(".guide-astuce strong").textContent = "💡 " + t.astuce;
    q(".guide-astuce span").textContent = e.astuce;
    q(".guide-case span").textContent = t.ne_plus;
    q(".guide-prec").textContent = fin ? t.revoir : t.precedent;
    q(".guide-prec").disabled = etape === 0;
    q(".guide-suiv").textContent = fin ? t.commencer : t.suivant;
    racine.querySelectorAll(".guide-points button").forEach((p, i) => p.classList.toggle("actif", i === etape));
    if (animer) { const s = q(".guide-scene"); s.classList.remove("entre"); void s.offsetWidth; s.classList.add("entre"); }
  }

  function aller(i) {
    if (i < 0) return;
    if (etape === TOTAL && i === TOTAL - 1) i = 0; // « Revoir le guide » sur l'écran final
    etape = Math.min(TOTAL, i);
    rendre();
  }

  function toast(message) {
    const el = document.createElement("div");
    el.className = "toast"; el.setAttribute("role", "status"); el.textContent = message;
    document.body.append(el);
    setTimeout(() => el.classList.add("part"), 3200);
    setTimeout(() => el.remove(), 3800);
  }

  function ouvrir() {
    if (!racine) construire();
    focusAvant = document.activeElement;
    etape = 0; racine.hidden = false; rendre();
    racine.querySelector(".guide-suiv").focus();
  }
  function fermer(passe) {
    if (!racine || racine.hidden) return;
    racine.classList.add("sort");
    setTimeout(() => { racine.hidden = true; racine.classList.remove("sort"); }, 250);
    if (passe) toast(tx().toast);
    focusAvant?.focus?.();
  }
  window.ouvrirGuide = ouvrir;

  document.addEventListener("DOMContentLoaded", () => {
    // Entrée dans le menu Démarrer
    const menu = document.querySelector("#menu-demarrer ul");
    if (menu) {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button"; b.id = "ouvrir-guide";
      const lib = () => { b.textContent = "💡 " + tx().menu; };
      b.addEventListener("click", () => { document.getElementById("demarrer")?.click(); ouvrir(); });
      li.append(b); menu.prepend(li); lib();
      document.addEventListener("langue", lib);
    }
    document.addEventListener("langue", () => { if (racine && !racine.hidden) rendre(false); });
    if (lire("guide-masque") !== "1") setTimeout(ouvrir, 400);
  });
})();
