// Symbols (Wishes): the words in six languages. Simplified Chinese and English come first; native readers still check the others.
// The short old lines are from the Commentary on the Images of the Book of Changes, compared with zh.wikisource.org on 1 January 2027.
// Translations, explanations and questions are our own. No picture is an answer, and none is better than another.
export const WORDS = {
  'zh-Hans': {
    title: '占卜', intro: '在细沙上画三条线，从最下面画起。每一条可以是完整的，也可以中间断开。三条线，合成八幅古老的自然图画中的一幅。', hint: '在沙上从左画到右，是一条完整的线；左右各画一笔，是断开的线。也可以用按钮。', stage: '一片细沙，可以画三条线',
    whole: '完整的线', broken: '断开的线', steps: ['第一条线，在最下面', '第二条线，在中间', '第三条线，在最上面'], got: '你画出的图画', again: '抚平细沙', ask: '想一想', line: '写下你想到的', own: '可以不写。只有你看得到，离开就清除。',
    eight: '八幅图画', book: '《易经 · 象传》', source: '关于占卜', note: '几千年前，人们用完整和断开的线记下自然的样子，后来写成《易经》，也用来占问。这里不占吉凶，也不替你决定什么：画出哪一幅，全由你的手。重要的事，请和信任的人商量。',
    names: ['天', '泽', '火', '雷', '风', '水', '山', '地'],
    tells: ['天一直在动，从不着急，也从不停下。', '两片湖水相连，彼此滋润。', '光明一次次升起，照见近处，也照见远处。', '春雷一声接一声，叫醒泥土里的种子。', '风跟着风，轻轻地，什么地方都能到。', '水一次次流来，遇到石头就绕过去。', '山挨着山，安安静静，停在自己的地方。', '大地宽厚，什么都承得住。'],
    asks: ['有什么事，你愿意每天做一点点？', '和谁说说话，会让你们两个都高兴？', '现在哪里需要一点光？', '心里有什么，刚刚醒过来？', '有什么事，用轻一点的办法会更好？', '眼前这块石头，可以从哪一边绕过去？', '今天可以在哪里停一停？', '谁曾经这样托住过你？']
  },
  en: {
    title: 'Symbols', intro: 'Draw three lines in the fine sand, starting at the bottom. Each may be whole, or broken in the middle. Together they make one of eight old pictures of nature.', hint: 'Draw from side to side for a whole line. Draw a short stroke on each side for a broken one. The buttons do the same.', stage: 'A bed of fine sand for three lines',
    whole: 'A whole line', broken: 'A broken line', steps: ['The first line, at the bottom', 'The second line, in the middle', 'The third line, at the top'], got: 'The picture you drew', again: 'Smooth the sand', ask: 'To ponder', line: 'Write down what comes to mind', own: 'Optional. Only you can see it, and leaving clears it.',
    eight: 'The eight pictures', book: 'Book of Changes, on the Images', source: 'About these symbols', note: 'Thousands of years ago, people used whole and broken lines to note down the shapes of nature. The Book of Changes grew from them, and was also used to ask about the future. This page tells no future and decides nothing for you: your own hand chose the picture. For things that matter, talk with somebody you trust.',
    names: ['Sky', 'Lake', 'Fire', 'Thunder', 'Wind', 'Water', 'Mountain', 'Earth'],
    lines: ['The sky moves on with strength.', 'Two lakes joined together.', 'Brightness rises twice.', 'Thunder after thunder.', 'Wind following wind.', 'Water comes, and comes again.', 'Mountain beside mountain.', 'The earth lies open and wide.'],
    tells: ['The sky is always moving. It never hurries and never stops.', 'The water of one lake feeds the other.', 'Light comes up again and again, and shows what is near and what is far.', 'Spring thunder wakes the seeds in the soil.', 'One breath of wind after another reaches every place, softly.', 'When water meets a stone, it goes round.', 'The mountains are quiet and rest where they are.', 'The earth is broad and carries everything.'],
    asks: ['What would you gladly do a little of every day?', 'Whom could you talk to, so that both of you are glad?', 'Where is a little light needed now?', 'What has just woken up in you?', 'What would go better with a lighter touch?', 'Which way leads round the stone in front of you?', 'Where could you pause today?', 'Who has carried you like this?']
  },
  fr: {
    title: 'Symboles', intro: 'Tracez trois lignes dans le sable fin, en commençant par le bas. Chacune peut être entière ou ouverte au milieu. Ensemble, elles forment l’une des huit images anciennes de la nature.', hint: 'D’un bord à l’autre, la ligne est entière. Un petit trait de chaque côté, elle est ouverte. Les boutons font de même.', stage: 'Un lit de sable fin pour trois lignes',
    whole: 'Ligne entière', broken: 'Ligne ouverte', steps: ['La première ligne, en bas', 'La deuxième ligne, au milieu', 'La troisième ligne, en haut'], got: 'L’image que vous avez tracée', again: 'Lisser le sable', ask: 'À méditer', line: 'Écrire ce qui vous vient', own: 'Facultatif. Vous seul le voyez, et il s’efface en partant.',
    eight: 'Les huit images', book: 'Livre des Mutations, sur les Images', source: 'À propos de ces symboles', note: 'Il y a des milliers d’années, on notait les formes de la nature par des lignes entières et ouvertes. Le Livre des Mutations en est né, et servit aussi à interroger l’avenir. Cette page ne dit pas l’avenir et ne décide rien pour vous : c’est votre main qui a choisi l’image. Pour ce qui compte, parlez-en à quelqu’un de confiance.',
    names: ['Ciel', 'Lac', 'Feu', 'Tonnerre', 'Vent', 'Eau', 'Montagne', 'Terre'],
    lines: ['Le ciel avance avec force.', 'Deux lacs qui se rejoignent.', 'La clarté se lève deux fois.', 'Tonnerre après tonnerre.', 'Le vent suit le vent.', 'L’eau vient, et vient encore.', 'Montagne auprès de montagne.', 'La terre s’étend, large et ouverte.'],
    tells: ['Le ciel bouge toujours, sans hâte et sans arrêt.', 'L’eau d’un lac nourrit l’autre.', 'La lumière revient, et montre le proche et le lointain.', 'Le tonnerre du printemps réveille les graines dans la terre.', 'Souffle après souffle, le vent atteint tout, en douceur.', 'Quand l’eau rencontre une pierre, elle la contourne.', 'Les montagnes sont calmes et restent à leur place.', 'La terre est vaste et porte tout.'],
    asks: ['Que feriez-vous volontiers un peu chaque jour ?', 'À qui parler, pour que vous soyez heureux tous les deux ?', 'Où faut-il un peu de lumière, en ce moment ?', 'Qu’est-ce qui vient de s’éveiller en vous ?', 'Qu’est-ce qui irait mieux avec plus de légèreté ?', 'Par quel côté contourner la pierre devant vous ?', 'Où pourriez-vous faire une pause aujourd’hui ?', 'Qui vous a déjà porté ainsi ?']
  },
  es: {
    title: 'Símbolos', intro: 'Traza tres líneas en la arena fina, empezando por abajo. Cada una puede ser entera o abierta en el medio. Juntas forman una de las ocho imágenes antiguas de la naturaleza.', hint: 'De lado a lado, la línea es entera. Con un trazo corto en cada lado, es abierta. Los botones hacen lo mismo.', stage: 'Un lecho de arena fina para tres líneas',
    whole: 'Línea entera', broken: 'Línea abierta', steps: ['La primera línea, abajo', 'La segunda línea, en el medio', 'La tercera línea, arriba'], got: 'La imagen que trazaste', again: 'Alisar la arena', ask: 'Para pensar', line: 'Escribe lo que te venga', own: 'Opcional. Solo tú lo ves, y se borra al salir.',
    eight: 'Las ocho imágenes', book: 'Libro de los Cambios, sobre las Imágenes', source: 'Sobre estos símbolos', note: 'Hace miles de años se anotaban las formas de la naturaleza con líneas enteras y abiertas. De ellas nació el Libro de los Cambios, que también se usó para preguntar por el futuro. Esta página no dice el futuro ni decide nada por ti: fue tu mano la que eligió la imagen. Para lo importante, habla con alguien de confianza.',
    names: ['Cielo', 'Lago', 'Fuego', 'Trueno', 'Viento', 'Agua', 'Montaña', 'Tierra'],
    lines: ['El cielo avanza con fuerza.', 'Dos lagos que se unen.', 'La claridad sale dos veces.', 'Trueno tras trueno.', 'El viento sigue al viento.', 'El agua viene, y vuelve a venir.', 'Montaña junto a montaña.', 'La tierra se abre, ancha.'],
    tells: ['El cielo siempre se mueve, sin prisa y sin parar.', 'El agua de un lago alimenta al otro.', 'La luz vuelve una y otra vez, y muestra lo cercano y lo lejano.', 'El trueno de primavera despierta las semillas en la tierra.', 'Soplo tras soplo, el viento llega a todas partes, suave.', 'Cuando el agua encuentra una piedra, la rodea.', 'Las montañas están quietas y descansan en su lugar.', 'La tierra es ancha y lo sostiene todo.'],
    asks: ['¿Qué harías con gusto un poco cada día?', '¿Con quién podrías hablar, para alegría de los dos?', '¿Dónde hace falta un poco de luz ahora?', '¿Qué acaba de despertar en ti?', '¿Qué iría mejor con más suavidad?', '¿Por qué lado se rodea la piedra que tienes delante?', '¿Dónde podrías hacer una pausa hoy?', '¿Quién te ha sostenido así?']
  },
  th: {
    title: 'สัญลักษณ์', intro: 'วาดสามเส้นบนทรายละเอียด เริ่มจากล่างสุด แต่ละเส้นจะเต็มหรือเว้นตรงกลางก็ได้ รวมกันเป็นหนึ่งในแปดภาพเก่าแก่ของธรรมชาติ', hint: 'ลากจากข้างหนึ่งไปอีกข้างเป็นเส้นเต็ม ขีดสั้นข้างละขีดเป็นเส้นเว้น หรือใช้ปุ่มก็ได้', stage: 'ผืนทรายละเอียดสำหรับสามเส้น',
    whole: 'เส้นเต็ม', broken: 'เส้นเว้น', steps: ['เส้นแรก อยู่ล่างสุด', 'เส้นที่สอง อยู่ตรงกลาง', 'เส้นที่สาม อยู่บนสุด'], got: 'ภาพที่คุณวาด', again: 'เกลี่ยทรายให้เรียบ', ask: 'ชวนคิด', line: 'เขียนสิ่งที่นึกถึง', own: 'ไม่เขียนก็ได้ มีเพียงคุณที่เห็น และจะลบเมื่อคุณออก',
    eight: 'แปดภาพ', book: 'คัมภีร์แห่งการเปลี่ยนแปลง ว่าด้วยภาพ', source: 'เกี่ยวกับสัญลักษณ์เหล่านี้', note: 'หลายพันปีก่อน ผู้คนใช้เส้นเต็มและเส้นเว้นบันทึกรูปร่างของธรรมชาติ ต่อมากลายเป็นคัมภีร์แห่งการเปลี่ยนแปลง และเคยใช้ถามถึงอนาคตด้วย หน้านี้ไม่บอกอนาคตและไม่ตัดสินใจแทนคุณ มือของคุณเป็นผู้เลือกภาพ เรื่องสำคัญขอให้คุยกับคนที่ไว้ใจ',
    names: ['ท้องฟ้า', 'ทะเลสาบ', 'ไฟ', 'ฟ้าร้อง', 'ลม', 'น้ำ', 'ภูเขา', 'ผืนดิน'],
    lines: ['ท้องฟ้าเคลื่อนไปอย่างเข้มแข็ง', 'ทะเลสาบสองแห่งเชื่อมกัน', 'แสงสว่างขึ้นมาสองครั้ง', 'ฟ้าร้องตามฟ้าร้อง', 'ลมตามลม', 'น้ำมา แล้วก็มาอีก', 'ภูเขาเคียงภูเขา', 'ผืนดินแผ่กว้าง'],
    tells: ['ท้องฟ้าเคลื่อนไหวเสมอ ไม่รีบ และไม่หยุด', 'น้ำจากแห่งหนึ่งหล่อเลี้ยงอีกแห่งหนึ่ง', 'แสงกลับมาครั้งแล้วครั้งเล่า ให้เห็นทั้งใกล้และไกล', 'ฟ้าร้องในฤดูใบไม้ผลิปลุกเมล็ดในดิน', 'ลมพัดมาทีละนิด ไปถึงทุกแห่งอย่างแผ่วเบา', 'เมื่อน้ำพบก้อนหิน น้ำก็ไหลอ้อมไป', 'ภูเขาสงบนิ่ง พักอยู่ในที่ของตน', 'ผืนดินกว้างใหญ่ รองรับทุกสิ่ง'],
    asks: ['มีสิ่งใดที่คุณยินดีทำวันละนิด', 'คุยกับใครแล้วจะสุขใจทั้งสองคน', 'ตอนนี้ที่ใดต้องการแสงสักนิด', 'มีอะไรเพิ่งตื่นขึ้นในใจคุณ', 'เรื่องใดจะดีขึ้นถ้าใช้ความนุ่มนวล', 'จะอ้อมก้อนหินตรงหน้าไปทางไหนดี', 'วันนี้คุณพักได้ที่ไหน', 'ใครเคยโอบอุ้มคุณไว้เช่นนี้']
  },
  ja: {
    title: '象徴', intro: '細かな砂に、下から順に三本の線を引きます。つながった線でも、真ん中が開いた線でもかまいません。三本で、自然を表す八つの古い絵の一つになります。', hint: '端から端まで引くと、つながった線。左右に短く一本ずつ引くと、開いた線。ボタンでもできます。', stage: '三本の線を引く細かな砂',
    whole: 'つながった線', broken: '開いた線', steps: ['一本目、いちばん下', '二本目、真ん中', '三本目、いちばん上'], got: 'あなたが描いた絵', again: '砂をならす', ask: '考えてみる', line: '思い浮かんだことを書く', own: '書かなくてもかまいません。見えるのはあなただけで、離れると消えます。',
    eight: '八つの絵', book: '『易経』象伝', source: 'この象徴について', note: '何千年も前、人々はつながった線と開いた線で自然の姿を書き留めました。そこから『易経』が生まれ、先のことを問うのにも使われました。このページは未来を告げず、あなたの代わりに決めることもありません。絵を選んだのはあなたの手です。大切なことは、信頼できる人と話してください。',
    names: ['天', '沢', '火', '雷', '風', '水', '山', '地'],
    lines: ['天は力強くめぐる。', '二つの湖がつながる。', '明るさが二度のぼる。', '雷に雷が続く。', '風に風が従う。', '水は来て、また来る。', '山が山に並ぶ。', '大地は広く開けている。'],
    tells: ['天はいつも動いています。急がず、止まりません。', '一つの湖の水が、もう一つをうるおします。', '光は何度でものぼり、近くも遠くも見せてくれます。', '春の雷が、土の中の種を起こします。', '風は少しずつ、そっと、どこへでも届きます。', '水は石に出会うと、回り道をします。', '山は静かに、自分の場所で休んでいます。', '大地は広く、すべてを支えています。'],
    asks: ['毎日少しずつ、喜んでできることは何ですか。', '誰と話すと、二人ともうれしくなりますか。', '今、少しの光がいるのはどこですか。', '心の中で、目を覚ましたばかりのものは何ですか。', 'もっと軽いやり方がよいことは何ですか。', '目の前の石は、どちらから回れますか。', '今日、どこでひと休みできますか。', 'あなたをこんなふうに支えてくれたのは誰ですか。']
  }
};
for (const [from, to] of [[' :', '\u00a0:'], [' ?', '\u202f?']]) { const thin = x => typeof x === 'string' ? x.replaceAll(from, to) : Array.isArray(x) ? x.map(thin) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, thin(v)])); WORDS.fr = thin(WORDS.fr); }
export const LOCALES = Object.keys(WORDS);
