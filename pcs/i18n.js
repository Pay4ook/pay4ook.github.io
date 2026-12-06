(() => {
  'use strict';

  const LANG_KEY = 'pcmaster-lang';

  // Text nodes: Russian (as written in the markup) -> English.
  const EN_TEXT = {
    // Header
    'Сборки': 'Builds',
    'Процесс': 'Process',
    'Конфигуратор': 'Configurator',
    'Комплектующие': 'Parts',
    'Контакты': 'Contacts',
    'Написать': 'Message',
    'Написать в Telegram': 'Message on Telegram',

    // Hero
    'Сборка ПК под задачу · Россия': 'Custom PC builds · Russia',
    'ПК, который': 'A PC built',
    'собирают': 'around',
    'под вас.': 'you.',
    'Не шаблон с витрины. Подбираем комплектующие под игры, работу или рендер, собираем вручную и тестируем 48 часов перед отправкой.': 'Not an off-the-shelf template. We pick parts for gaming, work or rendering, assemble everything by hand and stress-test it for 48 hours before shipping.',
    'Выбрать сборку': 'Choose a build',
    'Собрать свой ПК': 'Build your own PC',
    '48 часов': '48 hours',
    'стресс-тест перед отправкой': 'stress test before shipping',
    '3 года': '3 years',
    'гарантия на сборку': 'build warranty',
    'сборка с мастером': 'one-on-one with the builder',
    'Крутите детали по отдельности': 'Drag the parts individually',
    'Комплект под вашу задачу.': 'Parts matched to your task.',
    'Без переплаты за «игровой» пластик.': 'No paying extra for “gaming” plastic.',

    // Builds
    '01 / Готовые решения': '01 / Ready builds',
    'Соберите свой': 'Choose your',
    'стартовый ПК': 'starter PC',
    'Три проверенные конфигурации для FHD, 2K и 4K. Любую можно изменить под ваш бюджет — состав и цену фиксируем до начала сборки.': 'Three proven configurations for FHD, 2K and 4K. Any of them can be adjusted to your budget — the specs and price are locked before we start.',
    'Бюджетный · FHD': 'Budget · FHD',
    'Для FHD-гейминга на высоких настройках и повседневной работы.': 'For FHD gaming on high settings and everyday work.',
    'под ключ': 'turnkey',
    'Заказать': 'Order',
    'Популярный · 2K': 'Popular · 2K',
    'Золотая середина: 2K на ультра, DLSS и запас под стримы.': 'The sweet spot: 2K on ultra, DLSS and headroom for streaming.',
    'Премиум · 4K': 'Premium · 4K',
    'Для 4K, тяжёлого рендера и 3D. Без компромиссов по запасу мощности.': 'For 4K, heavy rendering and 3D. No compromises on power headroom.',
    'В цену уже входит корпус, материнская плата, блок питания, ручная сборка, укладка кабелей и 48-часовой тест. Окончательная смета зависит от наличия комплектующих.': 'The price already includes the case, motherboard, power supply, hand assembly, cable management and a 48-hour test. The final quote depends on part availability.',

    // Process
    '02 / Процесс': '02 / Process',
    'От идеи до первого': 'From idea to',
    'запуска': 'first boot',
    'Показываем каждый этап: от подбора комплектующих до финального стресс-теста. Вы видите, за что платите.': 'We show every stage: from choosing parts to the final stress test. You see what you pay for.',
    'Потяните, чтобы повернуть': 'Drag to rotate',
    'Сатурн — метафора сборки: много деталей, один центр тяжести. Каждый компонент на своём месте.': 'Saturn is a metaphor for a build: many parts, one centre of gravity. Every component in its place.',
    'WebGL / интерактив': 'WebGL / interactive',
    'Руководство по сборке': 'Build guide',
    'Как мы собираем ваш ПК': 'How we build your PC',
    'Не «собрали и отправили», а последовательный процесс с проверкой на каждом шаге. Ниже — коротко о главном.': 'Not just “assembled and shipped”, but a step-by-step process with a check at every stage. Here is the short version.',
    'Материнская плата': 'Motherboard',
    'Собираем основу вне корпуса: ставим процессор в сокет, фиксируем память и M.2. Так проще проверить посадку и не тревожить плату лишний раз.': 'We build the base outside the case: install the CPU in the socket, seat the memory and M.2 drive. It is easier to check fitment and avoids stressing the board.',
    'Процессор и охлаждение': 'CPU and cooling',
    'Наносим термопасту, ставим кулер или СЖО. Проверяем прижим, подключаем вентиляторы к CPU_FAN и контролируем стартовые температуры.': 'We apply thermal paste and mount the air cooler or AIO. We check mounting pressure, connect fans to CPU_FAN and monitor starting temperatures.',
    'Корпус и питание': 'Case and power',
    'Переносим плату в корпус, ставим блок питания, прокладываем кабели за лотком. Никаких стяжек и соплей на виду.': 'We move the board into the case, install the power supply and route cables behind the tray. No zip-tied mess in sight.',
    'Видеокарта': 'Graphics card',
    'Ставим GPU в верхний PCIe x16 до щелчка, фиксируем винтом и подключаем питание. Проверяем, что карта не перекрывает доступ к памяти и разъёмам.': 'We seat the GPU in the top PCIe x16 slot until it clicks, secure it with a screw and connect power. We check that the card does not block access to memory or connectors.',
    'Накопители и периферия': 'Storage and peripherals',
    'Подключаем SSD и HDD, фронт-панель, USB и аудио. Укладываем оставшиеся кабели и закрываем боковину без усилия.': 'We connect SSDs and HDDs, the front panel, USB and audio. We route the remaining cables and close the side panel without force.',
    'Тесты и передача': 'Testing and handover',
    'Запускаем BIOS, обновляем прошивки, гоняем 48-часовой стресс-тест. Перед отправкой присылаем фотоотчёт и температуры под нагрузкой.': 'We boot the BIOS, update firmware and run a 48-hour stress test. Before shipping we send a photo report and temperatures under load.',
    'Обсудить свою сборку': 'Discuss your build',

    // Configurator
    '03 / Конфигуратор': '03 / Configurator',
    'Соберите ПК': 'Build a PC',
    'под свой бюджет': 'to fit your budget',
    'Выберите комплектующие — цена пересчитается сразу. Если сомневаетесь в совместимости, напишите: поможем и предложим альтернативу.': 'Pick your parts — the price updates instantly. Not sure about compatibility? Message us and we will help with an alternative.',
    'Ваша сборка': 'Your build',
    'База: корпус, плата, БП, сборка': 'Base: case, motherboard, PSU, assembly',
    'Итого': 'Total',
    'Цена ориентировочная. Финальную смету фиксируем после проверки наличия комплектующих. Фотографии комплектующих иллюстративные — конкретную модель и ревизию подтверждаем в смете.': 'The price is approximate. We lock the final quote after checking part availability. Component photos are illustrative — we confirm the exact model and revision in the quote.',
    'Скопировать конфигурацию': 'Copy configuration',
    'Обсудить в Telegram': 'Discuss on Telegram',
    'Скопируйте текст вручную': 'Copy the text manually',
    'Видеокарта': 'Graphics card',
    'Обязательно': 'Required',
    'Процессор': 'CPU',
    '2K · DLSS 3.5': '2K · DLSS 3.5',
    '2K/4K · запас': '2K/4K · headroom',
    '4K · рендер': '4K · rendering',
    '6 ядер · 12 потоков': '6 cores · 12 threads',
    '8 ядер · AM5': '8 cores · AM5',
    'игровой 3D V-Cache': 'gaming 3D V-Cache',
    '16 ядер · топ': '16 cores · flagship',
    'Память': 'Memory',
    '16–64 GB': '16–64 GB',
    'базовый комплект': 'base kit',
    'игры + работа': 'gaming + work',
    'рендер · виртуалки': 'rendering · VMs',
    'Накопитель': 'Storage',
    'система + игры': 'system + games',
    'библиотека игр': 'game library',
    'рабочая станция': 'workstation',
    'Охлаждение': 'Cooling',
    'Тишина': 'Silence',
    'Башенный кулер': 'Tower air cooler',
    'для 65–105 Вт': 'for 65–105 W',
    'СЖО 240 мм': '240 mm AIO',
    'тише под нагрузкой': 'quieter under load',
    'СЖО 360 мм': '360 mm AIO',
    'для горячих CPU': 'for hot CPUs',

    // Parts
    '04 / Комплектующие': '04 / Parts',
    'Ставим то, что': 'We use parts',
    'не подведёт': 'that last',
    'Работаем с проверенными брендами и не прячем модели за словом «игровой». В смете всегда указаны конкретные комплектующие.': 'We work with proven brands and do not hide models behind the word “gaming”. Every quote lists the exact parts.',
    '01 / Основа': '01 / Foundation',
    'Материнские платы': 'Motherboards',
    'Подбираем чипсет и форм-фактор под процессор, количество накопителей и запас на апгрейд. Без переплаты за неиспользуемые разъёмы.': 'We match the chipset and form factor to your CPU, storage count and upgrade headroom. No paying for connectors you will never use.',
    '02 / Графика': '02 / Graphics',
    'Видеокарты': 'Graphics cards',
    'От RTX 4060 для FHD до RTX 4090 для 4K и рендера. Смотрим не только на чип, но и на охлаждение, шум и длину карты.': 'From the RTX 4060 for FHD to the RTX 4090 for 4K and rendering. We look beyond the chip at cooling, noise and card length.',
    '03 / Температура': '03 / Thermals',
    'Подбираем кулер или СЖО под теплопакет и корпус. Настраиваем кривые вентиляторов, чтобы было тихо в простое и прохладно под нагрузкой.': 'We match the air cooler or AIO to the heat output and case. We tune fan curves for quiet idle and cool load.',
    'Накопители': 'Storage',
    'Питание': 'Power',
    '600–1200 Вт, 80+ Bronze–Platinum': '600–1200 W, 80+ Bronze–Platinum',

    // Principles
    '05 / Подход': '05 / Approach',
    'Почему с нами': 'Why clients',
    'спокойно': 'trust us',
    'Мы не продаём «самый мощный ПК на рынке». Мы собираем рабочий инструмент под вашу задачу и объясняем каждое решение.': 'We do not sell “the most powerful PC on the market”. We build a working tool for your task and explain every choice.',
    'Смета до сборки': 'Quote before the build',
    'Согласовываем конфигурацию и цену заранее. Если комплектующая подорожала или закончилась, предлагаем замену до начала работ.': 'We agree the configuration and price in advance. If a part goes up in price or runs out, we offer a replacement before work starts.',
    'Фото каждого этапа': 'Photos at every stage',
    'Присылаем фото и видео распаковки, сборки и тестов. Вы видите реальный ПК, а не картинку из каталога.': 'We send photos and videos of unboxing, assembly and testing. You see the real PC, not a catalogue render.',
    '48 часов тестов': '48 hours of testing',
    'Проверяем стабильность CPU и GPU, температуры, шум и работу накопителей. Отправляем только после успешного прогона.': 'We check CPU and GPU stability, temperatures, noise and drive performance. We ship only after a successful run.',
    'Поддержка после покупки': 'After-sales support',
    'Помогаем с драйверами, BIOS и первым апгрейдом. Не исчезаем после того, как ПК доехал до вас.': 'We help with drivers, BIOS and your first upgrade. We do not disappear once the PC arrives.',

    // Contact
    '06 / Контакты': '06 / Contact',
    'Расскажите,': 'Tell us',
    'для чего нужен ПК': 'what you need a PC for',
    'Напишите в Telegram: игры, работа, рендер, бюджет. Предложим 2–3 варианта и объясним, на чём можно сэкономить, а на чём не стоит.': 'Message us on Telegram: games, work, rendering, budget. We will suggest 2–3 options and explain where to save and where not to.',
    'Ответим в течение 15 минут в рабочее время.': 'We reply within 15 minutes during business hours.',
    'Telegram · основной': 'Telegram · primary',
    'Telegram · личные': 'Telegram · personal',

    // Footer
    'Сборка ПК под задачу. Подбор, сборка, тесты и поддержка.': 'Custom PC builds. Selection, assembly, testing and support.',

    // Transient / dynamic strings that may be on screen during a switch
    'Скопировано': 'Copied',
    'Конфигурация скопирована.': 'Configuration copied.',
    'Автокопирование недоступно. Текст выделен — скопируйте вручную.': 'Auto-copy is unavailable. The text is selected — copy it manually.',
    'Автокопирование недоступно. Выделите текст в сводке и скопируйте вручную.': 'Auto-copy is unavailable. Select the text in the summary and copy it manually.'
  };

  // Attribute values: Russian -> English.
  const EN_ATTR = {
    alt: {
      'Материнская плата': 'Motherboard',
      'Видеокарта': 'Graphics card',
      'Процессор и охлаждение': 'CPU and cooling',
      'Сборка NOVA START с синей подсветкой': 'NOVA START build with blue lighting',
      'Сборка NEBULA PRO с синей подсветкой': 'NEBULA PRO build with blue lighting',
      'Сборка COSMOS TITAN с фиолетовой подсветкой': 'COSMOS TITAN build with purple lighting',
      'Комплектующее для сборки ПК': 'PC component',
      'Материнская плата крупным планом': 'Motherboard close-up',
      'Видеокарта крупным планом': 'Graphics card close-up',
      'Процессор и охлаждение крупным планом': 'CPU and cooling close-up',
      'Процессор': 'CPU'
    },
    'aria-label': {
      'PCMASTER — на главную': 'PCMASTER — home',
      'Основная навигация': 'Main navigation',
      'Открыть меню': 'Open menu',
      'Мобильная навигация': 'Mobile navigation',
      'Комплектующие для сборки: материнская плата, видеокарта и охлаждение. Каждую деталь можно крутить отдельно.': 'PC parts: motherboard, graphics card and cooling. Drag each part to rotate it.',
      'Характеристики NOVA START': 'NOVA START specs',
      'Характеристики NEBULA PRO': 'NEBULA PRO specs',
      'Характеристики COSMOS TITAN': 'COSMOS TITAN specs',
      'Интерактивная 3D-модель Сатурна': 'Interactive 3D model of Saturn',
      'Комплектующие для сборки': 'PC parts',
      'Итог конфигурации': 'Configuration summary',
      'Бренды комплектующих': 'Component brands',
      'Навигация в подвале': 'Footer navigation'
    },
    'data-label': {
      'Башенный кулер': 'Tower air cooler',
      'СЖО 240 мм': '240 mm AIO',
      'СЖО 360 мм': '360 mm AIO'
    }
  };

  const EN_META = {
    title: 'PCMASTER — custom PC builds, not templates',
    description: 'We pick parts for gaming, work and rendering. Hand-built, stress-tested for 48 hours and shipped with a photo report. Warranty and support.',
    ogTitle: 'PCMASTER — custom PC builds',
    ogDescription: 'We pick parts for gaming, work and rendering. Hand-built, stress-tested for 48 hours and shipped with a photo report.'
  };

  const DYN = {
    ru: {
      baseItem: 'База: корпус, плата, БП, сборка',
      groupGpu: 'Видеокарта',
      groupCpu: 'Процессор',
      groupRam: 'Память',
      groupSsd: 'Накопитель',
      groupCool: 'Охлаждение',
      items: ({ n }) => {
        const mod10 = n % 10;
        const mod100 = n % 100;
        let word = 'позиций';
        if (mod10 === 1 && mod100 !== 11) word = 'позиция';
        else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) word = 'позиции';
        return `${n} ${word}`;
      },
      copyButton: 'Скопировать конфигурацию',
      copied: 'Скопировано',
      copiedStatus: 'Конфигурация скопирована.',
      fallbackStatus: 'Автокопирование недоступно. Текст выделен — скопируйте вручную.',
      fallbackStatusNoBox: 'Автокопирование недоступно. Выделите текст в сводке и скопируйте вручную.',
      copyTitle: 'PCMASTER — конфигурация',
      copyTotal: 'Итого',
      copyNote: 'Цена ориентировочная. Финальную смету подтвердим после проверки наличия комплектующих.'
    },
    en: {
      baseItem: 'Base: case, motherboard, PSU, assembly',
      groupGpu: 'Graphics card',
      groupCpu: 'CPU',
      groupRam: 'Memory',
      groupSsd: 'Storage',
      groupCool: 'Cooling',
      items: ({ n }) => `${n} ${n === 1 ? 'item' : 'items'}`,
      copyButton: 'Copy configuration',
      copied: 'Copied',
      copiedStatus: 'Configuration copied.',
      fallbackStatus: 'Auto-copy is unavailable. The text is selected — copy it manually.',
      fallbackStatusNoBox: 'Auto-copy is unavailable. Select the text in the summary and copy it manually.',
      copyTitle: 'PCMASTER — configuration',
      copyTotal: 'Total',
      copyNote: 'Prices are approximate. We confirm the final quote after checking part availability.'
    }
  };

  const PRICE_RE = /^\d{1,3}(?:[ \u00A0]\d{3})* ₽$/;
  const COUNT_RE = /^(\d+)\s+(?:позиция|позиции|позиций)$/;

  let lang = 'ru';
  let initialized = false;
  const textOriginals = [];
  const attrOriginals = [];
  const seenText = new WeakSet();
  const seenAttrs = new WeakMap();
  const metaOriginals = new Map();
  let titleOriginal = null;
  const listeners = new Set();

  function formatPriceText(value) {
    const digits = value.replace(/[^\d]/g, '');
    if (!digits) return value;
    return new Intl.NumberFormat('en-US').format(Number(digits)) + ' ₽';
  }

  function translateTextNode(node) {
    const raw = node.nodeValue;
    const parts = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!parts) return;
    const core = parts[2].replace(/\s+/g, ' ').trim();
    if (!core) return;

    let next = null;
    if (Object.prototype.hasOwnProperty.call(EN_TEXT, core)) {
      next = EN_TEXT[core];
    } else if (PRICE_RE.test(core)) {
      next = formatPriceText(core);
    } else {
      const count = core.match(COUNT_RE);
      if (count) {
        const n = Number(count[1]);
        next = `${n} ${n === 1 ? 'item' : 'items'}`;
      }
    }
    if (next === null || next === core) return;

    if (!seenText.has(node)) {
      seenText.add(node);
      textOriginals.push({ node, original: raw });
    }
    node.nodeValue = parts[1] + next + parts[3];
  }

  function applyText() {
    const skip = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA']);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || skip.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
        if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    let node;
    while ((node = walker.nextNode())) nodes.push(node);
    nodes.forEach(translateTextNode);
  }

  function applyAttrs() {
    Object.keys(EN_ATTR).forEach((attr) => {
      const map = EN_ATTR[attr];
      document.querySelectorAll(`[${attr}]`).forEach((el) => {
        const value = el.getAttribute(attr);
        if (!value) return;
        const next = map[value.trim()];
        if (!next) return;
        let seen = seenAttrs.get(el);
        if (!seen) {
          seen = new Set();
          seenAttrs.set(el, seen);
        }
        if (!seen.has(attr)) {
          seen.add(attr);
          attrOriginals.push({ el, attr, original: el.getAttribute(attr) });
        }
        el.setAttribute(attr, next);
      });
    });
  }

  function applyMeta() {
    const setMeta = (selector, value) => {
      const el = document.querySelector(selector);
      if (!el) return;
      if (!metaOriginals.has(el)) metaOriginals.set(el, el.getAttribute('content'));
      el.setAttribute('content', value);
    };
    if (titleOriginal === null) titleOriginal = document.title;
    document.title = EN_META.title;
    setMeta('meta[name="description"]', EN_META.description);
    setMeta('meta[property="og:title"]', EN_META.ogTitle);
    setMeta('meta[property="og:description"]', EN_META.ogDescription);
    setMeta('meta[property="og:locale"]', 'en_US');
  }

  function applyEnglish() {
    applyText();
    applyAttrs();
    applyMeta();
  }

  function restoreRussian() {
    for (let i = textOriginals.length - 1; i >= 0; i -= 1) {
      textOriginals[i].node.nodeValue = textOriginals[i].original;
    }
    for (let i = attrOriginals.length - 1; i >= 0; i -= 1) {
      attrOriginals[i].el.setAttribute(attrOriginals[i].attr, attrOriginals[i].original);
    }
    metaOriginals.forEach((value, el) => el.setAttribute('content', value));
    if (titleOriginal !== null) document.title = titleOriginal;
  }

  function t(key, params) {
    const dict = DYN[lang] || DYN.ru;
    const value = dict[key];
    if (typeof value === 'function') return value(params || {});
    if (typeof value === 'string') {
      return value.replace(/\{(\w+)\}/g, (_, name) => (
        params && name in params ? String(params[name]) : ''
      ));
    }
    return key;
  }

  function fmtPrice(value) {
    const number = Number(value) || 0;
    const formatter = new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'ru-RU');
    return `${formatter.format(number)} ₽`;
  }

  function syncButtons() {
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function setLang(next, persist = true) {
    if (next !== 'ru' && next !== 'en') return;
    if (next === lang && initialized) {
      syncButtons();
      return;
    }
    lang = next;
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    if (lang === 'en') applyEnglish();
    else restoreRussian();
    if (persist) {
      try { localStorage.setItem(LANG_KEY, lang); } catch (_) { /* storage unavailable */ }
    }
    syncButtons();
    listeners.forEach((fn) => {
      try { fn(lang); } catch (_) { /* keep the page usable */ }
    });
  }

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  let saved = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch (_) { /* storage unavailable */ }

  if (urlLang === 'ru' || urlLang === 'en') {
    lang = urlLang;
  } else if (saved === 'en' || saved === 'ru') {
    lang = saved;
  }

  window.PCMasterI18n = {
    get lang() { return lang; },
    t,
    fmtPrice,
    onChange,
    setLang
  };

  document.documentElement.lang = lang;
  document.documentElement.setAttribute('data-lang', lang);
  if (lang === 'en') applyEnglish();
  if (urlLang === 'ru' || urlLang === 'en') {
    try { localStorage.setItem(LANG_KEY, lang); } catch (_) { /* storage unavailable */ }
  }
  syncButtons();
  initialized = true;

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.getAttribute('data-lang')));
  });
})();
