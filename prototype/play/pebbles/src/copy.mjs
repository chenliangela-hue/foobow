// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title:    ['溪石', 'Stream pebbles', 'Galets du ruisseau', 'Piedras del arroyo', 'หินในลำธาร', '小川の石'],
  place:    ['秋天的溪涧', 'The autumn stream', 'Le ruisseau d’automne', 'El arroyo de otoño', 'ลำธารฤดูใบไม้ร่วง', '秋の渓流'],
  fish:     ['五块溪石', 'Five river stones', 'Cinq galets', 'Cinco piedras de río', 'หินแม่น้ำห้าก้อน', '五つの川石'],
  virtual:  ['想象中的小溪', 'An imagined stream', 'Un ruisseau imaginé', 'Un arroyo imaginado', 'ลำธารในจินตนาการ', '想像の小川'],
  invite:   ['枫叶红了，溪水绕着石头慢慢走', 'The maples are red, and the stream winds slowly round the stones', 'Les érables sont rouges et l’eau contourne doucement les pierres', 'Los arces están rojos y el agua rodea despacio las piedras', 'ใบเมเปิลแดงแล้ว สายน้ำค่อย ๆ ไหลอ้อมก้อนหิน', 'もみじが色づき、水は石をめぐってゆっくり流れます'],
  inviteHome: ['石头又回到溪里，等你来拿', 'The stones are back in the stream, waiting for your hand', 'Les pierres sont revenues dans l’eau et attendent votre main', 'Las piedras han vuelto al arroyo y esperan tu mano', 'ก้อนหินกลับลงลำธารแล้ว รอมือของคุณอยู่', '石は小川に戻って、あなたの手を待っています'],
  waking:   ['小溪正在醒来', 'The stream is waking', 'Le ruisseau s’éveille', 'El arroyo está despertando', 'ลำธารกำลังตื่น', '小川が目を覚ましています'],
  enter:    ['走到溪边', 'Walk to the stream', 'M’approcher du ruisseau', 'Acercarme al arroyo', 'เดินไปริมลำธาร', '小川のほとりへ'],
  lay:      ['放一块石头', 'Set a stone', 'Poser une pierre', 'Colocar una piedra', 'วางหินหนึ่งก้อน', '石をひとつ置く'],
  sink:     ['放进水里', 'Lay it in the water', 'La poser dans l’eau', 'Dejarla en el agua', 'วางลงในน้ำ', '水の中へ置く'],
  ready:    ['拿起一块石头，叠在大石上，或者放进水里', 'Pick up a stone. Set it on the big rock, or lay it in the water', 'Prenez une pierre. Posez-la sur le rocher, ou dans l’eau', 'Toma una piedra. Ponla sobre la roca grande o en el agua', 'หยิบหินสักก้อน วางบนหินใหญ่ หรือวางลงในน้ำ', '石をひとつ手に取って、大きな岩の上か、水の中へ'],
  stands:   ['石头晃一晃，自己找到了平衡', 'The stone rocks a little and finds its own balance', 'La pierre oscille un peu et trouve son équilibre', 'La piedra se mece un poco y encuentra su equilibrio', 'หินโยกเบา ๆ แล้วหาจุดสมดุลของมันเอง', '石は少し揺れて、自分で釣り合いを見つけます'],
  parts:    ['水绕着石头，换了一条路走', 'The water finds a new way round the stone', 'L’eau trouve un nouveau chemin autour de la pierre', 'El agua encuentra otro camino alrededor de la piedra', 'สายน้ำหาทางใหม่ไหลอ้อมก้อนหิน', '水は石をよけて、新しい道を見つけました'],
  near:     ['天色晚了，不用着急', 'Evening is coming. There is no hurry', 'Le soir vient. Rien ne presse', 'Cae la tarde. No hay prisa', 'เย็นแล้ว ไม่ต้องรีบ', '日が傾いてきました。急がなくて大丈夫'],
  rest:     ['还差最后一块石头。它会自己来', 'One last stone is missing. It will come by itself', 'Il manque une dernière pierre. Elle viendra toute seule', 'Falta una última piedra. Vendrá sola', 'ยังขาดหินก้อนสุดท้าย แล้วมันจะมาเอง', '最後の石がひとつ足りません。ひとりでにやって来ます'],
  wait:     ['等一等', 'Wait for it', 'L’attendre', 'Esperarla', 'รอสักครู่', '待ってみる'],
  wish:     ['愿你心里的石头，一块一块都能放下', 'May every stone you carry in your heart be gently set down', 'Puisses-tu déposer une à une les pierres de ton cœur', 'Que puedas dejar, una a una, las piedras del corazón', 'ขอให้หินในใจของเธอ ค่อย ๆ วางลงได้ทีละก้อน', '心にある石を、ひとつずつおろせますように'],
  gone:     ['最后一块石头，是月亮', 'The last stone was the moon', 'La dernière pierre, c’était la lune', 'La última piedra era la luna', 'หินก้อนสุดท้ายคือดวงจันทร์', '最後の石は、月でした'],
  goneNote: ['天亮以前，石头会自己回到溪里', 'Before dawn the stones will go back to the stream', 'Avant l’aube, les pierres retourneront au ruisseau', 'Antes del alba, las piedras volverán al arroyo', 'ก่อนรุ่งสาง ก้อนหินจะกลับลงลำธารเอง', '夜明け前に、石は小川へ帰ります'],
  paused:   ['溪水停在这一刻', 'The stream is holding still', 'Le ruisseau reste immobile', 'El arroyo está en calma', 'ลำธารหยุดอยู่ในช่วงเวลานี้', '小川はこのまま止まっています'],
  sound:    ['听溪水的声音', 'Hear the stream', 'Écouter le ruisseau', 'Oír el arroyo', 'ฟังเสียงลำธาร', '小川の音を聴く'],
  map:      ['返回', 'Go back', 'Retour', 'Volver', 'กลับ', '戻る'],
  cardLine: ['在想象中的溪边，我放好了几块石头，月亮也来了', 'By an imagined stream I set down a few stones, and the moon came too', 'Au bord d’un ruisseau imaginé, j’ai posé quelques pierres et la lune est venue aussi', 'Junto a un arroyo imaginado dejé unas piedras, y la luna también vino', 'ริมลำธารแห่งจินตนาการ ฉันวางหินไว้สองสามก้อน แล้วดวงจันทร์ก็มาด้วย', '想像の小川のほとりに石をいくつか置くと、月もやって来ました']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...LAKE[l], ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])) }]));
