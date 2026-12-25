// Every word in the frame of the site. Each row reads: 简体中文, English, Français, Español, ไทย, 日本語.
export const LOCALES = ['zh-Hans', 'en', 'fr', 'es', 'th', 'ja'];
export const LANGUAGES = ['简体中文', 'English', 'Français', 'Español', 'ไทย', '日本語'];

// Names used in menus, sub-menus and the contents page. Keyed by the ids in site.mjs.
const NAMES = {
  today: ['首页', 'Home', 'Accueil', 'Inicio', 'หน้าแรก', 'ホーム'],
  map: ['善行地图', 'Map', 'Carte', 'Mapa', 'แผนที่', '地図'],
  wishes: ['心愿', 'Wishes', 'Vœux', 'Deseos', 'อธิษฐาน', '願い'],
  community: ['同行', 'Community', 'Communauté', 'Comunidad', 'ชุมชน', '交流'],
  profile: ['我的', 'Profile', 'Profil', 'Perfil', 'โปรไฟล์', 'マイページ'],
  lake: ['东湖', 'East Lake', 'Lac de l’Est', 'Lago del Este', 'ทะเลสาบตะวันออก', '東湖'],
  hill: ['磨山', 'Mo Hill', 'Mont Mo', 'Colina Mo', 'เขาโม่', '磨山'],
  temple: ['归元寺', 'Guiyuan Temple', 'Temple Guiyuan', 'Templo Guiyuan', 'วัดกุยหยวน', '帰元寺'],
  koi: ['与锦鲤相遇', 'Meet a koi', 'Rencontrer une carpe koï', 'Conocer a un koi', 'พบปลาคาร์ป', '錦鯉に会う'],
  lotus: ['观荷', 'Watch the lotus', 'Regarder le lotus', 'Mirar el loto', 'ชมดอกบัว', '蓮を眺める'],
  listen: ['听水', 'Listen to the water', 'Écouter l’eau', 'Escuchar el agua', 'ฟังเสียงน้ำ', '水音を聴く'],
  tree: ['种一棵树', 'Plant a tree', 'Planter un arbre', 'Plantar un árbol', 'ปลูกต้นไม้', '木を植える'],
  cushion: ['静坐', 'Sit in silence', 'S’asseoir en silence', 'Sentarse en silencio', 'นั่งสงบ', '静かに座る'],
  bless: ['祈福', 'A blessing', 'Une bénédiction', 'Una bendición', 'ขอพร', '祈り'],
  kindness: ['求一份善意', 'Ask for kindness', 'Demander du soutien', 'Pedir apoyo', 'ขอน้ำใจ', '助けを求める'],
  card: ['心意卡', 'Make a card', 'Créer une carte', 'Crear una tarjeta', 'ทำการ์ด', 'カードを作る'],
  almanac: ['今日黄历', 'Lunar calendar', 'Calendrier lunaire', 'Calendario lunar', 'ปฏิทินจันทรคติ', '今日の旧暦'],
  lot: ['求灵签', 'Draw a lot', 'Tirer un billet', 'Sacar una suerte', 'เสี่ยงเซียมซี', 'おみくじ'],
  dream: ['周公解梦', 'Dream reflection', 'Souvenir de rêve', 'Recuerdo de un sueño', 'ทบทวนความฝัน', '夢の余韻'],
  bazi: ['求八字', 'Eight characters', 'Huit caractères', 'Ocho caracteres', 'อักษรแปดตัว', '四柱推命'],
  names: ['宝宝起名', 'Baby names', 'Prénoms', 'Nombres', 'ตั้งชื่อลูก', '名づけ'],
  symbols: ['占卜', 'Symbols', 'Symboles', 'Símbolos', 'สัญลักษณ์', '象徴'],
  muyu: ['木鱼', 'Wooden fish', 'Poisson de bois', 'Pez de madera', 'ปลาไม้', '木魚'],
  incense: ['一炷香', 'Incense', 'Encens', 'Incienso', 'ธูปหนึ่งดอก', 'お香'],
  breath: ['一呼一吸', 'Breathing', 'Respirer', 'Respirar', 'หายใจ', '呼吸'],
  pebbles: ['溪石', 'Stream pebbles', 'Galets du ruisseau', 'Piedras del arroyo', 'หินในลำธาร', '小川の石'],
  wheel: ['转经轮', 'Prayer wheel', 'Moulin à prières', 'Rueda de oración', 'กงล้อมนตรา', 'マニ車'],
  lantern: ['天灯', 'Sky lantern', 'Lanterne céleste', 'Farol volador', 'โคมลอย', '天灯'],
  stories: ['善意故事', 'Stories', 'Histoires', 'Historias', 'เรื่องราว', '物語'],
  send: ['送个祝福', 'Send a kind word', 'Envoyer un mot', 'Enviar unas palabras', 'ส่งคำอวยพร', '言葉を贈る'],
  together: ['一起做', 'Do it together', 'Agir ensemble', 'Hacerlo juntos', 'ทำด้วยกัน', '一緒に'],
  standings: ['参与榜', 'Participation', 'Participation', 'Participación', 'การมีส่วนร่วม', '参加の記録'],
  album: ['我的足迹', 'My visits', 'Mes visites', 'Mis visitas', 'การเยือนของฉัน', '訪れた記録'],
  settings: ['声音与显示', 'Sound and display', 'Son et affichage', 'Sonido y pantalla', 'เสียงและการแสดงผล', '音と表示'],
  privacy: ['隐私设置', 'Privacy', 'Confidentialité', 'Privacidad', 'ความเป็นส่วนตัว', 'プライバシー'],
  seeds: ['种子与装扮', 'Seeds and styles', 'Graines et styles', 'Semillas y estilos', 'เมล็ดและสไตล์', '種と装い'],
  posts: ['我的发布', 'My posts', 'Mes publications', 'Mis publicaciones', 'โพสต์ของฉัน', '自分の投稿']
};
const GROUPS = {
  heart: ['心意', 'For someone', 'Pour quelqu’un', 'Para alguien', 'เพื่อใครสักคน', '誰かのために'],
  reflect: ['静思', 'To reflect', 'Pour réfléchir', 'Para reflexionar', 'เพื่อทบทวน', '静かに考える'],
  quiet: ['片刻安静', 'Quiet moments', 'Moments calmes', 'Momentos de calma', 'ช่วงเวลาสงบ', '静かなひととき'],
  device: ['此设备', 'This device', 'Cet appareil', 'Este dispositivo', 'อุปกรณ์นี้', 'この端末'],
  account: ['我的账号', 'My account', 'Mon compte', 'Mi cuenta', 'บัญชีของฉัน', 'アカウント']
};
export const WORDS = {
  skip: ['跳到正文', 'Skip to content', 'Aller au contenu', 'Ir al contenido', 'ข้ามไปยังเนื้อหา', '本文へ'],
  contents: ['目录', 'Contents', 'Sommaire', 'Índice', 'สารบัญ', '目次'],
  close: ['关闭', 'Close', 'Fermer', 'Cerrar', 'ปิด', '閉じる'],
  sound: ['听水声', 'Lake sound', 'Son du lac', 'Sonido del lago', 'เสียงทะเลสาบ', '湖の音'],
  language: ['语言', 'Language', 'Langue', 'Idioma', 'ภาษา', '言語'],
  back: ['返回', 'Back to', 'Retour :', 'Volver a', 'กลับไป', '戻る：'],
  homeTitle: ['心安处，自有山水', 'A moment by the lake', 'Un moment au bord du lac', 'Un momento junto al lago', 'ช่วงเวลาริมทะเลสาบ', '心安らぐ、湖のほとり'],
  homeLine: ['听一段水声，或去远方做一件小善事。', 'Listen awhile, or find a place to do something kind.', 'Écoutez un instant, ou trouvez où faire un geste bienveillant.', 'Escucha un rato o busca un lugar para hacer algo amable.', 'ฟังเสียงน้ำสักครู่ หรือหาที่ทำสิ่งดี ๆ', 'しばし水音を聴く。どこかで小さな善いことをする。'],
  explore: ['探索善行地图', 'Explore the map', 'Explorer la carte', 'Explorar el mapa', 'สำรวจแผนที่', '地図を開く'],
  now: ['此刻可去', 'Open now', 'Ouvert', 'Abierto ahora', 'ไปได้ตอนนี้', '今行ける場所'],
  asMap: ['地图', 'Map', 'Carte', 'Mapa', 'แผนที่', '地図'],
  asList: ['地点列表', 'Places', 'Lieux', 'Lugares', 'สถานที่', '場所一覧'],
  all: ['全部', 'All', 'Tout', 'Todo', 'ทั้งหมด', 'すべて'],
  water: ['水域', 'Water', 'Eau', 'Agua', 'แหล่งน้ำ', '水辺'],
  hills: ['山林', 'Hills', 'Collines', 'Colinas', 'ภูเขา', '山林'],
  temples: ['寺院', 'Temples', 'Temples', 'Templos', 'วัด', '寺院'],
  fits: ['此地适合', 'What you can do here', 'À faire ici', 'Qué hacer aquí', 'ทำอะไรได้ที่นี่', 'ここでできること'],
  preparing: ['这里还在准备中，先去东湖走走吧。', 'This place is still being prepared. East Lake is open.', 'Ce lieu est en préparation. Le lac de l’Est est ouvert.', 'Este lugar se está preparando. El lago del Este está abierto.', 'ที่นี่ยังอยู่ระหว่างเตรียมการ ทะเลสาบตะวันออกเปิดแล้ว', 'ここは準備中です。東湖へどうぞ。'],
  virtual: ['虚拟体验', 'A virtual visit', 'Visite virtuelle', 'Visita virtual', 'การเยือนเสมือนจริง', 'バーチャル体験'],
  drawn: ['手绘示意图，非实际比例', 'Drawn by hand, not to scale', 'Dessin à la main, sans échelle', 'Dibujo a mano, sin escala', 'ภาพวาดด้วยมือ ไม่ตรงมาตราส่วน', '手描きの図。縮尺は実際と異なります'],
  river: ['长江', 'Yangtze', 'Yangtsé', 'Yangtsé', 'แม่น้ำแยงซี', '長江'],
  city: ['武汉', 'Wuhan', 'Wuhan', 'Wuhan', 'อู่ฮั่น', '武漢'],
  lampTitle: ['为谁点一盏灯', 'Light a lamp for someone', 'Allumer une lampe pour quelqu’un', 'Enciende una lámpara por alguien', 'จุดตะเกียงให้ใครสักคน', '誰かのために灯りをともす'],
  lampHint: ['愿你…', 'May you…', 'Que tu…', 'Que tú…', 'ขอให้คุณ…', 'あなたが…'],
  lampLight: ['点亮心灯', 'Light the lamp', 'Allumer la lampe', 'Encender la lámpara', 'จุดตะเกียง', '灯りをともす'],
  lampLit: ['灯亮了。', 'The lamp is lit.', 'La lampe est allumée.', 'La lámpara está encendida.', 'ตะเกียงสว่างแล้ว', '灯りがともりました。'],
  lampOut: ['轻轻熄灯', 'Let it rest', 'La laisser reposer', 'Dejarla descansar', 'ดับตะเกียงเบา ๆ', 'そっと消す'],
  thought: ['写下此刻所想', 'Write what is on your mind', 'Écrivez ce qui vous vient', 'Escribe lo que piensas', 'เขียนสิ่งที่อยู่ในใจ', '今思うことを書く'],
  storiesLine: ['福报编辑部 · 原创小故事', 'Short original stories from the Foobow editors', 'Petits récits originaux de la rédaction de Foobow', 'Relatos originales de la redacción de Foobow', 'เรื่องสั้นจากทีมบรรณาธิการ Foobow', '福報編集部のオリジナル短編'],
  nextStory: ['下一篇', 'Next story', 'Histoire suivante', 'Siguiente historia', 'เรื่องถัดไป', '次の物語'],
  onlyHere: ['仅保存在此浏览器', 'Saved only in this browser', 'Enregistré seulement dans ce navigateur', 'Guardado solo en este navegador', 'บันทึกในเบราว์เซอร์นี้เท่านั้น', 'このブラウザにのみ保存'],
  noVisits: ['还没有留下足迹。去地图看看吧。', 'No visits kept yet. The map is a good place to start.', 'Aucune visite gardée. Commencez par la carte.', 'Aún no hay visitas. Empieza por el mapa.', 'ยังไม่มีการเยือน เริ่มจากแผนที่ได้เลย', 'まだ記録はありません。地図から始めましょう。'],
  again: ['再去湖边', 'Go again', 'Y retourner', 'Volver a ir', 'ไปอีกครั้ง', 'もう一度行く'],
  remove: ['移除', 'Remove', 'Retirer', 'Quitar', 'ลบออก', '削除'],
  removed: ['已移除。', 'Removed.', 'Retirée.', 'Quitada.', 'ลบแล้ว', '削除しました。'],
  light: ['外观', 'Appearance', 'Apparence', 'Apariencia', 'ธีม', '外観'],
  system: ['跟随系统', 'System', 'Système', 'Sistema', 'ตามระบบ', 'システム'],
  day: ['白天', 'Day', 'Jour', 'Día', 'กลางวัน', '昼'],
  night: ['夜晚', 'Night', 'Nuit', 'Noche', 'กลางคืน', '夜'],
  text: ['文字大小', 'Text size', 'Taille du texte', 'Tamaño del texto', 'ขนาดตัวอักษร', '文字の大きさ'],
  regular: ['标准', 'Regular', 'Normale', 'Normal', 'ปกติ', '標準'],
  large: ['大号', 'Large', 'Grande', 'Grande', 'ใหญ่', '大きめ'],
  motion: ['动态效果', 'Motion', 'Animations', 'Movimiento', 'การเคลื่อนไหว', '動き'],
  gentle: ['柔和', 'Gentle', 'Douces', 'Suave', 'นุ่มนวล', 'おだやか'],
  none: ['静止', 'Still', 'Aucune', 'Sin movimiento', 'หยุดนิ่ง', 'なし'],
  privacyLine: ['不登录也能完整体验。以下内容只留在这台设备上。', 'You can do everything without signing in. These things stay on this device.', 'Tout est accessible sans connexion. Ceci reste sur cet appareil.', 'Puedes hacerlo todo sin iniciar sesión. Esto se queda en este dispositivo.', 'ใช้งานได้ทั้งหมดโดยไม่ต้องเข้าสู่ระบบ สิ่งเหล่านี้อยู่ในอุปกรณ์นี้เท่านั้น', 'ログインせずにすべて体験できます。次の内容はこの端末にのみ残ります。'],
  keepsVisits: ['你选择保存的足迹：地点、活动和日期', 'Visits you chose to keep: the place, the activity and the date', 'Les visites que vous gardez : lieu, activité et date', 'Las visitas que guardas: lugar, actividad y fecha', 'การเยือนที่คุณเลือกเก็บ: สถานที่ กิจกรรม และวันที่', '保存した記録：場所、活動、日付'],
  keepsChoices: ['语言、外观、文字大小和动态效果', 'Your language, appearance, text size and motion', 'Langue, apparence, taille du texte et animations', 'Idioma, apariencia, tamaño del texto y movimiento', 'ภาษา ธีม ขนาดตัวอักษร และการเคลื่อนไหว', '言語、外観、文字の大きさ、動き'],
  keepsNot: ['心愿里写下的文字从不保存，离开即清除', 'Words written in Wishes are never kept. They clear when you leave', 'Les mots écrits dans Vœux ne sont jamais gardés', 'Lo que escribes en Deseos nunca se guarda', 'ข้อความในหน้าอธิษฐานไม่ถูกบันทึก และหายไปเมื่อออก', '「願い」に書いた言葉は保存されず、離れると消えます'],
  forget: ['清除这台设备上的足迹', 'Clear visits from this device', 'Effacer les visites de cet appareil', 'Borrar las visitas de este dispositivo', 'ล้างการเยือนจากอุปกรณ์นี้', 'この端末の記録を消す'],
  sure: ['确定清除？此操作无法撤销', 'Clear them? This cannot be undone', 'Effacer ? C’est irréversible', '¿Borrar? No se puede deshacer', 'ล้างหรือไม่ ย้อนกลับไม่ได้', '消しますか？元に戻せません'],
  forgotten: ['已清除。', 'Cleared.', 'Effacé.', 'Borrado.', 'ล้างแล้ว', '消しました。']
};
export const SETTING_WORDS = { water: 'water', hill: 'hills', temple: 'temples' };

const at = l => Math.max(0, LOCALES.indexOf(l));
export const name = (id, l) => NAMES[id]?.[at(l)];
export const group = (id, l) => GROUPS[id]?.[at(l)];
export const say = (key, l) => WORDS[key][at(l)];
export function pickLocale(wanted) {
  const w = String(wanted || '').toLowerCase();
  if (w.startsWith('zh')) return 'zh-Hans';
  return LOCALES.find(l => l !== 'zh-Hans' && w.startsWith(l)) || 'en';
}
