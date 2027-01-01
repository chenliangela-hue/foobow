// Draw a lot, in six languages. Each lot: its name | the couplet in this language, two lines | a question to take along.
// The translations and questions were written for Foobow. Nothing here promises luck or warns of harm.
const lots = text => text.trim().split('\n').map(row => { const [name, a, b, ask] = row.split('|'); return { name, lines: [a, b], ask }; });
export const WORDS = {
  'zh-Hans': {
    title: '求灵签', intro: '筒里有十二支竹签，每一支是一句古诗。没有上签，也没有下签。', shake: '摇一摇签筒', again: '再求一签', back: '放回签筒',
    hint: '拿起签筒，轻轻摇。也可以按按钮。', almost: '有一支快出来了…', tube: '签筒', got: '你求到的签', think: '带走一问', line: '写一句此刻的心里话', own: '可以不写。只有你看得见，离开就消失。',
    source: '诗与出处', note: '诗句出自陶渊明和唐代诗人，按维基文库的文本核对。求签原是寺庙里的老习俗，这里只借它的样子，不占卜，也不预测吉凶。',
    poets: { 'wang-wei': '唐 · 王维', 'du-fu': '唐 · 杜甫', 'meng-haoran': '唐 · 孟浩然', 'chang-jian': '唐 · 常建', 'wang-wan': '唐 · 王湾', 'liu-changqing': '唐 · 刘长卿', 'tao-yuanming': '东晋 · 陶渊明', 'jia-dao': '唐 · 贾岛' },
    lots: lots(`
松间月|||有什么事，可以放到明天，让今晚安静一点？
桂花落|||上一次听见很轻的声音，是什么时候？
看云起|||如果路暂时到了尽头，你想在哪里坐一坐？
夜来雨|||谁曾经悄悄帮过你，没有说出口？
月近人|||远方有谁，此刻也许看着同一个月亮？
花木深|||哪条小路，你想慢慢再走一遍？
一帆悬|||什么事正顺着风，只要不去拦它？
夜归人|||今晚，你想为谁留一盏灯？
见南山|||手上做着小事的时候，你抬头看见过什么？
照青苔|||今天有哪一小块光，别人可能没有注意到？
竹里月|||没有人看见的时候，什么仍然陪着你？
云深处|||有什么答案，可以先让它留在云里？`)
  },
  en: {
    title: 'Draw a lot', intro: 'Twelve bamboo lots stand in the tube, and each one is a line of old poetry. None is good, none is bad.', shake: 'Shake the tube', again: 'Draw another', back: 'Put it back',
    hint: 'Take the tube and shake it gently, or press the button.', almost: 'One of them is on its way…', tube: 'The tube of lots', got: 'Your lot', think: 'A question to take along', line: 'A line of your own', own: 'Optional. Only you can see it, and leaving clears it.',
    source: 'The poems and where they come from', note: 'The lines are by Tao Yuanming and poets of the Tang dynasty, checked against the texts on Chinese Wikisource. The English is ours. Drawing lots is an old temple custom. We borrow only its shape: nothing here tells the future.',
    poets: { 'wang-wei': 'Wang Wei, 8th century', 'du-fu': 'Du Fu, 8th century', 'meng-haoran': 'Meng Haoran, 8th century', 'chang-jian': 'Chang Jian, 8th century', 'wang-wan': 'Wang Wan, 8th century', 'liu-changqing': 'Liu Changqing, 8th century', 'tao-yuanming': 'Tao Yuanming, 5th century', 'jia-dao': 'Jia Dao, 9th century' },
    lots: lots(`
Moon through the pines|A bright moon shines between the pines,|a clear spring runs over the stones.|What could wait until tomorrow, so that tonight is quieter?
Falling osmanthus|People at rest, osmanthus blossoms fall.|The night is still, the spring hills empty.|When did you last hear a very small sound?
Watching clouds rise|I walk to where the water ends,|and sit to watch the clouds rise.|If the path stops for a while, where would you like to sit?
Rain in the night|It slips in with the wind, by night,|and waters all things without a sound.|Who once helped you quietly and never mentioned it?
The moon comes close|The plain is wide, the sky meets the trees.|The river is clear, the moon comes close.|Who, far away, may be looking at the same moon?
Deep among flowers|A winding path leads somewhere hidden,|to a quiet room deep among flowers.|Which small road would you like to walk again, slowly?
One high sail|The tide is full, the banks are far apart.|The wind is fair, one sail hangs high.|What is already going well, if you simply let it?
Coming home in snow|At the wooden gate a dog barks:|through wind and snow, someone comes home.|For whom would you leave a light on tonight?
The southern mountain|Picking chrysanthemums by the east fence,|at ease, I see the southern mountain.|What have you seen by looking up from a small task?
Light on the moss|Late light comes back into the deep wood|and shines once more upon the moss.|Which small patch of light did others perhaps miss today?
Moon in the bamboo|Deep in the grove, where no one knows,|the bright moon comes and shines on me.|What keeps you company when nobody sees?
Deep in the clouds|He is somewhere on this mountain.|The clouds are deep, no one knows where.|Which answer may stay in the clouds a little longer?`)
  },
  fr: {
    title: 'Tirer un billet', intro: 'Douze lamelles de bambou attendent dans l’étui, chacune porte un vers ancien. Aucune n’est bonne ni mauvaise.', shake: 'Secouer l’étui', again: 'En tirer une autre', back: 'La remettre',
    hint: 'Prenez l’étui et secouez-le doucement, ou touchez le bouton.', almost: 'L’une d’elles arrive…', tube: 'L’étui de bambou', got: 'Votre billet', think: 'Une question à emporter', line: 'Une ligne à vous', own: 'Facultatif. Personne d’autre ne la voit, et elle s’efface en partant.',
    source: 'Les poèmes et leur origine', note: 'Les vers sont de Tao Yuanming et de poètes de la dynastie Tang, comparés aux textes de Wikisource en chinois. La traduction est de nous. Tirer un billet est une vieille coutume des temples. Nous n’en gardons que la forme : rien ici ne prédit l’avenir.',
    poets: { 'wang-wei': 'Wang Wei, VIIIe siècle', 'du-fu': 'Du Fu, VIIIe siècle', 'meng-haoran': 'Meng Haoran, VIIIe siècle', 'chang-jian': 'Chang Jian, VIIIe siècle', 'wang-wan': 'Wang Wan, VIIIe siècle', 'liu-changqing': 'Liu Changqing, VIIIe siècle', 'tao-yuanming': 'Tao Yuanming, Ve siècle', 'jia-dao': 'Jia Dao, IXe siècle' },
    lots: lots(`
Lune entre les pins|La lune claire brille entre les pins,|la source limpide court sur les pierres.|Qu’est-ce qui peut attendre demain, pour une soirée plus calme ?
Fleurs d’osmanthe|On se repose, les fleurs d’osmanthe tombent.|Nuit calme, montagne vide au printemps.|Quand avez-vous entendu un tout petit bruit pour la dernière fois ?
Voir monter les nuages|Je marche jusqu’où l’eau finit|et m’assieds pour voir monter les nuages.|Si le chemin s’arrête un moment, où aimeriez-vous vous asseoir ?
Pluie de nuit|Avec le vent, elle se glisse dans la nuit|et mouille toute chose, sans bruit.|Qui vous a aidé sans rien en dire ?
La lune toute proche|Plaine immense, le ciel touche les arbres.|Fleuve clair, la lune vient tout près.|Qui, au loin, regarde peut-être la même lune ?
Parmi les fleurs|Un sentier tourne vers un lieu caché,|une chambre calme au fond des fleurs.|Quel petit chemin aimeriez-vous refaire, lentement ?
Une seule voile|Marée haute, les rives sont loin.|Bon vent, une voile se dresse.|Qu’est-ce qui va déjà bien, si on le laisse aller ?
Retour sous la neige|À la porte de bois, un chien aboie :|dans le vent et la neige, quelqu’un rentre.|Pour qui laisseriez-vous une lampe allumée ce soir ?
La montagne du sud|Je cueille des chrysanthèmes près de la haie|et, sans hâte, je vois la montagne du sud.|Qu’avez-vous vu en levant les yeux d’une petite tâche ?
Lumière sur la mousse|La lumière du soir revient dans la forêt|et brille encore sur la mousse.|Quel petit coin de lumière les autres ont-ils peut-être manqué ?
Lune dans les bambous|Au fond du bois, nul ne le sait,|la lune claire vient m’éclairer.|Qu’est-ce qui vous tient compagnie quand personne ne voit ?
Au fond des nuages|Il est quelque part sur cette montagne.|Nuages profonds, nul ne sait où.|Quelle réponse peut rester encore un peu dans les nuages ?`)
  },
  es: {
    title: 'Sacar una suerte', intro: 'Doce tablillas de bambú esperan en el tubo, y cada una es un verso antiguo. Ninguna es buena ni mala.', shake: 'Agitar el tubo', again: 'Sacar otra', back: 'Devolverla',
    hint: 'Toma el tubo y agítalo con suavidad, o pulsa el botón.', almost: 'Una de ellas ya viene…', tube: 'El tubo de bambú', got: 'Tu tablilla', think: 'Una pregunta para llevar', line: 'Una línea tuya', own: 'Opcional. Solo la ves tú, y se borra al salir.',
    source: 'Los poemas y su origen', note: 'Los versos son de Tao Yuanming y de poetas de la dinastía Tang, comparados con los textos de Wikisource en chino. La traducción es nuestra. Sacar suertes es una vieja costumbre de los templos. Solo tomamos su forma: nada aquí adivina el futuro.',
    poets: { 'wang-wei': 'Wang Wei, siglo VIII', 'du-fu': 'Du Fu, siglo VIII', 'meng-haoran': 'Meng Haoran, siglo VIII', 'chang-jian': 'Chang Jian, siglo VIII', 'wang-wan': 'Wang Wan, siglo VIII', 'liu-changqing': 'Liu Changqing, siglo VIII', 'tao-yuanming': 'Tao Yuanming, siglo V', 'jia-dao': 'Jia Dao, siglo IX' },
    lots: lots(`
Luna entre los pinos|La luna clara brilla entre los pinos,|el manantial corre sobre las piedras.|¿Qué puede esperar a mañana, para una noche más tranquila?
Caen flores de osmanto|La gente descansa, caen flores de osmanto.|Noche en calma, montes vacíos en primavera.|¿Cuándo oíste por última vez un sonido muy pequeño?
Ver subir las nubes|Camino hasta donde acaba el agua|y me siento a ver subir las nubes.|Si el camino se detiene un rato, ¿dónde te gustaría sentarte?
Lluvia en la noche|Entra con el viento, de noche,|y todo lo riega sin un ruido.|¿Quién te ayudó en silencio, sin mencionarlo nunca?
La luna se acerca|Llanura inmensa, el cielo toca los árboles.|Río claro, la luna se acerca.|¿Quién, lejos, estará mirando la misma luna?
Entre las flores|Un sendero sinuoso lleva a un lugar oculto,|a un cuarto sereno entre las flores.|¿Qué caminito te gustaría volver a andar, despacio?
Una vela en alto|Marea llena, las orillas quedan lejos.|Buen viento, una sola vela en alto.|¿Qué va ya bien, si simplemente lo dejas ir?
Volver bajo la nieve|En la puerta de madera ladra un perro:|entre viento y nieve, alguien vuelve a casa.|¿Para quién dejarías una luz encendida esta noche?
La montaña del sur|Recojo crisantemos junto a la cerca|y, sin prisa, veo la montaña del sur.|¿Qué has visto al levantar la vista de una tarea pequeña?
Luz sobre el musgo|La última luz vuelve al bosque profundo|y brilla otra vez sobre el musgo.|¿Qué rinconcito de luz quizá no vieron los demás hoy?
Luna en el bambú|En lo hondo del bosque, nadie lo sabe,|la luna clara viene a alumbrarme.|¿Qué te acompaña cuando nadie te ve?
En lo hondo de las nubes|Está en algún lugar de esta montaña.|Nubes tan hondas que nadie sabe dónde.|¿Qué respuesta puede quedarse un poco más en las nubes?`)
  },
  th: {
    title: 'เสี่ยงเซียมซี', intro: 'ในกระบอกมีไม้ไผ่สิบสองซี่ แต่ละซี่คือบทกวีโบราณหนึ่งบท ไม่มีใบไหนดีหรือร้าย', shake: 'เขย่ากระบอก', again: 'เสี่ยงอีกครั้ง', back: 'เก็บกลับเข้ากระบอก',
    hint: 'จับกระบอกแล้วเขย่าเบา ๆ หรือกดปุ่มก็ได้', almost: 'มีซี่หนึ่งกำลังจะออกมา…', tube: 'กระบอกเซียมซี', got: 'ใบที่คุณได้', think: 'คำถามติดตัวไป', line: 'เขียนหนึ่งบรรทัดของคุณ', own: 'ไม่เขียนก็ได้ มีเพียงคุณที่เห็น ออกจากหน้านี้แล้วจะหายไป',
    source: 'บทกวีและที่มา', note: 'บทกวีเป็นของเถายวนหมิงและกวีสมัยราชวงศ์ถัง ตรวจเทียบกับวิกิซอร์ซภาษาจีน คำแปลเป็นของเรา การเสี่ยงเซียมซีเป็นธรรมเนียมเก่าแก่ของวัด เรายืมมาเพียงรูปแบบ ไม่มีการทำนายอนาคต',
    poets: { 'wang-wei': 'หวังเหวย ศตวรรษที่ 8', 'du-fu': 'ตู้ฝู่ ศตวรรษที่ 8', 'meng-haoran': 'เมิ่งฮ่าวหราน ศตวรรษที่ 8', 'chang-jian': 'ฉางเจี้ยน ศตวรรษที่ 8', 'wang-wan': 'หวังวาน ศตวรรษที่ 8', 'liu-changqing': 'หลิวฉางชิง ศตวรรษที่ 8', 'tao-yuanming': 'เถายวนหมิง ศตวรรษที่ 5', 'jia-dao': 'เจี่ยต่าว ศตวรรษที่ 9' },
    lots: lots(`
จันทร์กลางหมู่สน|จันทร์กระจ่างส่องลอดหมู่สน|ธารใสไหลผ่านเหนือก้อนหิน|เรื่องใดรอถึงพรุ่งนี้ได้ เพื่อให้คืนนี้สงบขึ้น
ดอกหอมหมื่นลี้ร่วง|ผู้คนพักผ่อน ดอกหอมหมื่นลี้ร่วง|ราตรีเงียบ ขุนเขาวสันต์ว่างเปล่า|ครั้งสุดท้ายที่ได้ยินเสียงเบามาก ๆ คือเมื่อไร
นั่งดูเมฆลอยขึ้น|เดินไปจนสุดปลายสายน้ำ|แล้วนั่งดูเมฆค่อย ๆ ลอยขึ้น|ถ้าทางหยุดลงชั่วครู่ คุณอยากนั่งพักที่ไหน
ฝนยามค่ำ|แทรกมากับลมในยามค่ำคืน|ชโลมสรรพสิ่งอย่างไร้เสียง|ใครเคยช่วยคุณเงียบ ๆ โดยไม่เคยเอ่ยถึง
จันทร์มาใกล้|ทุ่งกว้าง ฟ้าโน้มลงจรดยอดไม้|น้ำใส จันทร์เข้ามาใกล้ผู้คน|ใครที่อยู่ไกล อาจกำลังมองจันทร์ดวงเดียวกัน
ลึกในหมู่ดอกไม้|ทางคดเคี้ยวพาไปสู่ที่ลับตา|ห้องสงบอยู่ลึกในหมู่ดอกไม้|ทางเล็ก ๆ สายไหนที่คุณอยากเดินช้า ๆ อีกครั้ง
ใบเรือเดียว|น้ำเต็มฝั่ง สองฟากห่างไกล|ลมเป็นใจ ใบเรือเดียวชูสูง|อะไรที่กำลังไปได้ดี ถ้าเพียงปล่อยให้มันไป
กลับบ้านกลางหิมะ|ที่ประตูไม้ เสียงสุนัขเห่า|กลางลมหิมะ มีคนกลับบ้าน|คืนนี้คุณอยากเปิดไฟไว้รอใคร
ภูเขาทางใต้|เก็บเบญจมาศริมรั้วตะวันออก|สบายใจ แลเห็นภูเขาทางใต้|เมื่อเงยหน้าจากงานเล็ก ๆ คุณเคยเห็นอะไร
แสงบนมอส|แสงยามเย็นย้อนเข้าสู่ป่าลึก|ส่องลงบนมอสอีกครั้งหนึ่ง|วันนี้มีแสงเล็ก ๆ ตรงไหนที่คนอื่นอาจไม่ทันเห็น
จันทร์ในป่าไผ่|ลึกในป่าที่ไม่มีใครรู้|จันทร์กระจ่างมาส่องเป็นเพื่อน|อะไรอยู่เป็นเพื่อนคุณในยามที่ไม่มีใครเห็น
ลึกในหมู่เมฆ|เขาอยู่ที่ไหนสักแห่งบนภูเขานี้|เมฆลึกจนไม่มีใครรู้|คำตอบใดที่ปล่อยให้อยู่ในเมฆต่ออีกหน่อยได้`)
  },
  ja: {
    title: 'おみくじ', intro: '筒の中には十二本の竹のくじ。一本ずつが古い詩の一節です。吉も凶もありません。', shake: '筒を振る', again: 'もう一本引く', back: '筒に戻す',
    hint: '筒を持って、そっと振ってください。ボタンでも引けます。', almost: '一本、出てきそうです…', tube: 'くじの筒', got: 'あなたのくじ', think: '持ち帰る問い', line: '今の気持ちを一行', own: '書かなくてもかまいません。見えるのはあなただけで、離れると消えます。',
    source: '詩と出典', note: '詩は陶淵明と唐の詩人のもので、中国語版ウィキソースの本文と照らし合わせました。日本語訳はこのサイトのものです。くじは寺社の古い習わしですが、ここではその形だけを借り、占いはしません。',
    poets: { 'wang-wei': '唐 · 王維', 'du-fu': '唐 · 杜甫', 'meng-haoran': '唐 · 孟浩然', 'chang-jian': '唐 · 常建', 'wang-wan': '唐 · 王湾', 'liu-changqing': '唐 · 劉長卿', 'tao-yuanming': '東晋 · 陶淵明', 'jia-dao': '唐 · 賈島' },
    lots: lots(`
松間の月|明るい月が松の間を照らし、|清らかな泉が石の上を流れる。|明日にまわして、今夜を静かにできることは何ですか。
桂の花|人は静かに、桂の花が散る。|夜はしずまり、春の山に人影はない。|とても小さな音を最後に聞いたのは、いつですか。
雲を見る|水の尽きるところまで歩き、|座って、雲の湧くのを眺める。|道がしばらく途切れたら、どこに座りたいですか。
夜の雨|風にまぎれて夜にしのび入り、|音もなく万物をうるおす。|黙って助けてくれた人は、だれですか。
近い月|野はひろく、空は木々に低く、|川は澄み、月が人に近づく。|遠くで同じ月を見ているかもしれない人は、だれですか。
花の奥|曲がる小道は奥深いところへ続き、|静かな部屋は花と木の奥にある。|もう一度ゆっくり歩きたい小道は、どこですか。
一つの帆|潮は満ち、両岸はひろく、|風はまっすぐ、帆が一つ高くあがる。|そのままにしておけば、うまく進むことは何ですか。
雪の夜に帰る|柴の門に犬の声が聞こえ、|風と雪の夜、だれかが帰ってくる。|今夜、だれのために灯りをつけておきたいですか。
南の山|東の垣根で菊を摘み、|ゆったりと、南の山が目に入る。|小さな仕事から顔をあげたとき、何が見えましたか。
苔の光|夕日が深い林に射しこみ、|ふたたび青い苔の上を照らす。|今日、だれも気づかなかったかもしれない光は、どこにありましたか。
竹の中の月|深い竹林を人は知らず、|明るい月だけが来て照らす。|だれも見ていないとき、そばにいてくれるものは何ですか。
雲の奥|この山の中にいるはずなのに、|雲が深く、どこなのかわからない。|もうしばらく雲の中に置いておける答えは、何ですか。`)
  }
};
// French: no line may begin with a lone mark, so the space before it holds.
for (const w of [WORDS.fr]) { const hold = s => s.replace(/ ([?!:;])/g, '\u00a0$1'); for (const k of Object.keys(w)) if (typeof w[k] === 'string') w[k] = hold(w[k]); for (const l of w.lots) { l.ask = hold(l.ask); l.lines = l.lines.map(hold); } }
// The names of the poems as they are written in Japan, in the order of the lots.
export const POEMS_JA = '山居秋暝|鳥鳴澗|終南別業|春夜喜雨|宿建徳江|題破山寺後禅院|次北固山下|逢雪宿芙蓉山主人|飲酒 其五|鹿柴|竹里館|尋隠者不遇'.split('|');
export const LOCALES = Object.keys(WORDS);
