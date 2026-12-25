// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
export const LOCALES = ['zh-Hans', 'en', 'fr', 'es', 'th', 'ja'];
export const NAMES = { 'zh-Hans': '简体中文', en: 'English', fr: 'Français', es: 'Español', th: 'ไทย', ja: '日本語' };

const rows = {
  title:    ['东湖放鲤', 'A koi for East Lake', 'Une carpe pour le lac de l’Est', 'Un koi para el lago del Este', 'ปล่อยปลาคาร์ปที่ทะเลสาบตงหู', '東湖に鯉を放つ'],
  place:    ['东湖', 'East Lake', 'Lac de l’Est', 'Lago del Este', 'ทะเลสาบตงหู', '東湖'],
  city:     ['武汉', 'Wuhan', 'Wuhan', 'Wuhan', 'อู่ฮั่น', '武漢'],
  fish:     ['红白锦鲤', 'Kohaku koi', 'Carpe kohaku', 'Koi kohaku', 'ปลาคาร์ปโคฮากุ', '紅白錦鯉'],
  virtual:  ['虚拟放流', 'A virtual release', 'Un lâcher virtuel', 'Una suelta virtual', 'การปล่อยปลาเสมือนจริง', 'バーチャル放流'],
  invite:   ['日落时分，有一尾锦鲤在等你', 'At sundown, a koi is waiting', 'Au couchant, une carpe vous attend', 'Al atardecer, un koi te espera', 'ยามอาทิตย์ตก มีปลาคาร์ปรออยู่', '夕暮れ、一尾の鯉が待っています'],
  waking:   ['湖面正在醒来', 'The lake is waking', 'Le lac s’éveille', 'El lago despierta', 'ทะเลสาบกำลังตื่น', '湖が目を覚ましています'],
  enter:    ['走近湖边', 'Come to the water', 'Approcher de l’eau', 'Acércate al agua', 'เดินไปที่ริมน้ำ', '水辺へ'],
  meet:     ['轻点水面，让它靠近', 'Touch the water and let it come closer', 'Effleurez l’eau, laissez-la approcher', 'Toca el agua y deja que se acerque', 'แตะผิวน้ำเบา ๆ แล้วรอให้มันเข้ามาใกล้', '水面にそっと触れると、近づいてきます'],
  call:     ['轻点水面', 'Touch the water', 'Effleurer l’eau', 'Tocar el agua', 'แตะผิวน้ำ', '水面に触れる'],
  coming:   ['涟漪正在传向它', 'The ripple is on its way', 'L’onde va vers elle', 'La onda va hacia él', 'ระลอกน้ำกำลังไปถึงมัน', '波紋が届くのを待って'],
  near:     ['它来了。想陪多久都可以', 'Here it is. Stay as long as you like', 'La voici. Restez autant que vous voulez', 'Aquí está. Quédate cuanto quieras', 'มันมาแล้ว อยู่ด้วยกันนานเท่าไรก็ได้', '来てくれました。好きなだけそばに'],
  release:  ['送它远游', 'Send it on its way', 'La laisser partir', 'Déjalo partir', 'ส่งมันออกเดินทาง', '旅立ちを見送る'],
  wish:     ['愿你所到之处，水清岸宽', 'May your waters be clear and your shores wide', 'Que tes eaux soient claires et tes rives larges', 'Que tus aguas sean claras y tus orillas amplias', 'ขอให้สายน้ำของเจ้าใสและฝั่งกว้างไกล', '行く先の水が澄み、岸が広くありますように'],
  choose:   ['想看看它眼中的湖吗？', 'Would you like to see the lake through its eyes?', 'Voir le lac à travers ses yeux ?', '¿Quieres ver el lago con sus ojos?', 'อยากเห็นทะเลสาบผ่านสายตาของมันไหม', '鯉の目に映る湖を見てみますか？'],
  dive:     ['进入锦鲤视角', 'See as the koi sees', 'Voir comme la carpe', 'Ver como el koi', 'มองผ่านสายตาปลา', '鯉の視点へ'],
  stay:     ['留在岸边', 'Stay on the shore', 'Rester sur la rive', 'Quedarme en la orilla', 'อยู่บนฝั่ง', '岸に残る'],
  view:     ['锦鲤视角', 'Koi view', 'Vue de la carpe', 'Vista del koi', 'มุมมองปลาคาร์ป', '鯉の視点'],
  look:     ['拖动环顾 · 方向键转向', 'Drag to look around · arrow keys turn', 'Glissez pour regarder · flèches pour tourner', 'Arrastra para mirar · flechas para girar', 'ลากเพื่อมองรอบ ๆ · ปุ่มลูกศรเพื่อหัน', 'ドラッグで見回す · 矢印キーで向きを変える'],
  forward:  ['按住前行', 'Hold to swim', 'Maintenir pour nager', 'Mantén para nadar', 'กดค้างเพื่อว่าย', '押して泳ぐ'],
  surface:  ['返回湖面', 'Back to the surface', 'Remonter à la surface', 'Volver a la superficie', 'กลับสู่ผิวน้ำ', '水面へ戻る'],
  gone:     ['它游远了', 'It has swum far', 'Elle est partie au loin', 'Ya nada lejos', 'มันว่ายไปไกลแล้ว', '遠くへ泳いでいきました'],
  goneNote: ['湖水记得这一圈涟漪', 'The lake remembers the ripple', 'Le lac se souvient de l’onde', 'El lago recuerda la onda', 'ทะเลสาบยังจำระลอกน้ำนั้นได้', '湖はあの波紋を覚えています'],
  map:      ['返回地图', 'Back to the map', 'Retour à la carte', 'Volver al mapa', 'กลับไปที่แผนที่', '地図へ戻る'],
  keep:     ['保存到我的足迹', 'Keep in my visits', 'Garder dans mes visites', 'Guardar en mis visitas', 'เก็บไว้ในการเดินทางของฉัน', '足あとに残す'],
  kept:     ['已保存在本机', 'Kept on this device', 'Gardé sur cet appareil', 'Guardado en este dispositivo', 'บันทึกในเครื่องนี้แล้ว', 'この端末に保存しました'],
  keptNot:  ['无法保存，浏览器存储不可用', 'Not saved. Browser storage is unavailable', 'Non enregistré, stockage indisponible', 'No se guardó, almacenamiento no disponible', 'บันทึกไม่ได้ เบราว์เซอร์ไม่อนุญาตให้จัดเก็บ', '保存できません。ブラウザの保存領域が使えません'],
  local:    ['仅存本机', 'Stays on this device', 'Reste sur cet appareil', 'Solo en este dispositivo', 'เก็บในเครื่องนี้เท่านั้น', 'この端末にのみ保存'],
  card:     ['制作心意卡', 'Make a card', 'Créer une carte', 'Crear una tarjeta', 'ทำการ์ดแทนใจ', 'カードを作る'],
  again:    ['再来一次', 'Visit again', 'Revenir', 'Volver a visitar', 'มาอีกครั้ง', 'もう一度'],
  pause:    ['暂停', 'Pause', 'Pause', 'Pausa', 'หยุดชั่วคราว', '一時停止'],
  resume:   ['继续', 'Resume', 'Reprendre', 'Continuar', 'เล่นต่อ', '再開'],
  paused:   ['湖面静止', 'The lake is still', 'Le lac est immobile', 'El lago está quieto', 'ผืนน้ำสงบนิ่ง', '湖は静止しています'],
  sound:    ['听水声与音乐', 'Hear the water and music', 'Écouter l’eau et la musique', 'Oír el agua y la música', 'ฟังเสียงน้ำและดนตรี', '水音と音楽を聴く'],
  silence:  ['关闭声音', 'Turn sound off', 'Couper le son', 'Silenciar', 'ปิดเสียง', '音を消す'],
  skip:     ['跳过', 'Skip', 'Passer', 'Saltar', 'ข้าม', 'スキップ'],
  language: ['语言', 'Language', 'Langue', 'Idioma', 'ภาษา', '言語'],
  still:    ['此设备以静态画面呈现，步骤完全相同', 'Shown as still pictures on this device. Every step is the same', 'Images fixes sur cet appareil, mêmes étapes', 'Imágenes fijas en este dispositivo, mismos pasos', 'อุปกรณ์นี้แสดงเป็นภาพนิ่ง ทุกขั้นตอนเหมือนเดิม', 'この端末では静止画で表示します。手順は同じです'],
  cardLine: ['在东湖，为你送一尾锦鲤远游', 'At East Lake I sent a koi on its way for you', 'Au lac de l’Est, une carpe est partie pour toi', 'En el lago del Este solté un koi por ti', 'ที่ทะเลสาบตงหู ฉันส่งปลาคาร์ปออกเดินทางเพื่อเธอ', '東湖で、あなたのために鯉を見送りました']
};

export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]]))]));

export function pickLocale(tag) {
  const t = String(tag || '').toLowerCase();
  return LOCALES.find(l => l.toLowerCase() === t) || LOCALES.find(l => l.split('-')[0] === t.split('-')[0]) || 'zh-Hans';
}
