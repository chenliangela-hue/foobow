// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title:    ['种一株青枫', 'Plant a maple', 'Planter un érable', 'Planta un arce', 'ปลูกต้นเมเปิล', '青もみじを植える'],
  place:    ['磨山', 'Mo Hill', 'Mont Mo', 'Colina Mo', 'เขาโม่', '磨山'],
  fish:     ['青枫', 'Young maple', 'Jeune érable', 'Arce joven', 'ต้นเมเปิลอ่อน', '青もみじ'],
  virtual:  ['虚拟植树', 'A virtual planting', 'Une plantation virtuelle', 'Una plantación virtual', 'การปลูกต้นไม้เสมือนจริง', 'バーチャル植樹'],
  invite:   ['清晨的山顶，有一株小枫树在等你', 'Morning on the hill, and a young maple is waiting', 'Au matin, sur la colline, un jeune érable vous attend', 'Amanece en la colina y un arce joven te espera', 'ยามเช้าบนยอดเขา มีต้นเมเปิลอ่อนรออยู่', '朝の山で、もみじが待っています'],
  inviteHome: ['你种的小枫树，还在这里', 'The maple you planted is still here', 'L’érable que vous avez planté est toujours là', 'El arce que plantaste sigue aquí', 'ต้นเมเปิลที่คุณปลูกยังอยู่ตรงนี้', 'あなたが植えたもみじは、今もここに'],
  waking:   ['山顶正在醒来', 'The hill is waking', 'La colline s’éveille', 'La colina despierta', 'ยอดเขากำลังตื่น', '山が目を覚ましています'],
  enter:    ['走上山顶', 'Come up the hill', 'Monter sur la colline', 'Sube a la colina', 'ขึ้นไปบนยอดเขา', '山の上へ'],
  enterHome: ['去看看它', 'Go and see it', 'Aller le voir', 'Ve a verlo', 'ไปดูมันกัน', '会いに行く'],
  choose:   ['为它选一处安身的地方', 'Choose a place for it to stand', 'Choisissez l’endroit où il vivra', 'Elige un lugar para él', 'เลือกที่ให้มันหยั่งราก', '根を下ろす場所を選んで'],
  plant:    ['种在这里', 'Plant it here', 'Le planter ici', 'Plantarlo aquí', 'ปลูกตรงนี้', 'ここに植える'],
  planting: ['让根慢慢落进土里', 'Let the roots find the earth', 'Laissez les racines trouver la terre', 'Deja que las raíces encuentren la tierra', 'ให้รากค่อย ๆ ลงสู่ดิน', '根がゆっくり土に届きます'],
  settle:   ['轻轻把土压实', 'Press the earth down gently', 'Tassez doucement la terre', 'Aprieta la tierra con suavidad', 'กดดินเบา ๆ ให้แน่น', '土をそっと押さえて'],
  press:    ['压一压', 'Press', 'Tasser', 'Apretar', 'กดดิน', '押さえる'],
  water:    ['让水慢慢浸入泥土', 'Let the water sink in slowly', 'Laissez l’eau pénétrer doucement', 'Deja que el agua entre despacio', 'ปล่อยให้น้ำค่อย ๆ ซึมลงดิน', '水がゆっくり染みていきます'],
  waterHome: ['想浇就浇一点，不浇也没关系', 'Water it if you like. It is fine either way', 'Arrosez-le si vous voulez. Il va bien', 'Riégalo si quieres. Está bien igual', 'จะรดน้ำก็ได้ ไม่รดก็ไม่เป็นไร', '水をあげても、あげなくても大丈夫'],
  pour:     ['浇水', 'Water it', 'Arroser', 'Regar', 'รดน้ำ', '水をあげる'],
  stop:     ['停一停', 'Pause the water', 'Faire une pause', 'Parar un momento', 'พักก่อน', '少し休む'],
  rest:     ['泥土喝足了水', 'The earth has had its fill', 'La terre a bien bu', 'La tierra ya bebió', 'ดินอิ่มน้ำแล้ว', '土がたっぷり水を飲みました'],
  more:     ['再浇一点', 'A little more', 'Encore un peu', 'Un poco más', 'รดอีกนิด', 'もう少し'],
  years:    ['想象许多年以后', 'Imagine it years from now', 'L’imaginer déjà grand', 'Imagínalo ya crecido', 'นึกถึงอีกหลายปีข้างหน้า', '何年も先を思い描く'],
  wish:     ['愿你慢慢来，长成自己的样子', 'Take your time, and grow into yourself', 'Prends ton temps, et deviens toi-même', 'Tómate tu tiempo y crece a tu manera', 'ค่อย ๆ เติบโต เป็นตัวของตัวเองนะ', 'ゆっくりと、あなたらしく育ちますように'],
  gone:     ['许多年以后', 'Years from now', 'Bien des années plus tard', 'Muchos años después', 'อีกหลายปีข้างหน้า', '何年も先のこと'],
  goneNote: ['这是想象中的样子。小枫树还在山顶，慢慢地长', 'This is how you might imagine it. The young maple is still on the hill, taking its time', 'C’est une image rêvée. Le jeune érable est toujours là-haut, il prend son temps', 'Así podrías imaginarlo. El arce joven sigue en la colina, creciendo sin prisa', 'นี่คือภาพในจินตนาการ ต้นเมเปิลอ่อนยังอยู่บนยอดเขา ค่อย ๆ โต', 'これは想像の景色です。小さなもみじは山の上で、ゆっくり育っています'],
  keptHome: ['已在我的足迹里', 'Already in my visits', 'Déjà dans mes visites', 'Ya está en mis visitas', 'อยู่ในการเดินทางของฉันแล้ว', '足あとに残っています'],
  paused:   ['山风静止', 'The hill is still', 'La colline est immobile', 'La colina está quieta', 'ยอดเขาสงบนิ่ง', '山は静止しています'],
  sound:    ['听风声与水声', 'Hear the wind and water', 'Écouter le vent et l’eau', 'Oír el viento y el agua', 'ฟังเสียงลมและน้ำ', '風と水の音を聴く'],
  cardLine: ['在磨山，为你种下一株虚拟的青枫', 'On Mo Hill I planted a virtual maple for you', 'Au mont Mo, j’ai planté pour toi un érable virtuel', 'En la colina Mo planté un arce virtual para ti', 'ที่เขาโม่ ฉันปลูกต้นเมเปิลเสมือนจริงให้เธอ', '磨山で、あなたのためにバーチャルのもみじを植えました']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...LAKE[l], ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])) }]));
