// Every word in the frame of the site. Each row reads: 简体中文, English, Français, Español, ไทย, 日本語.
export const LOCALES = ['zh-Hans', 'en', 'fr', 'es', 'th', 'ja'];
export const LANGUAGES = ['简体中文', 'English', 'Français', 'Español', 'ไทย', '日本語'];

// Names used in menus, sub-menus and the contents page. Keyed by the ids in site.mjs.
const NAMES = {
  river: ["汉口江边","Hankou riverside","Rive de Hankou","Ribera de Hankou","ริมน้ำฮั่นโข่ว","漢口の川辺"],
  ferry: ["渡口","The old ferry","Le vieux bac","La vieja barca","เรือข้ามฟากลำเก่า","渡し舟"],
  tree: ['种一株青枫', 'Plant a maple', 'Planter un érable', 'Planta un arce', 'ปลูกต้นเมเปิล', '青もみじを植える'],
  cushion: ['静坐片刻', 'Sit awhile', 'S’asseoir un moment', 'Siéntate un rato', 'นั่งนิ่งสักครู่', 'しばし坐る'],
  street: ['昙华林', 'Tanhualin', 'Tanhualin', 'Tanhualin', 'ถานหัวหลิน', '曇華林'],
  lamps: ['点一盏灯', 'Light a lamp', 'Allumer une lampe', 'Enciende una lámpara', 'จุดไฟหนึ่งดวง', '灯りをひとつ'],
  muyu: ['木鱼', 'Wooden fish', 'Poisson de bois', 'Pez de madera', 'ปลาไม้', '木魚'],
  incense: ['一炷香', 'Incense', 'Encens', 'Incienso', 'ธูปหนึ่งดอก', 'お香'],
  breath: ['一呼一吸', 'Breathing', 'Respirer', 'Respirar', 'หายใจ', '呼吸'],
  pebbles: ['溪石', 'Stream pebbles', 'Galets du ruisseau', 'Piedras del arroyo', 'หินในลำธาร', '小川の石'],
  wheel: ['转经轮', 'Prayer wheel', 'Moulin à prières', 'Rueda de oración', 'กงล้อมนตรา', 'マニ車'],
  lantern: ['天灯', 'Sky lantern', 'Lanterne céleste', 'Farol volador', 'โคมลอย', '天灯'],
  lotus: ['观荷', 'Watch the lotus', 'Regarder le lotus', 'Mirar el loto', 'ชมดอกบัว', '蓮を眺める'],
  listen: ['听水', 'Listen to the water', 'Écouter l’eau', 'Escuchar el agua', 'ฟังเสียงน้ำ', '水音を聴く'],
  shore: ['拾一湖清', 'Clear water', 'L’eau claire', 'Agua clara', 'น้ำใส', '澄みわたる湖'],
  birds: ['雪中来客', 'Guests in the snow', 'Des invités dans la neige', 'Invitados en la nieve', 'แขกในหิมะ', '雪の日の客'],
  bells: ['檐下风铃', 'Bells under the eaves', 'Les cloches sous l’avant-toit', 'Campanas bajo el alero', 'กระดิ่งใต้ชายคา', '軒の風鐸'],
  blossom: ['一径花开', 'The path in bloom', 'Le chemin en fleurs', 'El camino en flor', 'ทางดอกไม้บาน', '花ひらく小径'],
  'coastline-cleanup': ['清净海岸山川', 'Clean a coastline', 'Nettoyer le rivage', 'Limpiar la costa', 'เก็บขยะชายฝั่ง', '海岸の清掃'],
  'litter-five': ['随手拾捡五件弃物', 'Pick up five pieces of litter', 'Ramasser cinq déchets', 'Recoger cinco residuos', 'เก็บขยะห้าชิ้น', 'ごみを五つ拾う'],
  'winter-birds': ['寒冬雪中施食', 'Feed the winter birds', 'Nourrir les oiseaux en hiver', 'Alimentar aves en invierno', 'ให้อาหารนกในฤดูหนาว', '冬の小鳥に餌をあげる'],
  'anonymous-blessing': ['匿名祈福回向', 'Anonymous blessing', 'Un vœu anonyme', 'Un deseo anónimo', 'คำอวยพรไม่ระบุชื่อ', '名もなき祈り'],
  today: ['首页', 'Home', 'Accueil', 'Inicio', 'หน้าแรก', 'ホーム'],
  map: ['善行地图', 'Map', 'Carte', 'Mapa', 'แผนที่', '地図'],
  wishes: ['心愿', 'Wishes', 'Vœux', 'Deseos', 'อธิษฐาน', '願い'],
  community: ['同行', 'Community', 'Communauté', 'Comunidad', 'ชุมชน', '交流'],
  profile: ['我的', 'Profile', 'Profil', 'Perfil', 'โปรไฟล์', 'マイページ'],
  lake: ['东湖', 'East Lake', 'Lac de l’Est', 'Lago del Este', 'ทะเลสาบตะวันออก', '東湖'],
  hill: ['磨山', 'Mo Hill', 'Mont Mo', 'Colina Mo', 'เขาโม่', '磨山'],
  temple: ['归元寺', 'Guiyuan Temple', 'Temple Guiyuan', 'Templo Guiyuan', 'วัดกุยหยวน', '帰元寺'],
  koi: ['与锦鲤相遇', 'Meet a koi', 'Rencontrer une carpe koï', 'Conocer a un koi', 'พบปลาคาร์ป', '錦鯉に会う'],
  bless: ['祈福', 'A blessing', 'Une bénédiction', 'Una bendición', 'ขอพร', '祈り'],
  card: ['心意卡', 'Make a card', 'Créer une carte', 'Crear una tarjeta', 'ทำการ์ด', 'カードを作る'],
  kindness: ['求一份善意', 'Ask for kindness', 'Demander du soutien', 'Pedir apoyo', 'ขอน้ำใจ', '助けを求める'],
  almanac: ['今日黄历', 'Lunar calendar', 'Calendrier lunaire', 'Calendario lunar', 'ปฏิทินจันทรคติ', '今日の旧暦'],
  lot: ['求灵签', 'Draw a lot', 'Tirer un billet', 'Sacar una suerte', 'เสี่ยงเซียมซี', 'おみくじ'],
  dream: ['周公解梦', 'Dream reflection', 'Souvenir de rêve', 'Recuerdo de un sueño', 'ทบทวนความฝัน', '夢の余韻'],
  bazi: ['求八字', 'Eight characters', 'Huit caractères', 'Ocho caracteres', 'อักษรแปดตัว', '四柱推命'],
  names: ['宝宝起名', 'Baby names', 'Prénoms', 'Nombres', 'ตั้งชื่อลูก', '名づけ'],
  symbols: ['占卜', 'Symbols', 'Symboles', 'Símbolos', 'สัญลักษณ์', '象徴'],
  stories: ['善意故事', 'Stories', 'Histoires', 'Historias', 'เรื่องราว', '物語'],
  send: ['送个祝福', 'Send a blessing', 'Envoyer un mot', 'Enviar unas palabras', 'ส่งคำอวยพร', '言葉を贈る'],
  together: ['一起静心', 'Quiet together', 'Au calme ensemble', 'En calma juntos', 'สงบใจด้วยกัน', '一緒に静かに'],
  cards: ['水上心笺', 'Cards over the water', 'Cartes sur l’eau', 'Tarjetas sobre el agua', 'การ์ดเหนือผืนน้ำ', '水の上の便り'],
  posts: ['我的心笺', 'My cards', 'Mes cartes', 'Mis tarjetas', 'การ์ดของฉัน', '私の便り'],
  album: ['我的足迹', 'My visits', 'Mes visites', 'Mis visitas', 'การเยือนของฉัน', '訪れた記録'],
  settings: ['声音与显示', 'Sound and display', 'Son et affichage', 'Sonido y pantalla', 'เสียงและการแสดงผล', '音と表示'],
  privacy: ['隐私设置', 'Privacy', 'Confidentialité', 'Privacidad', 'ความเป็นส่วนตัว', 'プライバシー'],
  account: ['账号', 'Account', 'Compte', 'Cuenta', 'บัญชี', 'アカウント']
};
const GROUPS = {
  heart: ['心意', 'For someone', 'Pour quelqu’un', 'Para alguien', 'เพื่อใครสักคน', '誰かのために'],
  reflect: ['静思', 'To reflect', 'Pour réfléchir', 'Para reflexionar', 'เพื่อทบทวน', '静かに考える'],
  quiet: ['片刻安静', 'Quiet moments', 'Moments calmes', 'Momentos de calma', 'ช่วงเวลาสงบ', '静かなひととき'],
  device: ['此设备', 'This device', 'Cet appareil', 'Este dispositivo', 'อุปกรณ์นี้', 'この端末'],
  account: ['我的账号', 'My account', 'Mon compte', 'Mi cuenta', 'บัญชีของฉัน', 'アカウント']
};
export const WORDS = {
  toFerry: ["走到渡口","Go down to the ferry","Descendre au bac","Bajar a la barca","ลงไปที่ท่าเรือ","渡し場へ"],
  rivers: ["江河","Rivers","Fleuves","Ríos","แม่น้ำ","川"],
  chosenWater: ["你选的水面","Water you chose","L’eau que vous avez choisie","El agua que elegiste","ผืนน้ำที่คุณเลือก","あなたが選んだ水辺"],
  asMap: ['地图', 'Map', 'Carte', 'Mapa', 'แผนที่', '地図'],
  asList: ['地点列表', 'Places', 'Lieux', 'Lugares', 'สถานที่', '場所一覧'],
  toWater: ['走到水边', 'Walk to the water', 'Aller au bord de l’eau', 'Ir hasta el agua', 'เดินไปริมน้ำ', '水辺へ'],
  toTable: ['走到石桌前', 'Walk up to the table', 'S’approcher de la table', 'Acercarse a la mesa', 'เดินไปที่โต๊ะหิน', '石の卓へ'],
  toEaves: ['走到檐下', 'Step under the eaves', 'Venir sous l’avant-toit', 'Ir bajo el alero', 'เดินไปใต้ชายคา', '軒の下へ'],
  toPath: ['走上小路', 'Step onto the path', 'Prendre le chemin', 'Entrar en el camino', 'เดินเข้าสู่ทาง', '小径へ'],
  virtual: ['虚拟体验', 'A virtual visit', 'Visite virtuelle', 'Visita virtual', 'การเยือนเสมือนจริง', 'バーチャル体験'],
  drawn: ['手绘示意图，非实际比例', 'Drawn by hand, not to scale', 'Dessin à la main, sans échelle', 'Dibujo a mano, sin escala', 'ภาพวาดด้วยมือ ไม่ตรงมาตราส่วน', '手描きの図。縮尺は実際と異なります'],
  river: ['长江', 'Yangtze', 'Yangtsé', 'Yangtsé', 'แม่น้ำแยงซี', '長江'],
  city: ['武汉', 'Wuhan', 'Wuhan', 'Wuhan', 'อู่ฮั่น', '武漢'],
  homeTitle: ['心安处，自有山水', 'A moment by the lake', 'Un moment au bord du lac', 'Un momento junto al lago', 'ช่วงเวลาริมทะเลสาบ', '心安らぐ、湖のほとり'],
  homeLine: ['听一段水声，或去远方做一件小善事。', 'Listen awhile, or find a place to do something kind.', 'Écoutez un instant, ou trouvez où faire un geste bienveillant.', 'Escucha un rato o busca un lugar para hacer algo amable.', 'ฟังเสียงน้ำสักครู่ หรือหาที่ทำสิ่งดี ๆ', 'しばし水音を聴く。どこかで小さな善いことをする。'],
  explore: ['探索善行地图', 'Explore the map', 'Explorer la carte', 'Explorar el mapa', 'สำรวจแผนที่', '地図を開く'],
  now: ['此刻可去', 'Open now', 'Ouvert', 'Abierto ahora', 'ไปได้ตอนนี้', '今行ける場所'],
  contents: ['目录', 'Contents', 'Sommaire', 'Índice', 'สารบัญ', '目次'],
  close: ['关闭', 'Close', 'Fermer', 'Cerrar', 'ปิด', '閉じる'],
  sound: ['听水声', 'Lake sound', 'Son du lac', 'Sonido del lago', 'เสียงทะเลสาบ', '湖の音'],
  language: ['语言', 'Language', 'Langue', 'Idioma', 'ภาษา', '言語'],
  all: ['全部', 'All', 'Tout', 'Todo', 'ทั้งหมด', 'すべて'],
  water: ['水域', 'Water', 'Eau', 'Agua', 'แหล่งน้ำ', '水辺'],
  hills: ['山林', 'Hills', 'Collines', 'Colinas', 'ภูเขา', '山林'],
  temples: ['寺院', 'Temples', 'Temples', 'Templos', 'วัด', '寺院'],
  streets: ['街巷', 'Streets', 'Rues', 'Calles', 'ถนน', '街並み'],
};
export const SETTING_WORDS = { water: 'water', hill: 'hills', temple: 'temples', street: 'streets', river: 'rivers' };

const at = l => Math.max(0, LOCALES.indexOf(l));
export const name = (id, l) => NAMES[id]?.[at(l)];
export const group = (id, l) => GROUPS[id]?.[at(l)];
export const say = (key, l) => WORDS[key][at(l)];
export function pickLocale(wanted) {
  const w = String(wanted || '').toLowerCase();
  if (w.startsWith('zh')) return 'zh-Hans';
  return LOCALES.find(l => l !== 'zh-Hans' && w.startsWith(l)) || 'en';
}
