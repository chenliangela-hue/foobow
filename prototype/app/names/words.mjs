// Baby names (Wishes): twelve characters from the Book of Songs, and the page's words in six languages.
// Simplified Chinese and English come first; native readers still check the others. Every line was compared with zh.wikisource.org on
// 31 December 2026. `no`: the poem's place among the 305. Translations are our own. Nothing here asks who a child is, or says what a name will bring.
export const NAMES = [
  { char: '清', say: 'qīng', line: '有美一人，清扬婉兮', poem: '郑风 · 野有蔓草', no: 94 }, { char: '扬', say: 'yáng', line: '有美一人，清扬婉兮', poem: '郑风 · 野有蔓草', no: 94 },
  { char: '静', say: 'jìng', line: '琴瑟在御，莫不静好', poem: '郑风 · 女曰鸡鸣', no: 82 }, { char: '嘉', say: 'jiā', line: '我有嘉宾，鼓瑟吹笙', poem: '小雅 · 鹿鸣', no: 161 },
  { char: '昭', say: 'zhāo', line: '倬彼云汉，昭回于天', poem: '大雅 · 云汉', no: 258 }, { char: '皎', say: 'jiǎo', line: '月出皎兮，佼人僚兮', poem: '陈风 · 月出', no: 143 },
  { char: '蓁', say: 'zhēn', line: '桃之夭夭，其叶蓁蓁', poem: '周南 · 桃夭', no: 6 }, { char: '安', say: 'ān', line: '丧乱既平，既安且宁', poem: '小雅 · 常棣', no: 164 },
  { char: '宁', say: 'níng', line: '丧乱既平，既安且宁', poem: '小雅 · 常棣', no: 164 }, { char: '温', say: 'wēn', line: '言念君子，温其如玉', poem: '秦风 · 小戎', no: 128 },
  { char: '瑶', say: 'yáo', line: '投我以木桃，报之以琼瑶', poem: '卫风 · 木瓜', no: 64 }, { char: '光', say: 'guāng', line: '乐只君子，邦家之光', poem: '小雅 · 南山有台', no: 172 }
];
export const WORDS = {
  'zh-Hans': {
    title: '宝宝起名', book: '诗经', intro: '枝上有十二个花苞，每一个里面藏着《诗经》里的一个字。点开一朵，它会落到水上。两朵浮在一起，就成了一个名字。', hint: '点一个花苞。不需要姓名，也不需要生日。', stage: '水面上的海棠花枝，十二个花苞', bud: '第 {n} 个花苞',
    first: '开一朵', next: '再开一朵', swap: '换个顺序', clear: '让花漂走', got: '诗里的一个字', pair: '两个字，一个名字', ask: '念出声来听一听。你想把什么心意，放进这个名字里？',
    line: '写下你的心意', own: '可以不写。只有你看得到，离开就清除。', source: '关于起名', note: '名字是长辈的心意，不是命运。这里不算笔画，不看生辰，也不说哪个名字更好。很多地方的人，起名时会翻《诗经》，这十二个字都出自其中。',
    mean: ['清澈', '扬起，明亮的眉目', '安静', '美好', '光明', '月光洁白', '枝叶茂盛', '平安', '安宁', '温和', '美玉', '光']
  },
  en: {
    title: 'Baby names', book: 'Book of Songs', intro: 'Twelve buds sit on the branch. Each holds one character from the Book of Songs. Open one, and it comes down to the water. Two that float together make a name.', hint: 'Touch a bud. No name and no birthday are needed.', stage: 'A crabapple branch over water, with twelve buds', bud: 'Bud {n}',
    first: 'Open one', next: 'Open another', swap: 'Change the order', clear: 'Let them drift away', got: 'A character from an old song', pair: 'Two characters, one name', ask: 'Say it aloud and listen. What would you like this name to carry?',
    line: 'Write down your wish', own: 'Optional. Only you can see it, and leaving clears it.', source: 'About giving names', note: 'A name is a wish from those who came before, not a fate. This page counts no strokes, asks for no birthday and ranks no name. Many families look into the Book of Songs when they choose a name, and all twelve characters come from it.',
    mean: ['clear as water', 'lifted and bright', 'stillness', 'fine and good', 'shining', 'white as moonlight', 'thick with leaves', 'safe', 'at peace', 'warm and gentle', 'fine jade', 'light'],
    lines: ['There is someone lovely, clear of brow and bright.', 'There is someone lovely, clear of brow and bright.', 'With lute and zither near, all is still and good.', 'I have fine guests: play the zither, blow the pipes.', 'How wide the river of stars, turning in light across the sky.', 'The moon comes out, so white.', 'The peach tree is young, its leaves are thick.', 'The troubles are over, all is safe and at peace.', 'The troubles are over, all is safe and at peace.', 'I think of you, gentle as jade.', 'You gave me a peach, I give you fine jade.', 'Glad are the good, the light of the land.']
  },
  fr: {
    title: 'Prénoms', book: 'Livre des Odes', intro: 'Douze boutons dorment sur la branche. Chacun garde un caractère du Livre des Odes. Ouvrez-en un, il descend sur l’eau. Deux fleurs qui flottent ensemble font un nom.', hint: 'Touchez un bouton. Ni nom ni date de naissance.', stage: 'Une branche de pommier en fleurs au-dessus de l’eau, avec douze boutons', bud: 'Bouton {n}',
    first: 'En ouvrir un', next: 'En ouvrir un autre', swap: 'Changer l’ordre', clear: 'Les laisser dériver', got: 'Un caractère d’un vieux chant', pair: 'Deux caractères, un nom', ask: 'Dites-le à voix haute et écoutez. Que voudriez-vous confier à ce nom ?',
    line: 'Écrire votre vœu', own: 'Facultatif. Vous seul le voyez, et il s’efface en partant.', source: 'À propos des noms', note: 'Un nom est un vœu de ceux qui nous ont précédés, pas un destin. Cette page ne compte pas les traits, ne demande pas de date de naissance et ne classe aucun nom. Bien des familles ouvrent le Livre des Odes pour choisir un nom, et les douze caractères en viennent.',
    mean: ['clair comme l’eau', 'levé et lumineux', 'le calme', 'beau et bon', 'rayonnant', 'blanc comme la lune', 'riche de feuilles', 'en sécurité', 'en paix', 'doux et chaleureux', 'beau jade', 'lumière'],
    lines: ['Il est un être charmant, au front clair et lumineux.', 'Il est un être charmant, au front clair et lumineux.', 'Près du luth et de la cithare, tout est calme et bon.', 'J’ai de chers invités : jouez la cithare, soufflez l’orgue à bouche.', 'Que le fleuve d’étoiles est vaste, tournant dans le ciel en lumière.', 'La lune se lève, si blanche.', 'Le pêcher est jeune, ses feuilles sont denses.', 'Les troubles sont finis, tout est sûr et en paix.', 'Les troubles sont finis, tout est sûr et en paix.', 'Je pense à vous, doux comme le jade.', 'Vous m’offrez une pêche, je vous rends un beau jade.', 'Joyeux les gens de bien, lumière du pays.']
  },
  es: {
    title: 'Nombres', book: 'Libro de los Cantos', intro: 'Hay doce capullos en la rama. Cada uno guarda un carácter del Libro de los Cantos. Abre uno y bajará al agua. Dos que flotan juntos forman un nombre.', hint: 'Toca un capullo. No hace falta nombre ni fecha de nacimiento.', stage: 'Una rama de manzano sobre el agua, con doce capullos', bud: 'Capullo {n}',
    first: 'Abrir uno', next: 'Abrir otro', swap: 'Cambiar el orden', clear: 'Dejar que se alejen', got: 'Un carácter de un canto antiguo', pair: 'Dos caracteres, un nombre', ask: 'Dilo en voz alta y escucha. ¿Qué te gustaría que llevara este nombre?',
    line: 'Escribe tu deseo', own: 'Opcional. Solo tú lo ves, y se borra al salir.', source: 'Sobre dar nombre', note: 'Un nombre es un deseo de quienes vinieron antes, no un destino. Esta página no cuenta trazos, no pide fecha de nacimiento ni ordena los nombres. Muchas familias abren el Libro de los Cantos al elegir un nombre, y de allí vienen los doce caracteres.',
    mean: ['claro como el agua', 'alzado y luminoso', 'quietud', 'hermoso y bueno', 'resplandeciente', 'blanco como la luna', 'lleno de hojas', 'a salvo', 'en paz', 'cálido y amable', 'jade fino', 'luz'],
    lines: ['Hay alguien hermoso, de frente clara y luminosa.', 'Hay alguien hermoso, de frente clara y luminosa.', 'Con el laúd y la cítara cerca, todo está quieto y bien.', 'Tengo buenos invitados: toquen la cítara, soplen las flautas.', 'Qué ancho el río de estrellas, girando con luz en el cielo.', 'Sale la luna, tan blanca.', 'El melocotonero es joven, sus hojas son espesas.', 'Pasaron los males, todo está a salvo y en paz.', 'Pasaron los males, todo está a salvo y en paz.', 'Pienso en ti, suave como el jade.', 'Me diste un melocotón, te doy jade fino.', 'Dichosos los buenos, luz de la tierra.']
  },
  th: {
    title: 'ตั้งชื่อลูก', book: 'คัมภีร์กวีนิพนธ์', intro: 'บนกิ่งมีดอกตูมสิบสองดอก แต่ละดอกซ่อนอักษรหนึ่งตัวจากคัมภีร์กวีนิพนธ์ เปิดหนึ่งดอก แล้วดอกไม้จะลงมาบนผิวน้ำ สองดอกที่ลอยเคียงกันคือหนึ่งชื่อ', hint: 'แตะดอกตูม ไม่ต้องใช้ชื่อหรือวันเกิด', stage: 'กิ่งดอกไม้เหนือผิวน้ำ มีดอกตูมสิบสองดอก', bud: 'ดอกตูมที่ {n}',
    first: 'เปิดหนึ่งดอก', next: 'เปิดอีกดอก', swap: 'สลับลำดับ', clear: 'ปล่อยให้ลอยไป', got: 'อักษรหนึ่งตัวจากบทเพลงเก่า', pair: 'สองอักษร หนึ่งชื่อ', ask: 'ลองออกเสียงแล้วฟัง คุณอยากฝากความปรารถนาใดไว้ในชื่อนี้',
    line: 'เขียนความปรารถนาของคุณ', own: 'ไม่เขียนก็ได้ มีเพียงคุณที่เห็น และจะลบเมื่อคุณออก', source: 'เกี่ยวกับการตั้งชื่อ', note: 'ชื่อคือความปรารถนาดีจากผู้มาก่อน ไม่ใช่ชะตากรรม หน้านี้ไม่นับขีดอักษร ไม่ถามวันเกิด และไม่จัดอันดับชื่อใด หลายครอบครัวเปิดคัมภีร์กวีนิพนธ์เมื่อเลือกชื่อ และอักษรทั้งสิบสองตัวมาจากเล่มนี้',
    mean: ['ใสดังน้ำ', 'เชิดขึ้นและสดใส', 'ความสงบนิ่ง', 'งดงามและดี', 'ส่องสว่าง', 'ขาวดังแสงจันทร์', 'ใบไม้ดกหนา', 'ปลอดภัย', 'สงบสุข', 'อบอุ่นอ่อนโยน', 'หยกงาม', 'แสงสว่าง'],
    lines: ['มีผู้หนึ่งงดงาม หน้าผากใสสว่าง', 'มีผู้หนึ่งงดงาม หน้าผากใสสว่าง', 'มีพิณอยู่ใกล้ ทุกสิ่งสงบและดี', 'ฉันมีแขกที่ดี จงดีดพิณ เป่าแคน', 'สายธารดาวกว้างใหญ่ หมุนเวียนส่องแสงบนฟ้า', 'ดวงจันทร์ขึ้นแล้ว ขาวนวล', 'ต้นท้อยังเยาว์ ใบดกหนา', 'เรื่องร้ายผ่านไป ทุกสิ่งปลอดภัยและสงบสุข', 'เรื่องร้ายผ่านไป ทุกสิ่งปลอดภัยและสงบสุข', 'คิดถึงเธอ ผู้อ่อนโยนดังหยก', 'เธอให้ลูกท้อ ฉันมอบหยกงามตอบ', 'ผู้มีใจดีเป็นสุข เป็นแสงแห่งแผ่นดิน']
  },
  ja: {
    title: '名づけ', book: '詩経', intro: '枝に十二のつぼみがあります。一つ一つに『詩経』の一文字が入っています。開くと水の上に降りてきます。二つ並んで浮かぶと、一つの名前になります。', hint: 'つぼみに触れてください。お名前も誕生日もいりません。', stage: '水の上に伸びる海棠の枝、十二のつぼみ', bud: 'つぼみ {n}',
    first: '一つ開く', next: 'もう一つ開く', swap: '順番を変える', clear: '花を流す', got: '古い歌の一文字', pair: '二つの文字、一つの名前', ask: '声に出して聞いてみましょう。この名前にどんな願いをこめますか。',
    line: '願いを書く', own: '書かなくてもかまいません。見えるのはあなただけで、離れると消えます。', source: '名づけについて', note: '名前は先に生きる人の願いで、運命ではありません。このページは画数を数えず、誕生日も聞かず、名前に順位をつけません。名づけのときに『詩経』を開く家は多く、十二の文字はすべてそこから来ています。',
    mean: ['水のように清い', '上がって明るい', '静けさ', 'よく美しい', '輝く', '月のように白い', '葉が茂る', '安らか', '穏やか', '温かくやさしい', '美しい玉', '光'],
    lines: ['美しい人がいる、眉のあたりが清く明るい。', '美しい人がいる、眉のあたりが清く明るい。', '琴と瑟がそばにあり、すべてが静かでよい。', 'よい客が来た、瑟を弾き、笙を吹こう。', '広い天の川が、空をめぐり輝く。', '月が出る、こんなに白く。', '桃は若く、その葉は茂る。', '乱れは去り、安らかで穏やか。', '乱れは去り、安らかで穏やか。', 'あなたを思う、玉のように温かい。', '桃をくれたあなたに、美しい玉を返そう。', '楽しきかな君子、国の光。']
  }
};
for (const [from, to] of [[' :', '\u00a0:'], [' ?', '\u202f?']]) { const thin = x => typeof x === 'string' ? x.replaceAll(from, to) : Array.isArray(x) ? x.map(thin) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, thin(v)])); WORDS.fr = thin(WORDS.fr); }
export const LOCALES = Object.keys(WORDS);
