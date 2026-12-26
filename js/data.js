/* ============================================================
   КАТАЛОГ LUMINA — все услуги и цены в одном месте.

   Услуга:
     id     уникальный код, не менять после запуска
     price  цена в евро
     max    верхняя граница, если цена — диапазон
     from   true → «от 40 €»
     plus   true → «+5 €» (доплата к основной услуге)
     tags   'men' | 'kids' | 'combo' | 'bbl' — фильтры над прайсом
     name   { ru, en, bg }

   Группа:
     label  короткое имя для корзины («Ноги, жен.: до колена»).
            Без label услуга показывается в корзине только своим именем.
     tags   теги для всех услуг группы
     words  дополнительные слова для поиска
   ============================================================ */
(() => {
const t = (ru, en, bg) => ({ ru, en, bg });
const FACE = t('Лицо', 'Face', 'Лице');

const CATALOG = [
/* ───────────── МАССАЖ И SPA ───────────── */
{ id: 'spa', name: t('Массаж и SPA', 'Massage & SPA', 'Масажи и SPA'), groups: [
  { id: 'hammam', name: t('Хамам', 'Hammam', 'Хамам'), words: 'баня сауна steam bath spa спа парная турецкая', items: [
    { id: 'hamam', price: 65, name: t('Хамам', 'Hammam', 'Хамам') },
    { id: 'hamam-massage', price: 100, tags: ['combo'], name: t('Хамам + массаж', 'Hammam + massage', 'Хамам + масаж') },
  ]},
  { id: 'massage', name: t('Массаж', 'Massage', 'Масаж'), words: 'релакс relax тело body тяло', items: [
    { id: 'm-general', price: 50, name: t('Массаж общий', 'Full body massage', 'Общ масаж') },
    { id: 'm-relax', price: 50, name: t('Массаж расслабляющий', 'Relaxing massage', 'Релаксиращ масаж') },
    { id: 'm-general-lift', price: 60, tags: ['combo'], name: t('Массаж общий + лифтинговый массаж лица и зоны декольте', 'Full body massage + lifting massage of face and décolleté', 'Общ масаж + лифтинг масаж на лице и деколте') },
    { id: 'm-face-lift', price: 40, name: t('Лифтинговый массаж лица + зона декольте', 'Lifting face massage + décolleté', 'Лифтинг масаж на лице + деколте') },
    { id: 'm-back', price: 40, name: t('Лечебный массаж спины', 'Therapeutic back massage', 'Лечебен масаж на гръб') },
    { id: 'm-back-legs', price: 35, name: t('Массаж спины + ноги', 'Back + legs massage', 'Масаж на гръб + крака') },
    { id: 'm-collar', price: 40, tags: ['combo'], name: t('Воротниковая зона, руки + лифтинговый массаж лица', 'Neck, shoulders and arms + lifting face massage', 'Яка и ръце + лифтинг масаж на лице') },
    { id: 'm-lymph', price: 50, name: t('Лимфодренажный массаж', 'Lymphatic drainage massage', 'Лимфодренажен масаж') },
    { id: 'm-anticell', price: 60, tags: ['combo'], name: t('Антицеллюлитный массаж ног + общий массаж', 'Anti-cellulite leg massage + full body massage', 'Антицелулитен масаж на крака + общ масаж') },
    { id: 'm-kids', price: 30, tags: ['kids'], name: t('Детский массаж (до 12 лет)', 'Children’s massage (under 12)', 'Детски масаж (до 12 години)') },
  ]},
  { id: 'sound', name: t('Звук и тибетские практики', 'Sound & Tibetan rituals', 'Звук и тибетски практики'), words: 'звукотерапия медитация чаши bowls meditation купи', items: [
    { id: 's-tibet', price: 40, name: t('Тибетский массаж с горячей платформой и поющей чашей', 'Tibetan massage with heated platform and singing bowl', 'Тибетски масаж с топла платформа и пееща купа') },
    { id: 's-healing', price: 18, name: t('Sound healing (тибетские поющие чаши)', 'Sound healing (Tibetan singing bowls)', 'Sound healing (тибетски пеещи купи)') },
    { id: 's-group', price: 35, name: t('Групповая звуковая практика без хамама', 'Group sound session without hammam', 'Групова звукова практика без хамам') },
    { id: 's-group-hamam', price: 65, tags: ['combo'], name: t('Групповая практика с хамамом', 'Group session with hammam', 'Групова практика с хамам') },
    { id: 's-kids', price: 25, tags: ['kids'], name: t('Детский сеанс звукотерапии (20–25 минут)', 'Children’s sound therapy (20–25 minutes)', 'Детски сеанс звукотерапия (20–25 минути)') },
  ]},
]},

/* ───────────── КОСМЕТОЛОГИЯ ───────────── */
{ id: 'cosm', name: t('Косметология', 'Cosmetology', 'Козметология'), groups: [
  { id: 'bbl-fy', tags: ['bbl'], name: t('Фотоомоложение Sciton BBL (USA)', 'Sciton BBL photorejuvenation (USA)', 'Фотоподмладяване Sciton BBL (USA)'),
    note: t('Процедура «Forever young»', '“Forever young” treatment', 'Процедура „Forever young“'), label: t('BBL Forever young', 'BBL Forever young', 'BBL Forever young'), words: 'ббл форевер янг лазер фото омоложение подмладяване ipl', items: [
    { id: 'fy-face', price: 250, name: t('Лицо полностью', 'Full face', 'Цяло лице') },
    { id: 'fy-neck', price: 100, name: t('Шея', 'Neck', 'Шия') },
    { id: 'fy-face-neck', price: 300, tags: ['combo'], name: t('Лицо + шея', 'Face + neck', 'Лице + шия') },
    { id: 'fy-dec', price: 150, name: t('Декольте', 'Décolleté', 'Деколте') },
    { id: 'fy-all', price: 400, tags: ['combo'], name: t('Лицо + шея + декольте', 'Face + neck + décolleté', 'Лице + шия + деколте') },
    { id: 'fy-hands', price: 100, name: t('Кисти рук', 'Hands', 'Длани') },
  ]},
  { id: 'bbl-ph', tags: ['bbl'], name: t('Фототерапия Sciton BBL (USA)', 'Sciton BBL phototherapy (USA)', 'Фототерапия Sciton BBL (USA)'),
    note: t('Купероз, розацеа, пигментация', 'Couperose, rosacea, pigmentation', 'Купероза, розацея, пигментация'), label: t('BBL фототерапия', 'BBL phototherapy', 'BBL фототерапия'), words: 'ббл сосуды пятна лазер ipl', items: [
    { id: 'ph-face', price: 150, name: t('Лицо полностью', 'Full face', 'Цяло лице') },
    { id: 'ph-cheeks', price: 80, name: t('Щёки', 'Cheeks', 'Бузи') },
    { id: 'ph-eyes', price: 40, name: t('Зона вокруг глаз', 'Eye area', 'Околоочна зона') },
    { id: 'ph-naso', price: 40, name: t('Зона носогубная', 'Nasolabial area', 'Назолабиална зона') },
    { id: 'ph-nose', price: 60, name: t('Нос + скулы', 'Nose + cheekbones', 'Нос + скули') },
    { id: 'ph-dec', price: 100, name: t('Декольте', 'Décolleté', 'Деколте') },
    { id: 'ph-hands', price: 60, name: t('Кисти рук', 'Hands', 'Длани') },
    { id: 'ph-forearms', price: 150, name: t('Предплечья', 'Forearms', 'Предмишници') },
    { id: 'ph-shoulders', price: 150, name: t('Плечи', 'Shoulders', 'Рамене') },
    { id: 'ph-arms', price: 200, name: t('Руки полностью', 'Full arms', 'Цели ръце') },
  ]},
  { id: 'rf', name: t('RF лифтинг', 'RF lifting', 'RF лифтинг'), label: t('RF лифтинг', 'RF lifting', 'RF лифтинг'), words: 'рф подтяжка радиочастотный', items: [
    { id: 'rf-face', price: 50, name: FACE },
    { id: 'rf-face-neck', price: 60, tags: ['combo'], name: t('Лицо + шея', 'Face + neck', 'Лице + шия') },
    { id: 'rf-all', price: 80, tags: ['combo'], name: t('Лицо + шея + декольте', 'Face + neck + décolleté', 'Лице + шия + деколте') },
  ]},
  { id: 'device', name: t('Аппаратные процедуры', 'Device treatments', 'Апаратни процедури'), words: 'лицо face лице чистка уход', items: [
    { id: 'd-biorev', price: 50, name: t('Лазерная биоревитализация', 'Laser biorevitalisation', 'Лазерна биоревитализация') },
    { id: 'd-micro', price: 40, name: t('Микротоковая терапия', 'Microcurrent therapy', 'Микротокова терапия') },
    { id: 'd-care', price: 40, from: true, name: t('Уходовая процедура', 'Facial care treatment', 'Поддържаща процедура') },
  ]},
  { id: 'meso', name: t('Мезотерапия', 'Mesotherapy', 'Мезотерапия'), label: t('Мезотерапия', 'Mesotherapy', 'Мезотерапия'), words: 'уколы инъекции injections инжекции акне', items: [
    { id: 'me-acne', price: 50, name: t('Acne Control Booster', 'Acne Control Booster', 'Acne Control Booster') },
    { id: 'me-pdrn', price: 70, name: t('Intens PDRN Booster', 'Intens PDRN Booster', 'Intens PDRN Booster') },
    { id: 'me-hair', price: 50, name: t('Restart Hair Booster', 'Restart Hair Booster', 'Restart Hair Booster') },
    { id: 'me-vline', price: 55, name: t('Липолитик V-Line', 'V-Line lipolytic', 'Липолитик V-Line') },
  ]},
  { id: 'collagen', name: t('Коллагеностимуляция', 'Collagen stimulation', 'Колагенова стимулация'), label: t('Коллагеностимуляция', 'Collagen stimulation', 'Колагенова стимулация'), words: 'уколы инъекции injections инжекции', items: [
    { id: 'co-miore', price: 190, name: t('Miore Mesolift (5 ml)', 'Miore Mesolift (5 ml)', 'Miore Mesolift (5 ml)') },
    { id: 'co-pll', price: 250, max: 400, name: t('PLL (полимолочная кислота)', 'PLL (poly-L-lactic acid)', 'PLL (полимлечна киселина)') },
    { id: 'co-threads', price: 190, name: t('Жидкие нити', 'Liquid threads', 'Течни нишки') },
  ]},
  { id: 'fillers', name: t('Филлеры и экзосомы', 'Fillers & exosomes', 'Филъри и екзозоми'), words: 'уколы инъекции injections инжекции filler филлер филър', items: [
    { id: 'fi-replengen', price: 150, name: t('Филлер Replengen Deep', 'Replengen Deep filler', 'Филър Replengen Deep') },
    { id: 'fi-celosome', price: 150, name: t('Филлер Celosome', 'Celosome filler', 'Филър Celosome') },
    { id: 'fi-exo', price: 180, name: t('Экзосомы (1 процедура)', 'Exosomes (1 session)', 'Екзозоми (1 процедура)') },
  ]},
]},

/* ───────────── ПЕРМАНЕНТ И ЛАМИНИРОВАНИЕ ───────────── */
{ id: 'pm', name: t('Перманент и ламинирование', 'Permanent make-up & lamination', 'Перманентен грим и ламиниране'), groups: [
  ...[['brows', t('Брови', 'Brows', 'Вежди'), [130, 75, 100]], ['lips', t('Губы', 'Lips', 'Устни'), [130, 75, 100]], ['eyes', t('Глаза', 'Eyes', 'Очи'), [100, 50, 80]]].map(([k, n, p]) => ({
    id: 'pm-' + k, name: t('Перманент: ' + n.ru.toLowerCase(), 'Permanent make-up: ' + n.en.toLowerCase(), 'Перманентен грим: ' + n.bg.toLowerCase()),
    label: t('Перманент, ' + n.ru.toLowerCase(), 'Permanent make-up, ' + n.en.toLowerCase(), 'Перманентен грим, ' + n.bg.toLowerCase()), words: 'перманентный макияж татуаж микроблейдинг pmu tattoo', items: [
      { id: `pm-${k}-1`, price: p[0], name: t('Первичная процедура', 'First treatment', 'Първа процедура') },
      { id: `pm-${k}-2`, price: p[1], name: t('Коррекция (4–8 недель)', 'Touch-up (4–8 weeks)', 'Корекция (4–8 седмици)') },
      { id: `pm-${k}-3`, price: p[2], name: t('Обновление +1 год', 'Refresh after 1 year', 'Освежаване +1 година') },
    ]})),
  { id: 'pm-promo', tags: ['combo'], name: t('Перманент: акции', 'Permanent make-up: offers', 'Перманентен грим: промоции'), label: t('Перманент, акция', 'Permanent make-up offer', 'Перманентен грим, промоция'), words: 'скидка перманентный макияж татуаж discount отстъпка', items: [
    { id: 'pm-brows-lips', price: 210, name: t('Брови + губы', 'Brows + lips', 'Вежди + устни') },
    { id: 'pm-brows-eyes', price: 180, name: t('Брови + глаза', 'Brows + eyes', 'Вежди + очи') },
    { id: 'pm-lips-eyes', price: 180, name: t('Губы + глаза', 'Lips + eyes', 'Устни + очи') },
  ]},
  { id: 'lam', name: t('Ламинирование', 'Lamination', 'Ламиниране'), label: t('Ламинирование', 'Lamination', 'Ламиниране'), words: 'lashes brows ресницы брови мигли вежди окрашивание', items: [
    { id: 'lam-lash', price: 30, name: t('Ресницы', 'Lashes', 'Мигли') },
    { id: 'lam-brow', price: 30, name: t('Брови', 'Brows', 'Вежди') },
    { id: 'lam-both', price: 55, tags: ['combo'], name: t('Ресницы + брови', 'Lashes + brows', 'Мигли + вежди') },
    { id: 'lam-corr-tint', price: 18, name: t('Коррекция + окрашивание', 'Shaping + tint', 'Корекция + боядисване') },
    { id: 'lam-corr', price: 10, name: t('Коррекция', 'Shaping', 'Корекция') },
  ]},
]},

/* ───────────── ВОЛОСЫ ───────────── */
{ id: 'hair', name: t('Волосы', 'Hair', 'Коса'), groups: [
  { id: 'cuts', name: t('Стрижки', 'Haircuts', 'Подстригване'), words: 'парикмахер барбер barber hairdresser фризьор', items: [
    { id: 'cut-kids', price: 15, tags: ['kids'], name: t('Детская стрижка', 'Children’s haircut', 'Детско подстригване') },
    { id: 'cut-women', price: 20, max: 35, name: t('Женская стрижка', 'Women’s haircut', 'Дамско подстригване') },
    { id: 'cut-fringe', price: 8, name: t('Стрижка чёлки', 'Fringe trim', 'Подстригване на бретон') },
    { id: 'cut-ends', price: 15, name: t('Стрижка кончиков', 'Ends trim', 'Подстригване на връхчета') },
    { id: 'cut-men-clip', price: 15, tags: ['men'], name: t('Мужская стрижка (машинка)', 'Men’s haircut (clippers)', 'Мъжко подстригване (машинка)') },
    { id: 'cut-men-combo', price: 20, tags: ['men'], name: t('Мужская стрижка (комбинированная)', 'Men’s haircut (clippers + scissors)', 'Мъжко подстригване (комбинирано)') },
    { id: 'cut-beard', price: 8, tags: ['men'], name: t('Стрижка бороды', 'Beard trim', 'Оформяне на брада') },
  ]},
  { id: 'color', name: t('Окрашивание волос', 'Hair colouring', 'Боядисване на коса'), label: t('Окрашивание', 'Colouring', 'Боядисване'), words: 'покраска краска color dye блонд', items: [
    { id: 'col-roots', price: 45, name: t('Корни (до 2 см)', 'Roots (up to 2 cm)', 'Корени (до 2 см)') },
    { id: 'col-short', price: 50, name: t('В один тон, короткие волосы', 'Single tone, short hair', 'В един тон, къса коса') },
    { id: 'col-mid', price: 60, name: t('В один тон, средняя длина', 'Single tone, medium hair', 'В един тон, средна дължина') },
    { id: 'col-long', price: 70, name: t('В один тон, длинные волосы', 'Single tone, long hair', 'В един тон, дълга коса') },
    { id: 'col-own', price: 20, name: t('Краской клиента', 'With client’s own dye', 'С боя на клиента') },
    { id: 'col-blond', price: 80, from: true, name: t('Total blond', 'Total blond', 'Total blond') },
  ]},
  { id: 'highlights', name: t('Мелирование с тонированием', 'Highlights with toning', 'Кичури с тониране'), words: 'пряди балаяж highlights меш', items: [
    { id: 'hl-short', price: 90, from: true, name: t('Мелирование, короткая длина', 'Highlights, short hair', 'Кичури, къса коса') },
    { id: 'hl-mid', price: 100, from: true, name: t('Мелирование, средняя длина', 'Highlights, medium hair', 'Кичури, средна дължина') },
    { id: 'hl-long', price: 110, from: true, name: t('Мелирование, длинные волосы', 'Highlights, long hair', 'Кичури, дълга коса') },
    { id: 'hl-tone', price: 40, name: t('Тонирование волос', 'Hair toning', 'Тониране на коса') },
    { id: 'hl-contour', price: 50, name: t('Контуринг', 'Hair contouring', 'Контуринг') },
  ]},
  { id: 'tech', name: t('Сложные техники, укладка, уход', 'Advanced techniques, styling, repair', 'Сложни техники, прически, грижа'), words: 'аиртач эйртач airtouch ombre shatush balayage прическа', items: [
    { id: 'te-air', price: 190, from: true, name: t('Air touch / омбре / шатуш / балаяж / бразильская техника', 'Air touch / ombré / shatush / balayage / Brazilian technique', 'Air touch / омбре / шатуш / балеаж / бразилска техника') },
    { id: 'te-style', price: 20, name: t('Укладка волос', 'Hair styling', 'Оформяне на прическа') },
    { id: 'te-repair', price: 30, from: true, name: t('Восстановление (реконструкция) волос', 'Hair repair (reconstruction)', 'Възстановяване (реконструкция) на коса') },
  ]},
  { id: 'sorbie', name: t('Уход для волос Dr. Sorbie', 'Dr. Sorbie hair care', 'Грижа за коса Dr. Sorbie'), note: t('Цена по длине волос', 'Priced by hair length', 'Цена според дължината'), label: t('Dr. Sorbie', 'Dr. Sorbie', 'Dr. Sorbie'), words: 'сорби восстановление лечение волос', items: [
    { id: 'so-30', price: 90, name: t('До 30 см', 'Up to 30 cm', 'До 30 см') },
    { id: 'so-45', price: 110, name: t('От 30 до 45 см', '30 to 45 cm', 'От 30 до 45 см') },
    { id: 'so-60', price: 130, name: t('От 45 до 60 см и длиннее', '45 to 60 cm and longer', 'От 45 до 60 см и по-дълга') },
  ]},
]},

/* ───────────── НОГТИ ───────────── */
{ id: 'nails', name: t('Ногти', 'Nails', 'Нокти'), groups: [
  { id: 'mani', name: t('Маникюр', 'Manicure', 'Маникюр'), words: 'ногти nails нокти шеллак shellac', items: [
    { id: 'ma-women', price: 22, name: t('Маникюр комби, женский', 'Combi manicure, women', 'Комбиниран маникюр, дамски') },
    { id: 'ma-men', price: 25, tags: ['men'], name: t('Маникюр комби, мужской', 'Combi manicure, men', 'Комбиниран маникюр, мъжки') },
    { id: 'ma-gel', price: 35, max: 39, name: t('Маникюр + укрепление гелем + гель-лак', 'Manicure + gel strengthening + gel polish', 'Маникюр + укрепване с гел + гел лак') },
    { id: 'ma-remove', price: 25, name: t('Снятие гель-лака полностью + маникюр', 'Full gel polish removal + manicure', 'Пълно сваляне на гел лак + маникюр') },
    { id: 'ma-japan', price: 30, name: t('Японский маникюр', 'Japanese manicure', 'Японски маникюр') },
    { id: 'ma-spa', price: 15, name: t('SPA для рук (пилинг + маска)', 'Hand SPA (peeling + mask)', 'SPA за ръце (пилинг + маска)') },
  ]},
  { id: 'ext', name: t('Наращивание', 'Nail extensions', 'Ноктопластика'), label: t('Наращивание', 'Extensions', 'Ноктопластика'), words: 'ногти длина гель удлинение изграждане', items: [
    { id: 'ex-s', price: 45, name: t('Длина S', 'Length S', 'Дължина S') },
    { id: 'ex-m', price: 50, name: t('Длина M', 'Length M', 'Дължина M') },
    { id: 'ex-l', price: 55, from: true, name: t('Длина L', 'Length L', 'Дължина L') },
  ]},
  { id: 'refill', name: t('Коррекция наращивания', 'Extension refill', 'Поддръжка на ноктопластика'), label: t('Коррекция ногтей', 'Refill', 'Поддръжка на нокти'), words: 'ногти', items: [
    { id: 're-s', price: 40, name: t('Длина S', 'Length S', 'Дължина S') },
    { id: 're-m', price: 45, name: t('Длина M', 'Length M', 'Дължина M') },
    { id: 're-l', price: 50, name: t('Длина L', 'Length L', 'Дължина L') },
  ]},
  { id: 'nail-extra', name: t('Дополнительно', 'Extras', 'Допълнително'), words: 'ногти дизайн design', items: [
    { id: 'nx-art', price: 5, plus: true, name: t('Стемпинг / френч / втирка / лёгкий рисунок', 'Stamping / French / chrome / simple art', 'Стемпинг / френч / хром / лека рисунка') },
    { id: 'nx-fix', price: 5, name: t('Ремонт 1 ногтя', 'Repair of 1 nail', 'Ремонт на 1 нокът') },
    { id: 'nx-polish', price: 5, plus: true, name: t('Лак', 'Nail polish', 'Лак') },
  ]},
  { id: 'pedi', name: t('Педикюр', 'Pedicure', 'Педикюр'), words: 'ногти стопы ноги feet крака', items: [
    { id: 'pe-part', price: 25, name: t('Педикюр гигиенический частичный (пальцы или стопа)', 'Partial hygienic pedicure (toes or feet)', 'Частичен хигиенен педикюр (пръсти или стъпало)') },
    { id: 'pe-women', price: 35, name: t('Педикюр гигиенический женский', 'Hygienic pedicure, women', 'Хигиенен педикюр, дамски') },
    { id: 'pe-men', price: 37, tags: ['men'], name: t('Педикюр гигиенический мужской', 'Hygienic pedicure, men', 'Хигиенен педикюр, мъжки') },
    { id: 'pe-toes', price: 30, name: t('Педикюр пальчики + гель-лак', 'Toes pedicure + gel polish', 'Педикюр пръсти + гел лак') },
    { id: 'pe-full', price: 40, tags: ['combo'], name: t('Педикюр пальчики + стопа + гель-лак', 'Toes + feet pedicure + gel polish', 'Педикюр пръсти + стъпало + гел лак') },
  ]},
]},

/* ───────────── ДЕПИЛЯЦИЯ ───────────── */
{ id: 'depil', name: t('Депиляция', 'Hair removal', 'Депилация'), groups: [
  { id: 'w-legs', name: t('Женская: ноги', 'Women: legs', 'Дамска: крака'), label: t('Депиляция жен., ноги', 'Women’s waxing, legs', 'Дамска депилация, крака'), words: 'эпиляция воск шугаринг wax депиляция епилация кола маска', items: [
    { id: 'wl-full', price: 35, name: t('Полностью', 'Full legs', 'Цели') },
    { id: 'wl-below', price: 20, name: t('До колена', 'Below the knee', 'До коляното') },
    { id: 'wl-above', price: 25, name: t('Выше колена', 'Above the knee', 'Над коляното') },
  ]},
  { id: 'w-bikini', name: t('Женская: бикини', 'Women: bikini', 'Дамска: бикини'), label: t('Депиляция жен., бикини', 'Women’s waxing, bikini', 'Дамска депилация, бикини'), words: 'эпиляция воск шугаринг wax депиляция епилация интим', items: [
    { id: 'wb-deep', price: 30, name: t('Глубокое', 'Deep', 'Дълбок') },
    { id: 'wb-classic', price: 25, name: t('Классическое (по линии белья)', 'Classic (along the bikini line)', 'Класически (по линията на бельото)') },
  ]},
  { id: 'w-zones', name: t('Женская: другие зоны', 'Women: other areas', 'Дамска: други зони'), label: t('Депиляция жен.', 'Women’s waxing', 'Дамска депилация'), words: 'эпиляция воск шугаринг wax епилация', items: [
    { id: 'wz-arm', price: 15, name: t('Подмышки', 'Underarms', 'Подмишници') },
    { id: 'wz-hands', price: 20, name: t('Ручки', 'Arms', 'Ръце') },
    { id: 'wz-butt', price: 15, name: t('Ягодицы', 'Buttocks', 'Седалище') },
    { id: 'wz-belly', price: 15, name: t('Живот', 'Abdomen', 'Корем') },
    { id: 'wz-loin', price: 15, name: t('Поясница', 'Lower back', 'Кръст') },
  ]},
  { id: 'w-face', name: t('Женская: лицо и уход', 'Women: face & care', 'Дамска: лице и грижа'), label: t('Депиляция жен., лицо', 'Women’s waxing, face', 'Дамска депилация, лице'), words: 'эпиляция воск усики wax вросшие волосы ingrown', items: [
    { id: 'wf-zone', price: 10, name: t('1 зона', '1 area', '1 зона') },
    { id: 'wf-premium', price: 50, name: t('Полностью, Premium spa', 'Full face, Premium spa', 'Цяло лице, Premium spa') },
    { id: 'wf-peel', price: 30, name: t('Пилинг + коррекция вросших волос', 'Peeling + ingrown hair treatment', 'Пилинг + корекция на враснали косми') },
  ]},
  { id: 'electro', name: t('Электроэпиляция', 'Electrolysis', 'Електроепилация'), label: t('Электроэпиляция', 'Electrolysis', 'Електроепилация'), words: 'навсегда игла', items: [
    { id: 'el-30', price: 20, name: t('До 30 минут', 'Up to 30 minutes', 'До 30 минути') },
    { id: 'el-60', price: 30, name: t('1 час', '1 hour', '1 час') },
  ]},
  { id: 'men-face', tags: ['men'], menDepil: true, name: t('Мужская: лицо', 'Men: face', 'Мъжка: лице'), label: t('Депиляция муж.', 'Men’s waxing', 'Мъжка депилация'), words: 'эпиляция воск шугаринг wax епилация', items: [
    { id: 'mf-nose', price: 10, name: t('Нос', 'Nose', 'Нос') },
    { id: 'mf-ears', price: 10, name: t('Уши', 'Ears', 'Уши') },
    { id: 'mf-brows', price: 10, name: t('Область бровей', 'Brow area', 'Област на веждите') },
  ]},
  { id: 'men-legs', tags: ['men'], menDepil: true, name: t('Мужская: ноги', 'Men: legs', 'Мъжка: крака'), label: t('Депиляция муж., ноги', 'Men’s waxing, legs', 'Мъжка депилация, крака'), words: 'эпиляция воск шугаринг wax епилация', items: [
    { id: 'ml-full', price: 70, name: t('Полностью', 'Full legs', 'Цели') },
    { id: 'ml-below', price: 35, name: t('До колена', 'Below the knee', 'До коляното') },
    { id: 'ml-above', price: 40, name: t('Выше колена', 'Above the knee', 'Над коляното') },
  ]},
  { id: 'men-groin', tags: ['men'], menDepil: true, name: t('Мужская: пах', 'Men: groin', 'Мъжка: слабини'), label: t('Депиляция муж., пах', 'Men’s waxing, groin', 'Мъжка депилация, слабини'), words: 'эпиляция воск шугаринг wax епилация бикини интим', items: [
    { id: 'mg-deep', price: 70, name: t('Глубокий', 'Deep', 'Дълбока') },
    { id: 'mg-shaved', price: 80, name: t('После бритья', 'After shaving', 'След бръснене') },
    { id: 'mg-arm', price: 75, max: 85, slash: true, tags: ['combo'], name: t('Пах + подмышки', 'Groin + underarms', 'Слабини + подмишници') },
  ]},
  { id: 'men-zones', tags: ['men'], menDepil: true, name: t('Мужская: другие зоны', 'Men: other areas', 'Мъжка: други зони'), label: t('Депиляция муж.', 'Men’s waxing', 'Мъжка депилация'), words: 'эпиляция воск шугаринг wax епилация', items: [
    { id: 'mz-arm', price: 20, name: t('Подмышки', 'Underarms', 'Подмишници') },
    { id: 'mz-hands', price: 35, name: t('Руки', 'Arms', 'Ръце') },
    { id: 'mz-butt', price: 30, name: t('Ягодицы', 'Buttocks', 'Седалище') },
    { id: 'mz-belly', price: 40, name: t('Живот', 'Abdomen', 'Корем') },
    { id: 'mz-loin', price: 35, name: t('Поясница', 'Lower back', 'Кръст') },
    { id: 'mz-chest', price: 40, name: t('Грудь', 'Chest', 'Гърди') },
    { id: 'mz-back', price: 60, name: t('Спина', 'Back', 'Гръб') },
    { id: 'mz-shoulders', price: 35, name: t('Плечи', 'Shoulders', 'Рамене') },
    { id: 'mz-neck', price: 20, name: t('Шея', 'Neck', 'Врат') },
  ]},
]},
];

/* Комбо из прайса: если в заявке лежат услуги по отдельности,
   сайт предложит заменить их готовым комплектом дешевле.
   need — список «мест», в каждом подходит любая услуга из перечисленных. */
const COMBOS = [
  { need: [['hamam'], ['m-general', 'm-relax']], give: 'hamam-massage' },
  { need: [['m-general'], ['m-face-lift']], give: 'm-general-lift' },
  { need: [['fy-face'], ['fy-neck'], ['fy-dec']], give: 'fy-all' },
  { need: [['fy-face-neck'], ['fy-dec']], give: 'fy-all' },
  { need: [['fy-face'], ['fy-neck']], give: 'fy-face-neck' },
  { need: [['pm-brows-1'], ['pm-lips-1']], give: 'pm-brows-lips' },
  { need: [['pm-brows-1'], ['pm-eyes-1']], give: 'pm-brows-eyes' },
  { need: [['pm-lips-1'], ['pm-eyes-1']], give: 'pm-lips-eyes' },
  { need: [['lam-lash'], ['lam-brow']], give: 'lam-both' },
];

/* Бонус из мужского прайса: депиляция от 30 € → нос или уши в подарок */
const GIFT = { min: 30, options: ['mf-nose', 'mf-ears'] };

/* Шаги конструктора «SPA-день» */
const SPA_DAY = [
  { name: t('Тепло', 'Warmth', 'Топлина'), items: ['hamam', 's-group-hamam'] },
  { name: t('Тело', 'Body', 'Тяло'), items: ['m-relax', 'm-general', 'm-anticell', 'm-lymph', 's-tibet'] },
  { name: t('Лицо', 'Face', 'Лице'), items: ['m-face-lift', 'd-micro', 'd-biorev', 'd-care'] },
  { name: t('Последний штрих', 'Finishing touch', 'Последен щрих'), items: ['ma-japan', 'ma-spa', 'pe-full', 'te-style'] },
];

/* Детские услуги для «семейного визита» */
const FAMILY = ['m-kids', 's-kids', 'cut-kids'];

/* «Быстрый выбор»: желание гостя → 3–4 популярные услуги.
   cat — раздел прайса для ссылки «Весь раздел», filter — фильтр (необязательно) */
const PICK = [
  { name: t('Расслабиться', 'Unwind', 'Релакс'), cat: 'spa', items: ['hamam-massage', 'm-relax', 's-tibet', 's-healing'] },
  { name: t('Свежее лицо', 'Fresh face', 'Свежо лице'), cat: 'cosm', items: ['d-care', 'm-face-lift', 'rf-face', 'd-biorev'] },
  { name: t('Волосы', 'Hair', 'Коса'), cat: 'hair', items: ['cut-women', 'te-style', 'col-roots', 'te-repair'] },
  { name: t('Ногти', 'Nails', 'Нокти'), cat: 'nails', items: ['ma-gel', 'ma-women', 'pe-full', 'ma-japan'] },
  { name: t('Брови и ресницы', 'Brows & lashes', 'Вежди и мигли'), cat: 'pm', items: ['lam-both', 'lam-lash', 'lam-corr-tint', 'pm-brows-1'] },
  { name: t('Гладкая кожа', 'Smooth skin', 'Гладка кожа'), cat: 'depil', items: ['wl-full', 'wl-below', 'wb-deep', 'wz-arm'] },
  { name: t('Мужчинам', 'For men', 'За мъже'), cat: 'all', filter: 'men', items: ['cut-men-combo', 'cut-beard', 'ma-men', 'mz-back'] },
  { name: t('Детям', 'For kids', 'За деца'), cat: 'all', filter: 'kids', items: FAMILY },
];

/* Подарочный сертификат */
const CERT = { amounts: [50, 100, 150, 200, 300], min: 10, max: 2000, popular: ['hamam-massage', 'fy-face', 'm-relax', 'm-general-lift'] };

/* Видео салона. Пока список пуст, раздел на сайте скрыт.
   Файлы: вертикальные 9:16, mp4 (H.264), 6–12 секунд, до 3 МБ, папка video/.
     file     путь к ролику
     poster   картинка-обложка (необязательно)
     service  id услуги: под видео появятся цена и кнопка «в заявку»
     name     подпись, если услуги нет
   Пример: { file: 'video/bowls.mp4', poster: 'video/bowls.webp', service: 's-healing' } */
const VIDEOS = [
  { file: 'video/hall.mp4', poster: 'video/hall.webp', name: t('Холл салона', 'The salon lounge', 'Лоби на салона') },
  { file: 'video/bowls.mp4', poster: 'video/bowls.webp', service: 's-healing' },
  { file: 'video/massage.mp4', poster: 'video/massage.webp', service: 'm-back' },
];

window.LUMINA_DATA = { CATALOG, COMBOS, GIFT, SPA_DAY, FAMILY, PICK, CERT, VIDEOS };
})();
