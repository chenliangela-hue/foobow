// Eight characters (Wishes): the words in six languages. Simplified Chinese and English come first; native readers still check the others.
// The pictures of the ten stems and the short lines follow 滴天髓, compared with zh.wikisource.org on 31 December 2026. Translations are our own.
// Nothing here says what a person is like or what will happen.
export const LINES = ['植立千古', '可春可秋', '欺霜侮雪', '内性昭融', '既中且正', '中正蓄藏', '得水而清', '温润而清', '周流不滞', '达于天津'];
export const WORDS = {
  'zh-Hans': {
    title: '求八字', intro: '八个字，是一个时刻的古老名字：年、月、日、时，各有两个字。四盏走马灯，正映着此刻。', hint: '点一盏灯，看看它的名字。左右拨动，时间就跟着走。', stage: '湖边长廊里的四盏走马灯',
    now: '回到此刻', all: '看四盏灯', moment: '此刻', chosen: '这一刻', earlier: '往前一格', later: '往后一格', turn: '转动这盏灯',
    kinds: ['年', '月', '日', '时'], lamps: ['年灯', '月灯', '日灯', '时灯'],
    tells: ['六十年转一圈，从立春开始换字。', '跟着太阳走，每两个节气换一个名字。', '六十天转一圈，几千年来没有停过。', '一天有十二个时辰，每个时辰是两小时。'],
    asks: ['这一年里，有什么值得你说声谢谢？', '这些日子，窗外的自然在变什么样？', '今天有哪一件小事，让你觉得温暖？', '此刻听得见什么？慢慢呼吸三次。'],
    stem: '天干', branch: '地支', elements: { wood: '木', fire: '火', earth: '土', metal: '金', water: '水' },
    stems: ['参天的大树', '花草与藤蔓', '太阳', '一盏灯火', '高山', '田园', '矿石', '美玉', '江河', '雨露'], branches: ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'],
    other: '看看另一个时刻', pick: '日期和时间', own: '生日、婚礼、一次相遇都可以。它只留在这一页，离开就忘记。', wrong: '请选 1900 年到 2100 年之间的时刻。',
    source: '关于八字', note: '八字原是古人给时间起名字的方法，后来也被用来算命。这里只讲名字，不论命运：同一时辰出生的人，走着各自不同的路。年从立春换，月从节气换，日从夜里十一点的子时换，用的是你设备上的时间。图画和短句依《滴天髓》。'
  },
  en: {
    title: 'Eight characters', intro: 'Eight characters are an old name for a moment: two for its year, month, day and hour. Four turning lanterns show the moment you are in.', hint: 'Touch a lantern to read its name. Turn it, and time goes along.', stage: 'Four turning lanterns in a gallery by the lake',
    now: 'Back to this moment', all: 'See all four', moment: 'This moment', chosen: 'That moment', earlier: 'One back', later: 'One on', turn: 'Turn this lantern',
    kinds: ['Year', 'Month', 'Day', 'Hour'], lamps: ['The year', 'The month', 'The day', 'The hour'],
    tells: ['It comes round every sixty years, and changes at the start of spring.', 'It follows the sun and changes with every second solar term.', 'It comes round every sixty days, and has not stopped for thousands of years.', 'A day has twelve of them. Each lasts two of our hours.'],
    asks: ['What in this year would you like to say thank you for?', 'What is nature doing outside your window these weeks?', 'Which small thing felt warm today?', 'What can you hear right now? Breathe slowly three times.'],
    stem: 'Stem', branch: 'Branch', elements: { wood: 'wood', fire: 'fire', earth: 'earth', metal: 'metal', water: 'water' },
    stems: ['a tall tree', 'grasses and vines', 'the sun', 'the flame of a lamp', 'a mountain', 'a garden field', 'ore in the rock', 'jade', 'a great river', 'dew and rain'], branches: ['rat', 'ox', 'tiger', 'hare', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'rooster', 'dog', 'pig'],
    lines: ['It stands for a thousand ages.', 'At home in spring and in autumn.', 'Frost and snow do not frighten it.', 'Bright and warm within.', 'Centred and upright.', 'Level, and keeping much safe.', 'In water it grows clear.', 'Warm, smooth and clear.', 'It flows on and never stops.', 'It reaches the river of heaven.'],
    other: 'Look at another moment', pick: 'Date and time', own: 'A birthday, a wedding, a meeting. It stays on this page and is forgotten when you leave.', wrong: 'Please choose a moment between 1900 and 2100.',
    source: 'About the eight characters', note: 'Eight characters began as a way to name time, and were later used to tell fortunes. This page only tells the names: people born in the same hour walk very different roads. The year changes at the start of spring, the month with the solar terms, and the day at eleven at night, by the clock of your device. Pictures and short lines follow an old book, Di Tian Sui.'
  },
  fr: {
    title: 'Huit caractères', intro: 'Huit caractères sont le nom ancien d’un instant : deux pour l’année, le mois, le jour et l’heure. Quatre lanternes tournantes montrent l’instant présent.', hint: 'Touchez une lanterne pour lire son nom. Tournez-la, et le temps la suit.', stage: 'Quatre lanternes tournantes dans une galerie au bord du lac',
    now: 'Revenir à maintenant', all: 'Voir les quatre', moment: 'Cet instant', chosen: 'Cet autre instant', earlier: 'Un pas avant', later: 'Un pas après', turn: 'Tourner cette lanterne',
    kinds: ['Année', 'Mois', 'Jour', 'Heure'], lamps: ['L’année', 'Le mois', 'Le jour', 'L’heure'],
    tells: ['Elle revient tous les soixante ans et change au début du printemps.', 'Il suit le soleil et change toutes les deux périodes solaires.', 'Il revient tous les soixante jours, sans arrêt depuis des millénaires.', 'Un jour en compte douze. Chacune dure deux de nos heures.'],
    asks: ['De quoi aimeriez-vous remercier cette année ?', 'Que fait la nature derrière votre fenêtre, ces semaines-ci ?', 'Quelle petite chose vous a réchauffé le cœur aujourd’hui ?', 'Qu’entendez-vous en ce moment ? Respirez lentement trois fois.'],
    stem: 'Tige', branch: 'Branche', elements: { wood: 'bois', fire: 'feu', earth: 'terre', metal: 'métal', water: 'eau' },
    stems: ['un grand arbre', 'herbes et lianes', 'le soleil', 'la flamme d’une lampe', 'une montagne', 'un champ cultivé', 'le minerai dans la roche', 'le jade', 'un grand fleuve', 'la rosée et la pluie'], branches: ['rat', 'bœuf', 'tigre', 'lièvre', 'dragon', 'serpent', 'cheval', 'mouton', 'singe', 'coq', 'chien', 'cochon'],
    lines: ['Il se dresse pour mille âges.', 'Chez elles au printemps comme en automne.', 'Ni givre ni neige ne l’effraient.', 'Claire et chaude au-dedans.', 'Au centre, et droite.', 'Égal, et gardien de bien des choses.', 'Dans l’eau, il devient clair.', 'Doux, lisse et clair.', 'Il coule sans jamais s’arrêter.', 'Elle atteint le fleuve du ciel.'],
    other: 'Voir un autre instant', pick: 'Date et heure', own: 'Un anniversaire, un mariage, une rencontre. Il reste sur cette page et s’oublie quand vous partez.', wrong: 'Choisissez un instant entre 1900 et 2100.',
    source: 'À propos des huit caractères', note: 'Les huit caractères servaient d’abord à nommer le temps, puis aussi à dire l’avenir. Cette page ne donne que les noms : les personnes nées à la même heure suivent des chemins bien différents. L’année change au début du printemps, le mois avec les périodes solaires, et le jour à onze heures du soir, selon l’horloge de votre appareil. Les images et les courtes lignes suivent un livre ancien, le Di Tian Sui.'
  },
  es: {
    title: 'Ocho caracteres', intro: 'Ocho caracteres son el nombre antiguo de un momento: dos para el año, el mes, el día y la hora. Cuatro faroles giratorios muestran el momento presente.', hint: 'Toca un farol para leer su nombre. Gíralo, y el tiempo lo acompaña.', stage: 'Cuatro faroles giratorios en una galería junto al lago',
    now: 'Volver a este momento', all: 'Ver los cuatro', moment: 'Este momento', chosen: 'Ese momento', earlier: 'Uno atrás', later: 'Uno adelante', turn: 'Girar este farol',
    kinds: ['Año', 'Mes', 'Día', 'Hora'], lamps: ['El año', 'El mes', 'El día', 'La hora'],
    tells: ['Vuelve cada sesenta años y cambia al comienzo de la primavera.', 'Sigue al sol y cambia cada dos términos solares.', 'Vuelve cada sesenta días, sin parar desde hace miles de años.', 'Un día tiene doce. Cada una dura dos de nuestras horas.'],
    asks: ['¿Qué te gustaría agradecer de este año?', '¿Qué hace la naturaleza tras tu ventana estas semanas?', '¿Qué pequeña cosa te dio calor hoy?', '¿Qué oyes ahora mismo? Respira despacio tres veces.'],
    stem: 'Tallo', branch: 'Rama', elements: { wood: 'madera', fire: 'fuego', earth: 'tierra', metal: 'metal', water: 'agua' },
    stems: ['un árbol alto', 'hierbas y enredaderas', 'el sol', 'la llama de una lámpara', 'una montaña', 'un campo de cultivo', 'mineral en la roca', 'jade', 'un gran río', 'rocío y lluvia'], branches: ['rata', 'buey', 'tigre', 'liebre', 'dragón', 'serpiente', 'caballo', 'oveja', 'mono', 'gallo', 'perro', 'cerdo'],
    lines: ['Sigue en pie mil edades.', 'En casa en primavera y en otoño.', 'Ni la escarcha ni la nieve lo asustan.', 'Clara y cálida por dentro.', 'En el centro, y firme.', 'Llano, y guarda mucho.', 'En el agua se vuelve claro.', 'Cálido, liso y claro.', 'Fluye y nunca se detiene.', 'Alcanza el río del cielo.'],
    other: 'Mirar otro momento', pick: 'Fecha y hora', own: 'Un cumpleaños, una boda, un encuentro. Se queda en esta página y se olvida cuando te vas.', wrong: 'Elige un momento entre 1900 y 2100.',
    source: 'Sobre los ocho caracteres', note: 'Los ocho caracteres nacieron para dar nombre al tiempo, y más tarde se usaron para adivinar la suerte. Esta página solo cuenta los nombres: quienes nacen a la misma hora recorren caminos muy distintos. El año cambia al comienzo de la primavera, el mes con los términos solares, y el día a las once de la noche, según el reloj de tu dispositivo. Las imágenes y las líneas breves siguen un libro antiguo, Di Tian Sui.'
  },
  th: {
    title: 'อักษรแปดตัว', intro: 'อักษรแปดตัวคือชื่อเก่าแก่ของช่วงเวลาหนึ่ง ปี เดือน วัน และยาม อย่างละสองตัว โคมหมุนสี่ใบกำลังบอกชื่อของขณะนี้', hint: 'แตะโคมเพื่ออ่านชื่อ หมุนโคม แล้วเวลาจะเดินตามไป', stage: 'โคมหมุนสี่ใบในระเบียงริมทะเลสาบ',
    now: 'กลับมาที่ขณะนี้', all: 'ดูทั้งสี่โคม', moment: 'ขณะนี้', chosen: 'ช่วงเวลานั้น', earlier: 'ย้อนหนึ่งช่วง', later: 'ไปหนึ่งช่วง', turn: 'หมุนโคมใบนี้',
    kinds: ['ปี', 'เดือน', 'วัน', 'ยาม'], lamps: ['โคมปี', 'โคมเดือน', 'โคมวัน', 'โคมยาม'],
    tells: ['ครบรอบทุกหกสิบปี และเปลี่ยนเมื่อเริ่มฤดูใบไม้ผลิ', 'เดินตามดวงอาทิตย์ เปลี่ยนทุกสองช่วงสุริยะ', 'ครบรอบทุกหกสิบวัน ไม่เคยหยุดมาหลายพันปี', 'หนึ่งวันมีสิบสองยาม ยามละสองชั่วโมง'],
    asks: ['ปีนี้มีเรื่องใดที่คุณอยากขอบคุณ', 'ช่วงนี้ธรรมชาตินอกหน้าต่างเป็นอย่างไร', 'วันนี้มีเรื่องเล็ก ๆ ใดที่ทำให้อุ่นใจ', 'ตอนนี้คุณได้ยินอะไรบ้าง หายใจช้า ๆ สามครั้ง'],
    stem: 'ก้านฟ้า', branch: 'กิ่งดิน', elements: { wood: 'ไม้', fire: 'ไฟ', earth: 'ดิน', metal: 'ทอง', water: 'น้ำ' },
    stems: ['ต้นไม้สูงใหญ่', 'หญ้าและเถาวัลย์', 'ดวงอาทิตย์', 'เปลวไฟในตะเกียง', 'ภูเขา', 'แปลงสวน', 'แร่ในหิน', 'หยก', 'แม่น้ำใหญ่', 'น้ำค้างและฝน'], branches: ['หนู', 'วัว', 'เสือ', 'กระต่าย', 'มังกร', 'งู', 'ม้า', 'แกะ', 'ลิง', 'ไก่', 'สุนัข', 'หมู'],
    lines: ['ยืนต้นอยู่นับพันยุค', 'อยู่ได้ทั้งใบไม้ผลิและใบไม้ร่วง', 'ไม่หวั่นน้ำค้างแข็งหรือหิมะ', 'สว่างและอบอุ่นอยู่ภายใน', 'อยู่ตรงกลางและมั่นคง', 'ราบเรียบ และเก็บรักษาไว้มากมาย', 'ในน้ำจึงใสขึ้น', 'อุ่น เรียบ และใส', 'ไหลไปไม่เคยหยุด', 'ไปถึงแม่น้ำแห่งฟ้า'],
    other: 'ดูช่วงเวลาอื่น', pick: 'วันที่และเวลา', own: 'วันเกิด วันแต่งงาน หรือวันที่ได้พบกัน จะอยู่แค่ในหน้านี้ และลืมไปเมื่อคุณออก', wrong: 'โปรดเลือกเวลาระหว่างปี ค.ศ. 1900 ถึง 2100',
    source: 'เกี่ยวกับอักษรแปดตัว', note: 'เดิมอักษรแปดตัวเป็นวิธีตั้งชื่อให้เวลา ต่อมาจึงใช้ทำนายดวงด้วย หน้านี้บอกเพียงชื่อ คนที่เกิดยามเดียวกันก็เดินบนเส้นทางที่ต่างกัน ปีเปลี่ยนเมื่อเริ่มฤดูใบไม้ผลิ เดือนเปลี่ยนตามช่วงสุริยะ และวันเปลี่ยนตอนห้าทุ่ม ตามนาฬิกาในเครื่องของคุณ ภาพและบรรทัดสั้น ๆ อ้างอิงหนังสือเก่าชื่อ ตีเทียนสุ่ย'
  },
  ja: {
    title: '四柱推命', intro: '八つの文字は、ある時の古い名前です。年、月、日、時に二文字ずつ。四つの回り灯籠が、今この時を映しています。', hint: '灯籠に触れると名前が読めます。回すと、時も一緒に動きます。', stage: '湖のほとりの回廊にかかる四つの回り灯籠',
    now: '今に戻る', all: '四つを見る', moment: '今この時', chosen: 'その時', earlier: '一つ前へ', later: '一つ先へ', turn: 'この灯籠を回す',
    kinds: ['年', '月', '日', '時'], lamps: ['年の灯籠', '月の灯籠', '日の灯籠', '時の灯籠'],
    tells: ['六十年でひと回りし、立春に変わります。', '太陽とともに進み、節気二つごとに変わります。', '六十日でひと回りし、何千年も止まったことがありません。', '一日に十二あり、一つは今の二時間です。'],
    asks: ['この一年で、ありがとうと言いたいことは何ですか。', 'このごろ、窓の外の自然はどんな様子ですか。', '今日、心が温まった小さなことは何ですか。', '今、何が聞こえますか。ゆっくり三回息をしましょう。'],
    stem: '天干', branch: '地支', elements: { wood: '木', fire: '火', earth: '土', metal: '金', water: '水' },
    stems: ['高くそびえる木', '草花とつる', '太陽', 'ともしび', '山', '田畑', '岩の中の鉱石', '玉', '大きな川', '露と雨'], branches: ['鼠', '牛', '虎', '兎', '龍', '蛇', '馬', '羊', '猿', '鶏', '犬', '猪'],
    lines: ['千年の時を立ち続ける。', '春にも秋にもなじむ。', '霜も雪も恐れない。', '内は明るく温かい。', '真ん中に、まっすぐ。', '平らかで、多くを蓄える。', '水を得て清くなる。', '温かく、なめらかで清い。', 'めぐり流れて止まらない。', '天の川に届く。'],
    other: '別の時を見る', pick: '日付と時刻', own: '誕生日、結婚式、出会いの日。このページだけにあり、離れると忘れます。', wrong: '1900年から2100年までの時を選んでください。',
    source: '八つの文字について', note: '八つの文字はもともと時に名前をつける方法で、のちに占いにも使われました。このページは名前だけを伝えます。同じ時に生まれた人も、それぞれ違う道を歩みます。年は立春、月は節気、日は夜十一時に変わり、お使いの機器の時計に従います。絵と短い言葉は古い書物『滴天髄』によります。'
  }
};
for (const [from, to] of [[' :', '\u00a0:'], [' ?', '\u202f?']]) { const thin = x => typeof x === 'string' ? x.replaceAll(from, to) : Array.isArray(x) ? x.map(thin) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, thin(v)])); WORDS.fr = thin(WORDS.fr); }
export const LOCALES = Object.keys(WORDS);
