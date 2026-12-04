// Compléments de traduction : libellés de l'OS (titres de fenêtres, noms de fichiers, aria-label)
// et descriptions des œuvres dans les 7 langues. Chargé juste après i18n.js.
//  - data-i18n-titre="cle"  → traduit le titre de fenêtre utilisé par la barre des tâches (data-titre)
//  - data-i18n-aria="cle"   → déjà géré par i18n.js
//  - tTexte(oeuvre)         → description de l'œuvre dans la langue choisie (repli : français)

const TRADUCTIONS_OS = {
  fr: {
    aria_bureau: "Bureau", aria_taches: "Fenêtres ouvertes", aria_filtres: "Filtrer la frise",
    f_journal: "Journal_2046.txt", f_journal_long: "Journal_2046.txt — Bloc-notes", f_frise: "Frise.exe",
    f_passe: "C:\\Salle_passe", f_futur: "C:\\Salle_futur", f_passe_long: "C:\\Musee\\Salle_passe", f_futur_long: "C:\\Musee\\Salle_futur",
    f_visite: "Visite_guidee.exe", f_smartphone: "Smartphone_2007.exe", f_corbeille: "Corbeille", f_population: "Population_mondiale.exe",
    img_legende: "IMG_2046.JPG — 37 % récupéré", utilisateur: "SURVIVANT_01",
  },
  en: {
    aria_bureau: "Desktop", aria_taches: "Open windows", aria_filtres: "Filter the timeline",
    f_journal: "Logbook_2046.txt", f_journal_long: "Logbook_2046.txt — Notepad", f_frise: "Timeline.exe",
    f_passe: "C:\\Past_room", f_futur: "C:\\Future_room", f_passe_long: "C:\\Museum\\Past_room", f_futur_long: "C:\\Museum\\Future_room",
    f_visite: "Guided_tour.exe", f_smartphone: "Smartphone_2007.exe", f_corbeille: "Recycle Bin", f_population: "World_population.exe",
    img_legende: "IMG_2046.JPG — 37% recovered", utilisateur: "SURVIVOR_01",
  },
  ar: {
    aria_bureau: "سطح المكتب", aria_taches: "النوافذ المفتوحة", aria_filtres: "تصفية الخط الزمني",
    f_journal: "سجل_2046.txt", f_journal_long: "سجل_2046.txt — المفكرة", f_frise: "الخط_الزمني.exe",
    f_passe: "C:\\قاعة_الماضي", f_futur: "C:\\قاعة_المستقبل", f_passe_long: "C:\\المتحف\\قاعة_الماضي", f_futur_long: "C:\\المتحف\\قاعة_المستقبل",
    f_visite: "جولة_مرشدة.exe", f_smartphone: "الهاتف_الذكي_2007.exe", f_corbeille: "سلة المحذوفات", f_population: "سكان_العالم.exe",
    img_legende: "IMG_2046.JPG — تم استرداد 37٪", utilisateur: "ناجٍ_01",
  },
  zh: {
    aria_bureau: "桌面", aria_taches: "已打开的窗口", aria_filtres: "筛选时间线",
    f_journal: "日志_2046.txt", f_journal_long: "日志_2046.txt — 记事本", f_frise: "时间线.exe",
    f_passe: "C:\\过去展厅", f_futur: "C:\\未来展厅", f_passe_long: "C:\\博物馆\\过去展厅", f_futur_long: "C:\\博物馆\\未来展厅",
    f_visite: "导览.exe", f_smartphone: "智能手机_2007.exe", f_corbeille: "回收站", f_population: "世界人口.exe",
    img_legende: "IMG_2046.JPG — 已恢复 37%", utilisateur: "幸存者_01",
  },
  es: {
    aria_bureau: "Escritorio", aria_taches: "Ventanas abiertas", aria_filtres: "Filtrar la cronología",
    f_journal: "Diario_2046.txt", f_journal_long: "Diario_2046.txt — Bloc de notas", f_frise: "Cronologia.exe",
    f_passe: "C:\\Sala_pasado", f_futur: "C:\\Sala_futuro", f_passe_long: "C:\\Museo\\Sala_pasado", f_futur_long: "C:\\Museo\\Sala_futuro",
    f_visite: "Visita_guiada.exe", f_smartphone: "Smartphone_2007.exe", f_corbeille: "Papelera", f_population: "Poblacion_mundial.exe",
    img_legende: "IMG_2046.JPG — 37 % recuperado", utilisateur: "SUPERVIVIENTE_01",
  },
  it: {
    aria_bureau: "Desktop", aria_taches: "Finestre aperte", aria_filtres: "Filtra la cronologia",
    f_journal: "Diario_2046.txt", f_journal_long: "Diario_2046.txt — Blocco note", f_frise: "Cronologia.exe",
    f_passe: "C:\\Sala_passato", f_futur: "C:\\Sala_futuro", f_passe_long: "C:\\Museo\\Sala_passato", f_futur_long: "C:\\Museo\\Sala_futuro",
    f_visite: "Visita_guidata.exe", f_smartphone: "Smartphone_2007.exe", f_corbeille: "Cestino", f_population: "Popolazione_mondiale.exe",
    img_legende: "IMG_2046.JPG — 37% recuperato", utilisateur: "SOPRAVVISSUTO_01",
  },
  pt: {
    aria_bureau: "Área de trabalho", aria_taches: "Janelas abertas", aria_filtres: "Filtrar a linha do tempo",
    f_journal: "Diario_2046.txt", f_journal_long: "Diario_2046.txt — Bloco de notas", f_frise: "Linha_do_tempo.exe",
    f_passe: "C:\\Sala_passado", f_futur: "C:\\Sala_futuro", f_passe_long: "C:\\Museu\\Sala_passado", f_futur_long: "C:\\Museu\\Sala_futuro",
    f_visite: "Visita_guiada.exe", f_smartphone: "Smartphone_2007.exe", f_corbeille: "Lixeira", f_population: "Populacao_mundial.exe",
    img_legende: "IMG_2046.JPG — 37% recuperado", utilisateur: "SOBREVIVENTE_01",
  },
};

// Descriptions des œuvres (le français reste dans data.js / oeuvres.json)
const TEXTES_OEUVRES = {
  en: {
    smartphone: "One screen, no more keyboard: the phone becomes a pocket computer. Within a few years, billions of people gain access to the internet, maps and the knowledge of the whole world.",
    higgs: "At CERN, thousands of researchers confirm the existence of a particle predicted almost fifty years earlier. It explains why matter has mass.",
    crispr: "Emmanuelle Charpentier and Jennifer Doudna describe a tool that can edit DNA with precision. It opens the way to new treatments and earns them the 2020 Nobel Prize in Chemistry.",
    fusee: "For the first time, the first stage of an orbital rocket lands upright after a launch. Reusing rockets brings down the cost of reaching space.",
    "accord-paris": "At COP21, almost every country in the world commits together to limiting global warming. A first in the history of diplomacy.",
    "trou-noir": "By linking telescopes across the planet, an international collaboration photographs the shadow of a giant black hole at the heart of the galaxy M87.",
    arnm: "The fruit of decades of research, a new technology makes it possible to design vaccines in record time during the Covid-19 pandemic.",
    alphafold: "An artificial intelligence predicts the 3D shape of proteins, a problem that had stayed open for fifty years. Its creators receive the 2024 Nobel Prize in Chemistry.",
    webb: "Launched on Christmas Day, it observes the Universe in infrared and looks back to the very first galaxies.",
    "fusion-nif": "In the United States, a nuclear fusion experiment releases, for the first time, more energy than the lasers delivered to the target. A step towards clean, abundant energy.",
    traducteur: "A small, frugal AI translates every language in the world offline. No one is shut out of a conversation, medical care or a class because of their language anymore.",
    reparation: "Every object is sold with its plans and spare parts. Neighbourhood workshops replace landfills, and a phone lasts twenty years.",
    "fusion-reseau": "A fusion power plant supplies an entire city, with no long-lived waste and no CO₂ emissions. Coal plants close one after another.",
    "vaccin-grippe": "A single injection protects against every flu, present and future. Seasonal epidemics become a memory.",
    "villes-forets": "Streets freed from private cars turn into forests. Cities stay cool in summer, shelter biodiversity and can be crossed on foot.",
    ocean: "Thanks to protected areas and the end of single-use plastic, the great reefs recover. Whales return in large numbers to waters they had abandoned.",
  },
  ar: {
    smartphone: "شاشة واحدة بلا لوحة مفاتيح: يصبح الهاتف حاسوبًا في الجيب. وفي سنوات قليلة يصل مليارات الناس إلى الإنترنت والخرائط ومعرفة العالم كله.",
    higgs: "في مختبر سيرن، يؤكد آلاف الباحثين وجود جسيم تنبأ به العلماء قبل نحو خمسين عامًا. وهو يفسر لماذا تمتلك المادة كتلة.",
    crispr: "تصف إيمانويل شاربنتييه وجنيفر دودنا أداة قادرة على تعديل الحمض النووي بدقة. تفتح الطريق أمام علاجات جديدة وتمنحهما جائزة نوبل في الكيمياء لعام 2020.",
    fusee: "لأول مرة، تعود المرحلة الأولى من صاروخ مداري لتهبط واقفة بعد الإطلاق. إعادة استخدام الصواريخ تخفض كلفة الوصول إلى الفضاء.",
    "accord-paris": "في مؤتمر COP21، تلتزم جميع دول العالم تقريبًا معًا بالحد من الاحترار المناخي. سابقة في تاريخ الدبلوماسية.",
    "trou-noir": "بربط تلسكوبات في أنحاء الكوكب، يلتقط تعاون دولي صورة ظل ثقب أسود عملاق في قلب المجرة M87.",
    arnm: "ثمرة عقود من البحث، تتيح تقنية جديدة تصميم اللقاحات في وقت قياسي خلال جائحة كوفيد-19.",
    alphafold: "ذكاء اصطناعي يتنبأ بالشكل الثلاثي الأبعاد للبروتينات، وهي مسألة ظلت مفتوحة خمسين عامًا. ينال مبتكروه جائزة نوبل في الكيمياء لعام 2024.",
    webb: "أُطلق يوم عيد الميلاد، ويرصد الكون بالأشعة تحت الحمراء ليعود بالزمن حتى أولى المجرات.",
    "fusion-nif": "في الولايات المتحدة، تطلق تجربة اندماج نووي لأول مرة طاقة تفوق ما قدمته أشعة الليزر للهدف. خطوة نحو طاقة نظيفة ووفيرة.",
    traducteur: "ذكاء اصطناعي صغير وموفر يترجم كل لغات العالم دون اتصال. لم يعد أحد يُقصى من حديث أو علاج أو درس بسبب لغته.",
    reparation: "تُباع كل الأشياء مع مخططاتها وقطعها. تحل ورش الأحياء محل المكبات، ويدوم الهاتف عشرين عامًا.",
    "fusion-reseau": "محطة اندماج تزوّد مدينة كاملة بالطاقة، بلا نفايات طويلة العمر ولا انبعاثات ثاني أكسيد الكربون. تُغلق محطات الفحم واحدة تلو الأخرى.",
    "vaccin-grippe": "حقنة واحدة تحمي من كل أنواع الإنفلونزا، الحالية والمستقبلية. تصبح الأوبئة الموسمية مجرد ذكرى.",
    "villes-forets": "تتحول الشوارع المحررة من السيارات الخاصة إلى غابات. تصبح المدن أبرد صيفًا، وتحتضن التنوع الحيوي، ويُتجول فيها سيرًا على الأقدام.",
    ocean: "بفضل المحميات ونهاية البلاستيك ذي الاستخدام الواحد، تتعافى الشعاب الكبرى. وتعود الحيتان بأعداد كبيرة إلى مياه كانت قد هجرتها.",
  },
  zh: {
    smartphone: "一块屏幕，告别键盘：手机变成了口袋里的电脑。短短几年间，数十亿人得以使用互联网、地图和全世界的知识。",
    higgs: "在欧洲核子研究中心，数千名研究人员证实了一种近五十年前就被预言的粒子的存在。它解释了物质为何具有质量。",
    crispr: "埃马纽埃尔·卡彭蒂耶和珍妮弗·杜德纳描述了一种能够精确编辑 DNA 的工具。它为新疗法开辟了道路，并使她们获得 2020 年诺贝尔化学奖。",
    fusee: "轨道火箭的第一级首次在发射后垂直降落回地面。火箭的重复使用大幅降低了进入太空的成本。",
    "accord-paris": "在 COP21 大会上，几乎所有国家共同承诺限制全球变暖。这是外交史上的第一次。",
    "trou-noir": "通过连接遍布全球的望远镜，一个国际合作团队拍下了 M87 星系中心一个巨型黑洞的阴影。",
    arnm: "经过数十年的研究，一项新技术让人们在新冠疫情期间以创纪录的速度设计出疫苗。",
    alphafold: "一种人工智能能够预测蛋白质的三维结构，这个难题已困扰科学界五十年。它的创造者获得了 2024 年诺贝尔化学奖。",
    webb: "它于圣诞节发射升空，以红外线观测宇宙，一直回溯到最早的星系。",
    "fusion-nif": "在美国，一项核聚变实验首次释放出比激光输入靶材更多的能量。这是迈向清洁、充裕能源的一步。",
    traducteur: "一个小巧节能的人工智能无需联网即可翻译世界上所有语言。再也没有人因为语言而被排除在对话、医疗或课堂之外。",
    reparation: "所有物品出售时都附带图纸和零件。社区维修坊取代了垃圾填埋场，一部手机能用二十年。",
    "fusion-reseau": "一座聚变电站为整座城市供电，不产生长寿命废料，也没有二氧化碳排放。燃煤电厂一座接一座关闭。",
    "vaccin-grippe": "一针即可预防所有流感，无论现在还是未来。季节性流行病成为往事。",
    "villes-forets": "摆脱了私家车的街道变成了森林。城市在夏天更凉爽，庇护着生物多样性，步行即可穿行。",
    ocean: "得益于保护区和一次性塑料的终结，大型珊瑚礁重获新生。鲸鱼成群回到它们曾经离开的海域。",
  },
  es: {
    smartphone: "Una pantalla, adiós al teclado: el teléfono se convierte en un ordenador de bolsillo. En pocos años, miles de millones de personas acceden a internet, a los mapas y al saber del mundo entero.",
    higgs: "En el CERN, miles de investigadores confirman la existencia de una partícula predicha casi cincuenta años antes. Explica por qué la materia tiene masa.",
    crispr: "Emmanuelle Charpentier y Jennifer Doudna describen una herramienta capaz de modificar el ADN con precisión. Abre el camino a nuevos tratamientos y les vale el Premio Nobel de Química 2020.",
    fusee: "Por primera vez, la primera etapa de un cohete orbital vuelve a aterrizar en vertical tras un lanzamiento. Reutilizar los cohetes abarata el acceso al espacio.",
    "accord-paris": "En la COP21, casi todos los países del mundo se comprometen juntos a limitar el calentamiento global. Algo inédito en la historia de la diplomacia.",
    "trou-noir": "Uniendo telescopios de todo el planeta, una colaboración internacional fotografía la sombra de un agujero negro gigante en el corazón de la galaxia M87.",
    arnm: "Fruto de décadas de investigación, una nueva tecnología permite diseñar vacunas en un tiempo récord durante la pandemia de Covid-19.",
    alphafold: "Una inteligencia artificial predice la forma 3D de las proteínas, un problema abierto durante cincuenta años. Sus creadores reciben el Premio Nobel de Química 2024.",
    webb: "Lanzado el día de Navidad, observa el Universo en el infrarrojo y se remonta hasta las primeras galaxias.",
    "fusion-nif": "En Estados Unidos, un experimento de fusión nuclear libera por primera vez más energía que la aportada por los láseres al blanco. Un paso hacia una energía limpia y abundante.",
    traducteur: "Una pequeña IA frugal traduce todos los idiomas del mundo sin conexión. Nadie queda ya excluido de una conversación, una consulta médica o una clase por su idioma.",
    reparation: "Todos los objetos se venden con sus planos y sus piezas. Los talleres de barrio sustituyen a los vertederos y un teléfono dura veinte años.",
    "fusion-reseau": "Una central de fusión abastece a una ciudad entera, sin residuos de larga vida ni emisiones de CO₂. Las centrales de carbón cierran una tras otra.",
    "vaccin-grippe": "Una sola inyección protege contra todas las gripes, presentes y futuras. Las epidemias estacionales pasan a ser un recuerdo.",
    "villes-forets": "Las calles liberadas de los coches particulares se convierten en bosques. Las ciudades se refrescan en verano, acogen la biodiversidad y se recorren a pie.",
    ocean: "Gracias a las áreas protegidas y al fin del plástico de un solo uso, los grandes arrecifes se recuperan. Las ballenas vuelven en gran número a aguas que habían abandonado.",
  },
  it: {
    smartphone: "Uno schermo, niente più tastiera: il telefono diventa un computer tascabile. In pochi anni miliardi di persone accedono a Internet, alle mappe e al sapere del mondo intero.",
    higgs: "Al CERN, migliaia di ricercatori confermano l'esistenza di una particella prevista quasi cinquant'anni prima. Spiega perché la materia ha una massa.",
    crispr: "Emmanuelle Charpentier e Jennifer Doudna descrivono uno strumento capace di modificare il DNA con precisione. Apre la strada a nuove terapie e vale loro il Premio Nobel per la chimica 2020.",
    fusee: "Per la prima volta, il primo stadio di un razzo orbitale torna ad atterrare in verticale dopo un lancio. Riutilizzare i razzi abbassa il costo di accesso allo spazio.",
    "accord-paris": "Alla COP21, quasi tutti i paesi del mondo si impegnano insieme a limitare il riscaldamento globale. Una prima volta nella storia della diplomazia.",
    "trou-noir": "Collegando telescopi in tutto il pianeta, una collaborazione internazionale fotografa l'ombra di un buco nero gigante nel cuore della galassia M87.",
    arnm: "Frutto di decenni di ricerca, una nuova tecnologia permette di progettare vaccini in tempi record durante la pandemia di Covid-19.",
    alphafold: "Un'intelligenza artificiale prevede la forma 3D delle proteine, un problema rimasto aperto per cinquant'anni. I suoi creatori ricevono il Premio Nobel per la chimica 2024.",
    webb: "Lanciato il giorno di Natale, osserva l'Universo nell'infrarosso e risale fino alle primissime galassie.",
    "fusion-nif": "Negli Stati Uniti, un esperimento di fusione nucleare libera per la prima volta più energia di quella fornita dai laser al bersaglio. Un passo verso un'energia pulita e abbondante.",
    traducteur: "Una piccola IA frugale traduce tutte le lingue del mondo senza connessione. Nessuno è più escluso da una conversazione, da una cura o da una lezione a causa della sua lingua.",
    reparation: "Tutti gli oggetti sono venduti con i loro schemi e i loro pezzi. Le officine di quartiere sostituiscono le discariche e un telefono dura vent'anni.",
    "fusion-reseau": "Una centrale a fusione alimenta un'intera città, senza scorie a lunga vita né emissioni di CO₂. Le centrali a carbone chiudono una dopo l'altra.",
    "vaccin-grippe": "Una sola iniezione protegge da tutte le influenze, presenti e future. Le epidemie stagionali diventano un ricordo.",
    "villes-forets": "Le strade liberate dalle auto private diventano foreste. Le città restano fresche d'estate, ospitano la biodiversità e si attraversano a piedi.",
    ocean: "Grazie alle aree protette e alla fine della plastica monouso, le grandi barriere coralline rinascono. Le balene tornano numerose in acque che avevano abbandonato.",
  },
  pt: {
    smartphone: "Uma tela, adeus teclado: o telefone vira um computador de bolso. Em poucos anos, bilhões de pessoas passam a ter acesso à internet, aos mapas e ao conhecimento do mundo inteiro.",
    higgs: "No CERN, milhares de pesquisadores confirmam a existência de uma partícula prevista quase cinquenta anos antes. Ela explica por que a matéria tem massa.",
    crispr: "Emmanuelle Charpentier e Jennifer Doudna descrevem uma ferramenta capaz de modificar o DNA com precisão. Ela abre caminho para novos tratamentos e lhes rende o Prêmio Nobel de Química de 2020.",
    fusee: "Pela primeira vez, o primeiro estágio de um foguete orbital volta a pousar em pé depois de um lançamento. Reutilizar foguetes derruba o custo de acesso ao espaço.",
    "accord-paris": "Na COP21, quase todos os países do mundo se comprometem juntos a limitar o aquecimento global. Algo inédito na história da diplomacia.",
    "trou-noir": "Ligando telescópios por todo o planeta, uma colaboração internacional fotografa a sombra de um buraco negro gigante no coração da galáxia M87.",
    arnm: "Fruto de décadas de pesquisa, uma nova tecnologia permite criar vacinas em tempo recorde durante a pandemia de Covid-19.",
    alphafold: "Uma inteligência artificial prevê a forma 3D das proteínas, um problema que ficou em aberto por cinquenta anos. Seus criadores recebem o Prêmio Nobel de Química de 2024.",
    webb: "Lançado no dia de Natal, ele observa o Universo no infravermelho e volta no tempo até as primeiríssimas galáxias.",
    "fusion-nif": "Nos Estados Unidos, um experimento de fusão nuclear libera pela primeira vez mais energia do que a fornecida pelos lasers ao alvo. Um passo rumo a uma energia limpa e abundante.",
    traducteur: "Uma pequena IA econômica traduz todas as línguas do mundo sem conexão. Ninguém mais fica de fora de uma conversa, de um atendimento médico ou de uma aula por causa da língua.",
    reparation: "Todos os objetos são vendidos com suas plantas e peças. As oficinas de bairro substituem os lixões, e um telefone dura vinte anos.",
    "fusion-reseau": "Uma usina de fusão abastece uma cidade inteira, sem resíduos de longa duração nem emissões de CO₂. As usinas a carvão fecham uma após a outra.",
    "vaccin-grippe": "Uma única injeção protege contra todas as gripes, presentes e futuras. As epidemias sazonais viram lembrança.",
    "villes-forets": "As ruas livres dos carros particulares viram florestas. As cidades ficam mais frescas no verão, abrigam a biodiversidade e são percorridas a pé.",
    ocean: "Graças às áreas protegidas e ao fim do plástico descartável, os grandes recifes se recuperam. As baleias voltam em grande número a águas que tinham abandonado.",
  },
};

for (const [langue, textes] of Object.entries(TRADUCTIONS_OS)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

window.tTexte = (o) => TEXTES_OEUVRES[window.langueCourante?.()]?.[o.id] || o.texte;

(function () {
  // Titres de fenêtres (data-titre) + boutons de la barre des tâches déjà ouverts
  function titres() {
    document.querySelectorAll("[data-i18n-titre]").forEach((f) => {
      f.dataset.titre = window.t(f.dataset.i18nTitre);
      const b = document.querySelector(`.tache[data-app="${f.dataset.app}"]`);
      if (b) b.textContent = f.dataset.titre;
    });
  }
  document.addEventListener("DOMContentLoaded", titres);
  document.addEventListener("langue", titres);
})();
