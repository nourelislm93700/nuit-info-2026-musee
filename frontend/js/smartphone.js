// Animation « 2007 : le smartphone » : la progression du défilement dans la fenêtre pilote le téléphone.
// Traductions propres à cette animation (fusionnées dans window.I18N, défini par i18n.js).
const TRADUCTIONS_SMARTPHONE = {
  "fr": {
    "os_smartphone": "Smartphone_2007",
    "tel_titre": "2007 : le smartphone tactile",
    "tel_e1": "Un écran. Plus de clavier.",
    "tel_e2": "Un seul bouton. Tout se fait du bout du doigt.",
    "tel_e3": "Internet, les cartes et le savoir du monde, dans une poche.",
    "tel_e4": "Dix-neuf ans plus tard, des milliards de personnes en ont un.",
    "tel_defiler": "▼ faire défiler ▼",
    "tel_voir": "▶ Voir l'animation"
  },
  "en": {
    "os_smartphone": "Smartphone_2007",
    "tel_titre": "2007: the touchscreen smartphone",
    "tel_e1": "One screen. No more keyboard.",
    "tel_e2": "A single button. Everything at your fingertip.",
    "tel_e3": "The internet, maps and the world's knowledge, in a pocket.",
    "tel_e4": "Nineteen years later, billions of people have one.",
    "tel_defiler": "▼ scroll ▼",
    "tel_voir": "▶ Watch the animation"
  },
  "ar": {
    "os_smartphone": "Smartphone_2007",
    "tel_titre": "2007: الهاتف الذكي باللمس",
    "tel_e1": "شاشة واحدة. لا لوحة مفاتيح بعد اليوم.",
    "tel_e2": "زر واحد. كل شيء بلمسة إصبع.",
    "tel_e3": "الإنترنت والخرائط ومعرفة العالم، في الجيب.",
    "tel_e4": "بعد تسعة عشر عامًا، يملك المليارات واحدًا.",
    "tel_defiler": "▼ مرّر للأسفل ▼",
    "tel_voir": "▶ شاهد الرسوم المتحركة"
  },
  "zh": {
    "os_smartphone": "Smartphone_2007",
    "tel_titre": "2007：触屏智能手机",
    "tel_e1": "一块屏幕。不再需要键盘。",
    "tel_e2": "只有一个按钮。一切尽在指尖。",
    "tel_e3": "互联网、地图和世界的知识，都装进口袋。",
    "tel_e4": "十九年后，数十亿人都拥有一部。",
    "tel_defiler": "▼ 向下滚动 ▼",
    "tel_voir": "▶ 观看动画"
  },
  "es": {
    "os_smartphone": "Smartphone_2007",
    "tel_titre": "2007: el smartphone táctil",
    "tel_e1": "Una pantalla. Adiós al teclado.",
    "tel_e2": "Un solo botón. Todo con la punta del dedo.",
    "tel_e3": "Internet, los mapas y el saber del mundo, en un bolsillo.",
    "tel_e4": "Diecinueve años después, miles de millones de personas tienen uno.",
    "tel_defiler": "▼ desplázate ▼",
    "tel_voir": "▶ Ver la animación"
  },
  "it": {
    "os_smartphone": "Smartphone_2007",
    "tel_titre": "2007: lo smartphone touch",
    "tel_e1": "Uno schermo. Addio tastiera.",
    "tel_e2": "Un solo tasto. Tutto a portata di dito.",
    "tel_e3": "Internet, le mappe e il sapere del mondo, in tasca.",
    "tel_e4": "Diciannove anni dopo, miliardi di persone ne hanno uno.",
    "tel_defiler": "▼ scorri ▼",
    "tel_voir": "▶ Guarda l'animazione"
  },
  "pt": {
    "os_smartphone": "Smartphone_2007",
    "tel_titre": "2007: o smartphone com tela sensível ao toque",
    "tel_e1": "Uma tela. Adeus, teclado.",
    "tel_e2": "Um único botão. Tudo na ponta do dedo.",
    "tel_e3": "A internet, os mapas e o saber do mundo, no bolso.",
    "tel_e4": "Dezenove anos depois, bilhões de pessoas têm um.",
    "tel_defiler": "▼ role a página ▼",
    "tel_voir": "▶ Ver a animação"
  }
};
for (const [langue, textes] of Object.entries(TRADUCTIONS_SMARTPHONE)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

(function () {
  const APPS = ["#5fb3e8", "#8fd694", "#e0a040", "#d6336c", "#f1f1f1", "#7a6cf0", "#e8d25f", "#4fc1b0", "#e87d5f", "#9aa5ab", "#6fae7c", "#c97fe0"];
  const DOCK = ["#8fd694", "#5fb3e8", "#e0a040", "#f1f1f1"];

  function construire(ecran) {
    const apps = ecran.querySelector(".tel-apps");
    const dock = ecran.querySelector(".tel-dock");
    APPS.forEach((c, i) => {
      const a = document.createElement("span");
      a.className = "tel-app";
      a.style.setProperty("--c", c);
      a.style.setProperty("--i", i);
      apps.append(a);
    });
    DOCK.forEach((c) => {
      const a = document.createElement("span");
      a.className = "tel-app";
      a.style.setProperty("--c", c);
      dock.append(a);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const scrolly = document.getElementById("scrolly");
    if (!scrolly) return;
    const tel = scrolly.querySelector(".telephone");
    const indice = scrolly.querySelector(".indice-defiler");
    construire(scrolly.querySelector(".tel-ecran"));

    let enAttente = false;
    const maj = () => {
      enAttente = false;
      const max = scrolly.scrollHeight - scrolly.clientHeight;
      const p = max > 0 ? Math.min(1, scrolly.scrollTop / (max * 0.75)) : 1;
      tel.style.setProperty("--p", p.toFixed(3));
      if (indice) indice.hidden = scrolly.scrollTop > 40;
    };
    scrolly.addEventListener("scroll", () => {
      if (!enAttente) { enAttente = true; requestAnimationFrame(maj); }
    }, { passive: true });

    // Les textes apparaissent quand ils entrent dans la fenêtre
    const obs = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => e.target.classList.toggle("visible", e.isIntersecting));
    }, { root: scrolly, threshold: 0.55 });
    scrolly.querySelectorAll(".etape").forEach((el) => obs.observe(el));

    // À l'ouverture de la fenêtre, on repart du début
    document.addEventListener("click", (e) => {
      if (e.target.closest('[data-ouvrir="smartphone"]')) { scrolly.scrollTop = 0; maj(); }
    });
    maj();
  });
})();
