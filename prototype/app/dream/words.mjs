// Dream reflection, in six languages. Each dream: its name | its old line in this language | what happened, in one sentence | a question about the visitor's own dream.
// The old lines are out of copyright and were compared with zh.wikisource.org on 31 December 2026. Translations, sentences and questions were written for Foobow. No dream is called a good or a bad sign.
const dreams = text => text.trim().split('\n').map(row => { const [name, line, told, ask] = row.split('|'); return { name, line, told, ask }; });
// In the order of the words below. `book`: where the line stands; `ja`: the same as it is written in Japan.
export const DREAMS = [
  { id: 'butterfly', line: '昔者庄周梦为胡蝶，栩栩然胡蝶也', book: '《庄子 · 齐物论》', ja: '『荘子』斉物論' },
  { id: 'zither', line: '久矣，吾不复梦见周公', book: '《论语 · 述而》', ja: '『論語』述而' },
  { id: 'palace', line: '楼上有金书，题曰「大槐安国」', book: '唐 李公佐《南柯太守传》', ja: '李公佐「南柯太守伝」' },
  { id: 'pillow', line: '主人蒸黍未熟，触类如故', book: '唐 沈既济《枕中记》', ja: '沈既済「枕中記」' },
  { id: 'flight', line: '我欲因之梦吴越，一夜飞度镜湖月', book: '唐 李白《梦游天姥吟留别》', ja: '李白「夢遊天姥吟留別」' },
  { id: 'brush', line: '少时梦所用之笔头上生花', book: '五代 王仁裕《开元天宝遗事》', ja: '王仁裕『開元天宝遺事』' },
  { id: 'window', line: '夜来幽梦忽还乡，小轩窗，正梳妆', book: '宋 苏轼《江城子》', ja: '蘇軾「江城子」' },
  { id: 'crane', line: '畴昔之夜，飞鸣而过我者，非子也耶', book: '宋 苏轼《后赤壁赋》', ja: '蘇軾「後赤壁賦」' }
];
// The same books for everybody who does not read Chinese or Japanese.
export const BOOKS = ['Zhuangzi, 2', 'Lunyu (Confucius), 7.5', 'Li Gongzuo, Nanke taishou zhuan', 'Shen Jiji, Zhenzhong ji', 'Li Bai, Meng you Tianmu yin liubie', 'Wang Renyu, Kaiyuan Tianbao yishi', 'Su Shi, Jiangchengzi', 'Su Shi, Hou Chibi fu'];
export const WORDS = {
  'zh-Hans': {
    title: '周公解梦', intro: '雾里浮着八个古人的梦。用手轻轻拨开雾，看看会遇见哪一个。', next: '走向下一个梦', back: '回到雾里', hint: '拨开雾，点一点看见的梦。也可以按按钮。', stage: '雾中的梦谷', got: '古人的一个梦', ask: '想想你自己的梦', line: '写一句你还记得的梦', own: '可以不写。只有你看得见，离开就消失。',
    source: '为什么叫周公解梦', note: '孔子说自己很久没有梦见周公了。后来的解梦书便借了周公的名字，用梦来断吉凶。这里不断吉凶，也不作诊断：梦只是一幅可以慢慢看的画。原文按维基文库核对。如果噩梦常常让你睡不好，可以和信任的人或医生说一说。',
    dreams: dreams(`
化作蝴蝶||庄子梦见自己成了蝴蝶，醒来想了想：是我梦见蝴蝶，还是蝴蝶梦见我？|在梦里，你有没有变成过别的什么？那时心里是什么感觉？
梦见周公||孔子年轻时常梦见他敬重的周公，老了以后说，已经很久没有梦见了。|你会梦见哪一位你敬重的人？你想对他说什么？
树下的城||一个人在老槐树下睡着，在梦里的国家过了二十年。醒来，只是一个下午，城原来在树根的蚁穴里。|你的梦里，有没有一个现实中找不到的地方？
一锅黄粱||一个年轻人枕着瓷枕，梦完了长长的一生。醒来时，店主人锅里的饭还没有熟。|醒来的那一刻，你最庆幸什么还在身边？
飞过镜湖||李白在梦里一夜飞过月光下的湖，一直走进云里的高山。|你在梦里飞过吗？从上面看见了什么？
笔上开花||李白小时候，梦见自己用的笔，笔头上开出了花。|有什么想做的事，也许可以在今天开一朵小小的花？
窗前的人||苏轼梦见回到故乡，去世十年的妻子正在小窗前梳头。|你有没有在梦里又见到一个想念的人？那是怎样的一刻？
白鹤飞过||白鹤夜里从苏轼的船上飞过。后来他梦见一位穿羽衣的道士，才认出：那天夜里，就是你吧？|有没有一个梦，过了很久你才明白它像什么？`)
  },
  en: {
    title: 'Dream reflection', intro: 'Eight very old dreams float in the mist. Brush it aside with your hand and see which one you meet.', next: 'Walk to the next dream', back: 'Back into the mist', hint: 'Clear the mist and touch a dream you see, or press the button.', stage: 'A valley of dreams in the mist', got: 'An old dream', ask: 'And your own dreams?', line: 'A line you remember from a dream', own: 'Optional. Only you can see it, and leaving clears it.',
    source: 'About dreams and the Duke of Zhou', note: 'Confucius once said that he had not dreamt of the Duke of Zhou for a long time. Later dream books borrowed the Duke’s name to tell good signs from bad. We do not: a dream here is a picture to look at, neither a sign nor a diagnosis. The old lines were checked against Chinese Wikisource, the English is ours. If bad dreams often keep you from sleeping, do talk to someone you trust or a doctor.',
    dreams: dreams(`
Becoming a butterfly|Once Zhuang Zhou dreamt he was a butterfly, fluttering about, happy to be one.|He woke and wondered: did I dream of the butterfly, or is the butterfly dreaming of me?|Have you ever been something else in a dream? How did that feel?
Meeting someone admired|How long it is since I last saw the Duke of Zhou in a dream!|As a young man Confucius often dreamt of the Duke he admired. In old age he noticed that the dreams had stopped.|Whom do you admire enough to meet in a dream? What would you say?
A city under the tree|Golden letters on the tower read: The Great Land of Pagoda Tree Peace.|A man slept under an old tree and lived twenty years in a dream kingdom. He woke the same afternoon: it was an ants’ nest among the roots.|Is there a place you know only from your dreams?
A pot of millet|The innkeeper’s millet was not yet done, and all was as before.|On a porcelain pillow a young man dreamt a whole long life. When he woke, his supper was still cooking.|When you wake, what are you most glad to find still there?
Flying over the lake|In one night I flew across the moon on Mirror Lake.|In his dream Li Bai crossed the moonlit water and climbed on into mountains made of cloud.|Have you flown in a dream? What did you see from above?
A flowering brush|He dreamt that flowers grew from the tip of his brush.|Li Bai was still a boy when he had this dream. Later he became one of the best loved poets of China.|What would you like to make that could open one small flower today?
At the little window|Last night in a dream I was suddenly home. At the little window she was combing her hair.|Su Shi wrote this about his wife, ten years after her death.|Have you met someone you miss in a dream? What was that moment like?
The crane that passed|That night, the one who flew past me calling, was it not you?|A crane flew over Su Shi’s boat. Later he dreamt of a man in a feathered robe, and recognised him.|Is there a dream you understood only much later?`)
  },
  fr: {
    title: 'Souvenir de rêve', intro: 'Huit rêves très anciens flottent dans la brume. Écartez-la de la main et voyez lequel vous rencontrez.', next: 'Aller au rêve suivant', back: 'Retour dans la brume', hint: 'Écartez la brume et touchez un rêve, ou utilisez le bouton.', stage: 'Une vallée de rêves dans la brume', got: 'Un rêve ancien', ask: 'Et vos propres rêves ?', line: 'Une ligne dont vous vous souvenez', own: 'Facultatif. Personne d’autre ne la voit, et elle s’efface en partant.',
    source: 'Les rêves et le duc de Zhou', note: 'Confucius disait un jour qu’il n’avait plus rêvé du duc de Zhou depuis longtemps. Plus tard, des livres de rêves ont pris le nom du duc pour annoncer le bon et le mauvais. Pas ici : un rêve est une image à regarder, ni présage ni diagnostic. Les textes ont été comparés à Wikisource en chinois, la traduction est de nous. Si de mauvais rêves vous empêchent souvent de dormir, parlez-en à une personne de confiance ou à un médecin.',
    dreams: dreams(`
Devenir papillon|Un jour, Zhuang Zhou rêva qu’il était un papillon, voletant, heureux de l’être.|Au réveil, il se demanda : ai-je rêvé du papillon, ou est-ce lui qui rêve de moi ?|Avez-vous déjà été autre chose dans un rêve ? Que ressentiez-vous ?
Voir qui l’on admire|Depuis combien de temps n’ai-je plus vu le duc de Zhou en rêve !|Jeune, Confucius rêvait souvent du duc qu’il admirait. Âgé, il remarqua que ces rêves avaient cessé.|Qui aimeriez-vous rencontrer en rêve ? Que lui diriez-vous ?
Une ville sous l’arbre|Des lettres d’or disaient : Grand pays de la Paix du Sophora.|Un homme dormit sous un vieil arbre et vécut vingt ans dans un royaume rêvé. C’était une fourmilière, le même après-midi.|Y a-t-il un lieu que vous ne connaissez qu’en rêve ?
Une marmite de millet|Le millet de l’aubergiste n’était pas encore cuit, tout était comme avant.|Sur un oreiller de porcelaine, un jeune homme rêva toute une longue vie. À son réveil, le repas cuisait encore.|Au réveil, qu’êtes-vous le plus heureux de retrouver ?
Voler sur le lac|En une nuit, j’ai survolé la lune du lac Miroir.|Dans son rêve, Li Bai passa l’eau sous la lune et monta dans des montagnes de nuages.|Avez-vous volé en rêve ? Qu’avez-vous vu d’en haut ?
Le pinceau fleuri|Il rêva que des fleurs poussaient au bout de son pinceau.|Li Bai était encore enfant. Plus tard, il devint l’un des poètes les plus aimés de Chine.|Que voudriez-vous créer, qui puisse ouvrir une petite fleur aujourd’hui ?
À la petite fenêtre|Cette nuit, en rêve, j’étais soudain chez nous. À la petite fenêtre, elle se coiffait.|Su Shi écrivit ces mots pour sa femme, dix ans après sa mort.|Avez-vous revu en rêve quelqu’un qui vous manque ? Comment était ce moment ?
La grue qui passa|Cette nuit-là, celui qui vola près de moi en criant, n’était-ce pas vous ?|Une grue passa au-dessus de la barque de Su Shi. Plus tard, il rêva d’un homme vêtu de plumes et le reconnut.|Y a-t-il un rêve que vous n’avez compris que bien plus tard ?`)
  },
  es: {
    title: 'Recuerdo de un sueño', intro: 'Ocho sueños muy antiguos flotan en la niebla. Apártala con la mano y mira cuál encuentras.', next: 'Ir al siguiente sueño', back: 'Volver a la niebla', hint: 'Aparta la niebla y toca un sueño, o pulsa el botón.', stage: 'Un valle de sueños en la niebla', got: 'Un sueño antiguo', ask: '¿Y tus propios sueños?', line: 'Una línea que recuerdas de un sueño', own: 'Opcional. Solo la ves tú, y se borra al salir.',
    source: 'Los sueños y el duque de Zhou', note: 'Confucio dijo una vez que hacía mucho que no soñaba con el duque de Zhou. Más tarde, los libros de sueños tomaron el nombre del duque para anunciar lo bueno y lo malo. Aquí no: un sueño es una imagen que mirar, ni señal ni diagnóstico. Los textos se compararon con Wikisource en chino y la traducción es nuestra. Si los malos sueños te quitan a menudo el descanso, habla con alguien de confianza o con un médico.',
    dreams: dreams(`
Ser mariposa|Una vez Zhuang Zhou soñó que era una mariposa que revoloteaba, feliz de serlo.|Al despertar se preguntó: ¿soñé yo con la mariposa o es ella quien sueña conmigo?|¿Has sido otra cosa en un sueño? ¿Cómo te sentías?
Ver a quien admiras|¡Cuánto hace que no veo en sueños al duque de Zhou!|De joven, Confucio soñaba a menudo con el duque que admiraba. De mayor notó que esos sueños habían cesado.|¿A quién te gustaría encontrar en un sueño? ¿Qué le dirías?
Una ciudad bajo el árbol|En la torre, letras de oro: Gran País de la Paz de la Sófora.|Un hombre durmió bajo un árbol viejo y vivió veinte años en un reino soñado. Era un hormiguero, esa misma tarde.|¿Hay un lugar que solo conoces por tus sueños?
Una olla de mijo|El mijo del posadero aún no estaba hecho, y todo seguía igual.|Sobre una almohada de porcelana, un joven soñó toda una larga vida. Al despertar, la cena seguía al fuego.|Al despertar, ¿qué te alegra más encontrar todavía ahí?
Volar sobre el lago|En una noche volé sobre la luna del lago Espejo.|En su sueño, Li Bai cruzó el agua bajo la luna y subió a montañas hechas de nubes.|¿Has volado en un sueño? ¿Qué viste desde arriba?
El pincel florido|Soñó que de la punta de su pincel nacían flores.|Li Bai era aún un niño. Más tarde fue uno de los poetas más queridos de China.|¿Qué te gustaría crear que pudiera abrir hoy una pequeña flor?
En la ventanita|Anoche, en sueños, de pronto estaba en casa. En la ventanita, ella se peinaba.|Su Shi lo escribió para su esposa, diez años después de su muerte.|¿Has visto en sueños a alguien a quien echas de menos? ¿Cómo fue ese momento?
La grulla que pasó|Aquella noche, quien pasó volando y llamando junto a mí, ¿no eras tú?|Una grulla voló sobre la barca de Su Shi. Después soñó con un hombre vestido de plumas y lo reconoció.|¿Hay un sueño que solo entendiste mucho después?`)
  },
  th: {
    title: 'ทบทวนความฝัน', intro: 'ความฝันเก่าแก่แปดเรื่องลอยอยู่ในสายหมอก ใช้มือปัดหมอกเบา ๆ แล้วดูว่าจะได้พบเรื่องใด', next: 'เดินไปยังฝันถัดไป', back: 'กลับเข้าสู่สายหมอก', hint: 'ปัดหมอกแล้วแตะความฝันที่เห็น หรือกดปุ่มก็ได้', stage: 'หุบเขาแห่งความฝันในสายหมอก', got: 'ความฝันเก่าแก่เรื่องหนึ่ง', ask: 'แล้วความฝันของคุณล่ะ', line: 'เขียนหนึ่งบรรทัดที่ยังจำได้', own: 'ไม่เขียนก็ได้ มีเพียงคุณที่เห็น ออกจากหน้านี้แล้วจะหายไป',
    source: 'ความฝันกับโจวกง', note: 'ขงจื๊อเคยกล่าวว่าไม่ได้ฝันเห็นโจวกงมานานแล้ว ต่อมาตำราฝันจึงยืมชื่อโจวกงไปใช้บอกลางดีร้าย ที่นี่ไม่ทำเช่นนั้น ความฝันเป็นเพียงภาพให้ค่อย ๆ มอง ไม่ใช่ลางและไม่ใช่การวินิจฉัย ข้อความเก่าตรวจเทียบกับวิกิซอร์ซภาษาจีน คำแปลเป็นของเรา หากฝันร้ายทำให้นอนไม่หลับบ่อย ๆ ลองเล่าให้คนที่ไว้ใจหรือแพทย์ฟัง',
    dreams: dreams(`
กลายเป็นผีเสื้อ|ครั้งหนึ่งจวงโจวฝันว่าเป็นผีเสื้อ โบยบินอย่างเบิกบาน|เมื่อตื่นเขาสงสัยว่า เราฝันถึงผีเสื้อ หรือผีเสื้อกำลังฝันถึงเรา|คุณเคยเป็นสิ่งอื่นในความฝันไหม ตอนนั้นรู้สึกอย่างไร
พบคนที่นับถือ|นานเหลือเกินแล้วที่เราไม่ได้ฝันเห็นโจวกง|ตอนหนุ่มขงจื๊อฝันถึงโจวกงที่นับถืออยู่บ่อย ๆ ครั้นแก่ตัวจึงรู้ว่าฝันนั้นหายไปนานแล้ว|คุณอยากพบใครที่นับถือในความฝัน และอยากพูดอะไรกับเขา
เมืองใต้ต้นไม้|อักษรทองบนหอเขียนว่า มหาอาณาจักรไหวอาน|ชายคนหนึ่งหลับใต้ต้นไม้เก่าแก่และใช้ชีวิตยี่สิบปีในอาณาจักรแห่งฝัน พอตื่นก็ยังเป็นบ่ายวันเดิม เมืองนั้นคือรังมดใต้ราก|มีสถานที่ใดที่คุณรู้จักเพียงในความฝัน
หม้อข้าวฟ่าง|ข้าวฟ่างของเจ้าของโรงเตี๊ยมยังไม่สุก ทุกสิ่งยังเหมือนเดิม|ชายหนุ่มหนุนหมอนกระเบื้องและฝันไปทั้งชีวิตอันยาวนาน เมื่อตื่น อาหารเย็นยังอยู่บนเตา|เมื่อตื่นขึ้น คุณดีใจที่สุดที่สิ่งใดยังอยู่
บินข้ามทะเลสาบ|คืนเดียวเราบินข้ามจันทร์บนทะเลสาบกระจก|ในฝันหลี่ไป๋ข้ามผืนน้ำใต้แสงจันทร์ แล้วปีนขึ้นสู่ภูเขาแห่งเมฆ|คุณเคยบินในความฝันไหม มองลงมาเห็นอะไร
พู่กันผลิดอก|เขาฝันว่าปลายพู่กันของตนผลิดอกไม้|ตอนนั้นหลี่ไป๋ยังเป็นเด็ก ต่อมาเขาเป็นกวีที่ผู้คนรักที่สุดคนหนึ่งของจีน|มีสิ่งใดที่คุณอยากสร้าง และอาจผลิดอกเล็ก ๆ ได้ในวันนี้
ที่หน้าต่างบานน้อย|เมื่อคืนในฝัน พลันได้กลับบ้าน ที่หน้าต่างบานน้อย เธอกำลังหวีผม|ซูซื่อเขียนถึงภรรยา สิบปีหลังจากเธอจากไป|คุณเคยพบคนที่คิดถึงในความฝันไหม ช่วงเวลานั้นเป็นอย่างไร
นกกระเรียนที่บินผ่าน|คืนนั้น ผู้ที่บินร้องผ่านเราไป ใช่ท่านหรือไม่|นกกระเรียนบินข้ามเรือของซูซื่อ ต่อมาเขาฝันถึงชายในชุดขนนก แล้วก็จำได้|มีความฝันใดที่คุณเพิ่งเข้าใจเมื่อเวลาผ่านไปนาน`)
  },
  ja: {
    title: '夢の余韻', intro: '霧の中に、八つの古い夢が浮かんでいます。手で霧をそっと払って、どの夢に出会うか見てみましょう。', next: '次の夢へ歩く', back: '霧の中へ戻る', hint: '霧を払い、見えた夢に触れてください。ボタンでも進めます。', stage: '霧の中の夢の谷', got: '古い夢のひとつ', ask: 'あなたの夢は', line: '覚えている夢を一行', own: '書かなくてもかまいません。見えるのはあなただけで、離れると消えます。',
    source: '夢と周公のこと', note: '孔子は、長いあいだ周公の夢を見ていないと言いました。のちの夢の本は周公の名を借りて、夢で吉凶を占いました。ここでは占いも診断もしません。夢は、ゆっくり眺める一枚の絵です。原文は中国語版ウィキソースと照らし合わせ、訳はこのサイトのものです。悪い夢で眠れない日が続くときは、信頼できる人や医師に話してみてください。',
    dreams: dreams(`
蝶になる|昔、荘周は夢で蝶となり、ひらひらと楽しく舞っていた。|目が覚めて考えました。私が蝶の夢を見たのか、蝶が私の夢を見ているのか。|夢の中で、ほかの何かになったことはありますか。どんな気持ちでしたか。
敬う人に会う|久しいことだ、私がもう周公を夢に見なくなってから。|若い孔子は、敬う周公の夢をよく見ました。年をとり、その夢が絶えたことに気づきます。|夢で会いたい、敬う人はだれですか。何を話したいですか。
木の下の都|楼の上に金の文字で、大槐安国とあった。|古い木の下で眠った人が、夢の国で二十年を過ごしました。覚めると同じ日の午後で、都は根元の蟻の巣でした。|夢の中だけで知っている場所はありますか。
ひと鍋の黍|宿の主人の黍はまだ煮えず、何もかも元のままだった。|若者は磁器の枕で、長い一生の夢を見ました。目が覚めても、夕飯はまだ火の上でした。|目が覚めたとき、そこにあっていちばんうれしいものは何ですか。
湖を飛びこえる|一夜のうちに、鏡湖の月を飛びこえた。|夢の中で李白は月の湖を渡り、雲の山へと登っていきました。|夢で空を飛んだことはありますか。上から何が見えましたか。
花の咲く筆|使っている筆の先に、花が咲く夢を見た。|李白がまだ子どものころの夢です。のちに、中国でもっとも愛される詩人のひとりになりました。|今日、小さな花をひとつ咲かせられそうなことは何ですか。
小さな窓辺|昨夜の夢で、ふと故郷に帰った。小さな窓辺で、あの人が髪を梳いていた。|蘇軾が、妻の死から十年後に書いた言葉です。|会いたい人に夢で会えたことはありますか。どんなひとときでしたか。
過ぎていった鶴|あの夜、鳴きながら私の上を飛んでいったのは、あなたではないか。|鶴が蘇軾の舟の上を飛びすぎました。のちに羽衣の人を夢に見て、気づいたのです。|ずっと後になって、わかった夢はありますか。`)
  }
};
{ const hold = s => s.replace(/ ([?!:;])/g, '\u00a0$1'), w = WORDS.fr; for (const k of Object.keys(w)) if (typeof w[k] === 'string') w[k] = hold(w[k]); for (const d of w.dreams) for (const k of Object.keys(d)) d[k] = hold(d[k]); } // French: no line may begin with a lone mark
export const LOCALES = Object.keys(WORDS);
