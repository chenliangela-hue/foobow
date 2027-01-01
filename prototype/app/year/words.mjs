// The words of the turning year. One line is one solar term: its name | its three signs of nature | one small kindness.
// The signs follow "The Seventy-Two Phases" (月令七十二候集解, ascribed to Wu Cheng, 14th century; long out of copyright). The translations are our own.
// In Chinese each sign keeps its old wording, and a plain sentence after "·".
const lines = text => text.trim().split('\n').map(line => { const [name, a, b, c, act] = line.split('|').map(x => x.trim()); return { name, signs: [a, b, c], act }; });

export const WORDS = {
  'zh-Hans': {
    terms: lines(`
立春|东风解冻·春风吹来，冰雪慢慢化开。|蛰虫始振·睡了一冬的小虫，轻轻动了动。|鱼陟负冰·鱼儿游到薄冰底下，像背着冰。|打开窗，向今天遇见的第一个人问声好。
雨水|獭祭鱼·水獭把捕来的鱼摆在岸边。|候雁北·大雁动身，飞回北方。|草木萌动·草木冒出了新芽。|把伞借给别人，或者两个人撑一把。
惊蛰|桃始华·桃花开了。|仓庚鸣·黄鹂开始唱歌。|鹰化为鸠·鹰不见了，布谷鸟来了。|给一位久未联系的朋友，发一句问候。
春分|玄鸟至·燕子回来了。|雷乃发声·听见了春天的雷声。|始电·云里有了闪电。|今天，把一样东西分成两半，和人分享。
清明|桐始华·桐花开了。|田鼠化为鴽·田鼠躲进洞里，小鸟出来了。|虹始见·雨后看得见彩虹了。|想起一位故人，讲一个关于他的故事。
谷雨|萍始生·水面长出了浮萍。|鸣鸠拂其羽·斑鸠一边叫，一边梳理羽毛。|戴胜降于桑·戴胜鸟停在桑树上。|给一棵没有人照看的植物浇浇水。
立夏|蝼蝈鸣·夜里响起了蛙声虫声。|蚯蚓出·蚯蚓从土里出来了。|王瓜生·瓜藤一天天往上爬。|在窗边放一点清水，留给小鸟。
小满|苦菜秀·苦菜开花了。|靡草死·怕热的细草枯了。|麦秋至·麦子快熟了。|为一件已经足够好的事，说声谢谢。
芒种|螳螂生·小螳螂出生了。|鵙始鸣·伯劳鸟开始叫了。|反舌无声·百舌鸟安静下来。|替正在忙碌的人，分担一件小事。
夏至|鹿角解·鹿角脱落了。|蜩始鸣·蝉开始叫了。|半夏生·半夏在田边长出来。|趁着天还亮，陪一个人慢慢走一段路。
小暑|温风至·风也是暖的了。|蟋蟀居壁·蟋蟀躲到墙角乘凉。|鹰始击·小鹰学着飞上高空。|给在外面干活的人，递一杯凉水。
大暑|腐草为萤·草丛里飞出了萤火虫。|土润溽暑·泥土湿润，空气闷热。|大雨时行·时常有一场大雨。|问问年长的邻居，这么热的天过得好不好。
立秋|凉风至·吹来了第一阵凉风。|白露降·清晨起了白白的雾气。|寒蝉鸣·秋蝉叫了。|把一件今年夏天没用上的东西送给需要的人。
处暑|鹰乃祭鸟·鹰把捕来的鸟摆在面前。|天地始肃·天地渐渐安静下来。|禾乃登·谷子熟了。|今天，让别人先走一步。
白露|鸿雁来·大雁从北方飞来。|玄鸟归·燕子飞回南方。|群鸟养羞·鸟儿开始储存过冬的食物。|早晨给人带一份热乎的东西。
秋分|雷始收声·雷声停了。|蛰虫坯户·小虫用泥土封好洞口。|水始涸·水塘渐渐浅了。|今天，说多少话，就听多少话。
寒露|鸿雁来宾·最后一批大雁像客人一样到来。|雀入大水为蛤·雀鸟少了，海边多了蛤蜊。|菊有黄华·菊花开了，一片金黄。|提醒一个人，天凉了，多穿一件。
霜降|豺乃祭兽·豺把猎物摆在面前。|草木黄落·叶子黄了，落了。|蛰虫咸俯·小虫都低下头，准备睡了。|在落叶里，捡起几片垃圾。
立冬|水始冰·水面结了薄冰。|地始冻·泥土开始冻硬。|雉入大水为蜃·野鸡少见了，海边多了大蛤。|做饭时多做一点，分给别人。
小雪|虹藏不见·彩虹藏起来了。|天气上升，地气下降·天和地好像离得远了。|闭塞而成冬·万物关上门，冬天来了。|送出一件不再穿的厚衣服。
大雪|鹖旦不鸣·连寒号鸟也不叫了。|虎始交·老虎开始寻找伴侣。|荔挺出·马兰草在雪里冒出新芽。|扫一扫路上的雪，方便后面的人。
冬至|蚯蚓结·蚯蚓在土里蜷成一团。|麋角解·麋鹿的角脱落了。|水泉动·地下的泉水开始流动。|打个电话给可能一个人吃饭的人。
小寒|雁北乡·大雁想着北方的家。|鹊始巢·喜鹊开始搭窝。|雉始雊·野鸡开始叫了。|给冬天的小鸟留一把谷子。
大寒|鸡乳·母鸡开始孵小鸡。|征鸟厉疾·鹰在寒风里飞得又高又快。|水泽腹坚·湖中央的冰最厚。|早点休息，让一件心事等到春天。`),
    moon: ['新月', '蛾眉月', '上弦月', '渐圆的月', '满月', '渐缺的月', '下弦月', '残月'],
    today: '今天', back: '回到今天', earlier: '前五天', later: '后五天', five: '这五天', act: '一件小善事', year: '一年二十四节气', hint: '拖动太阳，或按方向键，走过一年。', line: '写一句给今天的话', own: '可以留空。只有你看得见，离开即清空。',
    note: '物候取自古书《月令七十二候集解》，说的是中国北方的四季。太阳和月亮的位置由你的设备算出。这里不择吉日，也不算运势。', source: '出处'
  },
  en: {
    terms: lines(`
Start of Spring|The east wind melts the ice.|Sleeping insects begin to stir.|Fish rise and swim close under the ice.|Open a window, and greet the first person you meet.
Rain Water|Otters lay out their fish on the bank.|Wild geese fly north.|Grass and trees begin to bud.|Lend somebody your umbrella, or share the one you have.
Awakening of Insects|Peach trees come into flower.|Orioles sing.|The hawk is gone, and the cuckoo is here.|Wake an old friendship with one short message.
Spring Equinox|The swallows return.|Thunder is heard again.|Lightning shows in the clouds.|Share something in two equal halves today.
Clear and Bright|Paulownia trees come into flower.|Voles hide, and small birds come out.|Rainbows can be seen again.|Remember somebody who is gone, and tell a story about them.
Grain Rain|Duckweed begins to grow on the water.|Doves call and smooth their feathers.|A hoopoe settles in the mulberry tree.|Water a plant that nobody looks after.
Start of Summer|Frogs and crickets sound at night.|Earthworms come up from the soil.|Gourd vines climb a little every day.|Put out some fresh water for the birds.
Grain Buds|Sow thistle is in flower.|Fine grasses wither in the warmth.|The wheat is nearly ripe.|Say thank you for something that is already enough.
Grain in Ear|Young mantises hatch.|The shrike begins to call.|The blackbird falls silent.|Take one small task from somebody who is busy.
Summer Solstice|Deer shed their antlers.|Cicadas begin to sing.|Crow-dipper grows at the edge of the field.|Use the long light for a slow walk with somebody.
Minor Heat|Even the wind is warm.|Crickets rest in the shade of the wall.|Young hawks learn to fly high.|Offer a cool drink to somebody working outside.
Major Heat|Fireflies rise out of the old grass.|The soil is damp and the air is heavy.|Great rains come and go.|Ask an older neighbour how they are in this heat.
Start of Autumn|The first cool wind arrives.|White mist lies in the morning.|The autumn cicada sings.|Give away one thing you did not need this summer.
End of Heat|Hawks lay out their catch.|Heaven and earth grow quiet.|The grain is ripe.|Let somebody go before you today.
White Dew|Wild geese arrive from the north.|The swallows leave for the south.|Birds store food for the winter.|Bring somebody something warm in the morning.
Autumn Equinox|The thunder stops.|Insects close their doors with earth.|Ponds grow shallow.|Listen today for as long as you speak.
Cold Dew|The last geese arrive like guests.|Sparrows are few, and clams lie on the shore.|Chrysanthemums open, all yellow.|Remind somebody to dress warmly.
Frost’s Descent|Wild dogs lay out their catch.|Leaves turn yellow and fall.|Insects bow their heads to sleep.|Pick up a little litter among the fallen leaves.
Start of Winter|Thin ice forms on the water.|The ground begins to freeze.|Pheasants are few, and great clams lie by the sea.|Cook a little more than you need, and share it.
Minor Snow|The rainbow hides.|Heaven and earth draw apart.|Everything closes its door, and it is winter.|Give away a warm coat you no longer wear.
Major Snow|Even the winter bird is silent.|Tigers look for each other.|Iris shoots push up through the snow.|Clear the path for whoever comes after you.
Winter Solstice|Earthworms curl up in the soil.|The marsh deer sheds its antlers.|Springs begin to move under the ground.|Call somebody who may be eating alone.
Minor Cold|Geese think of their home in the north.|Magpies begin to build their nests.|Pheasants begin to call.|Leave some seed for the winter birds.
Major Cold|Hens sit on their eggs.|Hawks fly high and fast in the cold wind.|Ice is thickest in the middle of the lake.|Rest early, and let one worry wait until spring.`),
    moon: ['New moon', 'Young crescent moon', 'First quarter moon', 'Growing moon', 'Full moon', 'Shrinking moon', 'Last quarter moon', 'Old crescent moon'],
    today: 'Today', back: 'Back to today', earlier: 'Five days earlier', later: 'Five days later', five: 'These five days', act: 'One small kindness', year: 'The year in twenty-four solar terms', hint: 'Drag the sun, or use the arrow keys, to walk through the year.', line: 'A line for today', own: 'Optional and private. Leaving clears your words.',
    note: 'The signs of nature come from an old Chinese book, The Seventy-Two Phases, and describe the seasons of northern China. Your device works out where the sun and the moon stand. Nothing here tells your fortune.', source: 'Where this comes from'
  },
  fr: {
    terms: lines(`
Début du printemps|Le vent d’est fait fondre la glace.|Les insectes endormis commencent à bouger.|Les poissons remontent nager sous la glace.|Ouvrez une fenêtre et saluez la première personne que vous croisez.
Eau de pluie|Les loutres alignent leurs poissons sur la rive.|Les oies sauvages repartent vers le nord.|L’herbe et les arbres bourgeonnent.|Prêtez votre parapluie, ou partagez-le.
Éveil des insectes|Les pêchers fleurissent.|Le loriot chante.|Le faucon est parti, le coucou est là.|Réveillez une vieille amitié par un petit message.
Équinoxe de printemps|Les hirondelles reviennent.|On entend de nouveau le tonnerre.|Des éclairs passent dans les nuages.|Partagez aujourd’hui une chose en deux parts égales.
Clarté pure|Les paulownias fleurissent.|Les mulots se cachent, les petits oiseaux sortent.|On revoit des arcs-en-ciel.|Pensez à quelqu’un qui n’est plus là et racontez une histoire à son sujet.
Pluie des grains|Les lentilles d’eau commencent à pousser.|Les tourterelles roucoulent et lissent leurs plumes.|Une huppe se pose dans le mûrier.|Arrosez une plante dont personne ne s’occupe.
Début de l’été|Grenouilles et grillons se font entendre la nuit.|Les vers de terre sortent du sol.|Les courges grimpent un peu chaque jour.|Laissez un peu d’eau fraîche pour les oiseaux.
Petite plénitude|Le laiteron fleurit.|Les herbes fines sèchent à la chaleur.|Le blé est presque mûr.|Dites merci pour une chose qui suffit déjà.
Grains en épi|Les jeunes mantes éclosent.|La pie-grièche commence à crier.|Le merle se tait.|Prenez une petite tâche à quelqu’un de très occupé.
Solstice d’été|Les cerfs perdent leurs bois.|Les cigales commencent à chanter.|La pinellie pousse au bord du champ.|Profitez de la longue lumière pour marcher doucement avec quelqu’un.
Petite chaleur|Même le vent est chaud.|Les grillons cherchent l’ombre des murs.|Les jeunes faucons apprennent à voler haut.|Offrez à boire à quelqu’un qui travaille dehors.
Grande chaleur|Les lucioles sortent des vieilles herbes.|La terre est humide et l’air est lourd.|De grandes pluies vont et viennent.|Demandez à un voisin âgé s’il supporte bien la chaleur.
Début de l’automne|Le premier vent frais arrive.|Une brume blanche couvre le matin.|La cigale d’automne chante.|Donnez une chose qui ne vous a pas servi cet été.
Fin de la chaleur|Les faucons alignent leurs prises.|Le ciel et la terre s’apaisent.|Le grain est mûr.|Laissez passer quelqu’un devant vous aujourd’hui.
Rosée blanche|Les oies sauvages arrivent du nord.|Les hirondelles partent vers le sud.|Les oiseaux font leurs réserves pour l’hiver.|Apportez à quelqu’un quelque chose de chaud le matin.
Équinoxe d’automne|Le tonnerre se tait.|Les insectes ferment leur porte avec de la terre.|Les étangs baissent.|Aujourd’hui, écoutez aussi longtemps que vous parlez.
Rosée froide|Les dernières oies arrivent comme des invitées.|Les moineaux se font rares, les palourdes couvrent la grève.|Les chrysanthèmes s’ouvrent, tout jaunes.|Rappelez à quelqu’un de bien se couvrir.
Descente du givre|Les chiens sauvages alignent leurs prises.|Les feuilles jaunissent et tombent.|Les insectes baissent la tête pour dormir.|Ramassez quelques déchets parmi les feuilles mortes.
Début de l’hiver|Une glace mince se forme sur l’eau.|La terre commence à geler.|Les faisans se font rares, de grandes palourdes bordent la mer.|Cuisinez un peu plus et partagez.
Petite neige|L’arc-en-ciel se cache.|Le ciel et la terre s’éloignent.|Tout ferme sa porte, c’est l’hiver.|Donnez un manteau chaud que vous ne portez plus.
Grande neige|Même l’oiseau d’hiver se tait.|Les tigres se cherchent.|Les pousses d’iris percent la neige.|Dégagez le chemin pour ceux qui viendront après vous.
Solstice d’hiver|Les vers de terre s’enroulent dans le sol.|Le cerf des marais perd ses bois.|Les sources commencent à bouger sous la terre.|Appelez quelqu’un qui mange peut-être seul.
Petit froid|Les oies pensent à leur maison du nord.|Les pies commencent leur nid.|Les faisans commencent à crier.|Laissez quelques graines pour les oiseaux d’hiver.
Grand froid|Les poules couvent leurs œufs.|Les faucons volent haut et vite dans le vent froid.|La glace est la plus épaisse au milieu du lac.|Couchez-vous tôt et laissez un souci attendre le printemps.`),
    moon: ['Nouvelle lune', 'Premier croissant de lune', 'Premier quartier de lune', 'Lune croissante', 'Pleine lune', 'Lune décroissante', 'Dernier quartier de lune', 'Dernier croissant de lune'],
    today: 'Aujourd’hui', back: 'Revenir à aujourd’hui', earlier: 'Cinq jours plus tôt', later: 'Cinq jours plus tard', five: 'Ces cinq jours', act: 'Un petit geste', year: 'L’année en vingt-quatre périodes solaires', hint: 'Faites glisser le soleil, ou utilisez les flèches, pour parcourir l’année.', line: 'Une ligne pour aujourd’hui', own: 'Facultatif et privé. Quitter la page efface vos mots.',
    note: 'Les signes de la nature viennent d’un vieux livre chinois, Les Soixante-douze phases, et décrivent les saisons du nord de la Chine. Votre appareil calcule la place du soleil et de la lune. Rien ici ne prédit l’avenir.', source: 'D’où cela vient'
  },
  es: {
    terms: lines(`
Inicio de la primavera|El viento del este derrite el hielo.|Los insectos dormidos empiezan a moverse.|Los peces suben y nadan bajo el hielo.|Abre una ventana y saluda a la primera persona que encuentres.
Agua de lluvia|Las nutrias ordenan sus peces en la orilla.|Los gansos salvajes vuelan al norte.|La hierba y los árboles echan brotes.|Presta tu paraguas o compártelo.
Despertar de los insectos|Florecen los melocotoneros.|Canta la oropéndola.|El halcón se ha ido y ha llegado el cuco.|Despierta una vieja amistad con un mensaje corto.
Equinoccio de primavera|Vuelven las golondrinas.|Se oye otra vez el trueno.|Hay relámpagos entre las nubes.|Comparte hoy algo en dos partes iguales.
Claridad pura|Florecen las paulonias.|Los topillos se esconden y salen los pajaritos.|Vuelven a verse arcoíris.|Recuerda a alguien que ya no está y cuenta una historia suya.
Lluvia de los granos|Las lentejas de agua empiezan a crecer.|Las tórtolas arrullan y se alisan las plumas.|Una abubilla se posa en la morera.|Riega una planta que nadie cuida.
Inicio del verano|De noche suenan ranas y grillos.|Las lombrices salen de la tierra.|Las calabaceras trepan un poco cada día.|Deja un poco de agua fresca para los pájaros.
Pequeña plenitud|Florece la cerraja.|Las hierbas finas se secan con el calor.|El trigo está casi maduro.|Da las gracias por algo que ya es suficiente.
Grano en espiga|Nacen las pequeñas mantis.|El alcaudón empieza a llamar.|El mirlo se queda en silencio.|Quítale una pequeña tarea a alguien muy ocupado.
Solsticio de verano|Los ciervos mudan sus astas.|Las cigarras empiezan a cantar.|La pinelia crece al borde del campo.|Aprovecha la luz larga para pasear despacio con alguien.
Pequeño calor|Hasta el viento es cálido.|Los grillos descansan a la sombra del muro.|Los halcones jóvenes aprenden a volar alto.|Ofrece algo fresco a quien trabaja al aire libre.
Gran calor|Las luciérnagas salen de la hierba vieja.|La tierra está húmeda y el aire pesa.|Van y vienen grandes lluvias.|Pregunta a un vecino mayor cómo lleva el calor.
Inicio del otoño|Llega el primer viento fresco.|Por la mañana hay niebla blanca.|Canta la cigarra de otoño.|Regala algo que no usaste este verano.
Fin del calor|Los halcones ordenan sus presas.|El cielo y la tierra se aquietan.|El grano está maduro.|Deja hoy que alguien pase antes que tú.
Rocío blanco|Los gansos salvajes llegan del norte.|Las golondrinas se van al sur.|Los pájaros guardan comida para el invierno.|Lleva a alguien algo caliente por la mañana.
Equinoccio de otoño|El trueno calla.|Los insectos cierran su puerta con tierra.|Los estanques bajan.|Escucha hoy tanto tiempo como hablas.
Rocío frío|Los últimos gansos llegan como invitados.|Hay pocos gorriones y muchas almejas en la orilla.|Se abren los crisantemos, todos amarillos.|Recuerda a alguien que se abrigue.
Caída de la escarcha|Los perros salvajes ordenan sus presas.|Las hojas amarillean y caen.|Los insectos bajan la cabeza para dormir.|Recoge algo de basura entre las hojas caídas.
Inicio del invierno|Se forma hielo fino en el agua.|La tierra empieza a helarse.|Hay pocos faisanes y grandes almejas junto al mar.|Cocina un poco más y compártelo.
Pequeña nieve|El arcoíris se esconde.|El cielo y la tierra se separan.|Todo cierra su puerta y es invierno.|Regala un abrigo que ya no uses.
Gran nieve|Hasta el pájaro de invierno calla.|Los tigres se buscan.|Los brotes de lirio asoman entre la nieve.|Despeja el camino para quien venga después.
Solsticio de invierno|Las lombrices se enroscan en la tierra.|El ciervo de los pantanos muda sus astas.|Los manantiales se mueven bajo tierra.|Llama a alguien que quizá coma solo.
Pequeño frío|Los gansos piensan en su hogar del norte.|Las urracas empiezan su nido.|Los faisanes empiezan a llamar.|Deja unas semillas para los pájaros de invierno.
Gran frío|Las gallinas incuban sus huevos.|Los halcones vuelan alto y rápido en el viento frío.|El hielo es más grueso en medio del lago.|Descansa pronto y deja que una preocupación espere a la primavera.`),
    moon: ['Luna nueva', 'Luna creciente fina', 'Cuarto creciente', 'Luna que crece', 'Luna llena', 'Luna que mengua', 'Cuarto menguante', 'Luna menguante fina'],
    today: 'Hoy', back: 'Volver a hoy', earlier: 'Cinco días antes', later: 'Cinco días después', five: 'Estos cinco días', act: 'Un pequeño gesto', year: 'El año en veinticuatro períodos solares', hint: 'Arrastra el sol, o usa las flechas, para recorrer el año.', line: 'Una línea para hoy', own: 'Opcional y privado. Al salir se borran tus palabras.',
    note: 'Las señales de la naturaleza vienen de un antiguo libro chino, Las setenta y dos fases, y describen las estaciones del norte de China. Tu dispositivo calcula dónde están el sol y la luna. Aquí nada predice tu suerte.', source: 'De dónde viene esto'
  },
  th: {
    terms: lines(`
เริ่มฤดูใบไม้ผลิ|ลมตะวันออกพัดมา น้ำแข็งเริ่มละลาย|แมลงที่หลับอยู่เริ่มขยับตัว|ปลาว่ายขึ้นมาใกล้แผ่นน้ำแข็ง|เปิดหน้าต่าง แล้วทักทายคนแรกที่ได้พบ
น้ำฝน|นากวางปลาที่จับได้เรียงไว้ริมฝั่ง|ห่านป่าบินกลับขึ้นเหนือ|หญ้าและต้นไม้เริ่มแตกหน่อ|ให้ใครสักคนยืมร่ม หรือกางร่มไปด้วยกัน
แมลงตื่น|ดอกท้อเริ่มบาน|นกขมิ้นร้องเพลง|เหยี่ยวหายไป นกคัคคูมาแทน|ส่งข้อความสั้น ๆ ถึงเพื่อนที่ไม่ได้คุยกันนาน
วสันตวิษุวัต|นกนางแอ่นกลับมา|ได้ยินเสียงฟ้าร้องอีกครั้ง|มีแสงฟ้าแลบในหมู่เมฆ|วันนี้แบ่งของสักอย่างเป็นสองส่วนเท่า ๆ กัน
ฟ้าใสกระจ่าง|ดอกพอโลเนียบาน|หนูนาหลบเข้าโพรง นกตัวน้อยออกมา|เห็นสายรุ้งอีกครั้ง|นึกถึงคนที่จากไป แล้วเล่าเรื่องของเขาสักเรื่อง
ฝนธัญญา|แหนเริ่มขึ้นบนผิวน้ำ|นกเขาขันและไซ้ขน|นกกะรางหัวขวานเกาะบนต้นหม่อน|รดน้ำต้นไม้ที่ไม่มีใครดูแล
เริ่มฤดูร้อน|กลางคืนมีเสียงกบและจิ้งหรีด|ไส้เดือนขึ้นมาจากดิน|เถาแตงเลื้อยสูงขึ้นทุกวัน|วางน้ำสะอาดไว้ให้นกสักหน่อย
เมล็ดเริ่มเต็ม|ผักขมป่าออกดอก|หญ้าเส้นเล็กเหี่ยวเพราะความร้อน|ข้าวสาลีใกล้สุก|กล่าวขอบคุณสิ่งหนึ่งที่พอดีอยู่แล้ว
รวงข้าวออก|ตั๊กแตนตำข้าวตัวน้อยฟักออกมา|นกอีเสือเริ่มร้อง|นกช่างเลียนเสียงเงียบไป|ช่วยงานเล็ก ๆ ให้คนที่กำลังยุ่ง
ครีษมายัน|กวางผลัดเขา|จักจั่นเริ่มร้อง|ต้นปั้นเซี่ยขึ้นริมทุ่ง|ใช้แสงยามเย็นที่ยาวนาน เดินช้า ๆ กับใครสักคน
ร้อนน้อย|แม้แต่ลมก็อุ่น|จิ้งหรีดหลบอยู่ในร่มเงากำแพง|เหยี่ยวหนุ่มหัดบินสูง|ยื่นน้ำเย็นให้คนที่ทำงานกลางแจ้ง
ร้อนมาก|หิ่งห้อยบินขึ้นจากพงหญ้าเก่า|ดินชื้น อากาศอบอ้าว|ฝนใหญ่มาเป็นครั้งคราว|ถามเพื่อนบ้านสูงวัยว่าอากาศร้อนอย่างนี้สบายดีไหม
เริ่มฤดูใบไม้ร่วง|ลมเย็นแรกพัดมา|ยามเช้ามีหมอกขาว|จักจั่นฤดูใบไม้ร่วงร้อง|มอบของที่ไม่ได้ใช้ในหน้าร้อนนี้ให้คนอื่น
สิ้นความร้อน|เหยี่ยววางเหยื่อเรียงไว้|ฟ้าและดินค่อย ๆ เงียบลง|ข้าวสุกแล้ว|วันนี้ให้ใครสักคนไปก่อน
น้ำค้างขาว|ห่านป่ามาจากทางเหนือ|นกนางแอ่นบินลงใต้|นกเก็บอาหารไว้สำหรับฤดูหนาว|นำของอุ่น ๆ ไปให้ใครสักคนในตอนเช้า
ศารทวิษุวัต|เสียงฟ้าร้องหยุดลง|แมลงใช้ดินปิดปากโพรง|น้ำในบึงค่อย ๆ ตื้น|วันนี้ฟังให้นานเท่ากับที่พูด
น้ำค้างเย็น|ห่านป่าฝูงสุดท้ายมาถึงเหมือนแขก|นกกระจอกน้อยลง หอยเต็มชายฝั่ง|ดอกเบญจมาศบานเหลืองอร่าม|เตือนใครสักคนให้ใส่เสื้ออุ่น ๆ
น้ำค้างแข็งแรก|หมาในวางเหยื่อเรียงไว้|ใบไม้เหลืองแล้วร่วง|แมลงก้มหัวเตรียมหลับ|เก็บขยะสักเล็กน้อยท่ามกลางใบไม้ร่วง
เริ่มฤดูหนาว|น้ำเริ่มมีน้ำแข็งบาง ๆ|ดินเริ่มแข็ง|ไก่ฟ้าหาดูยาก ริมทะเลมีหอยตัวใหญ่|ทำอาหารเผื่อสักหน่อย แล้วแบ่งให้คนอื่น
หิมะน้อย|สายรุ้งซ่อนตัว|ฟ้ากับดินดูห่างกัน|ทุกสิ่งปิดประตู ฤดูหนาวมาแล้ว|มอบเสื้อหนาที่ไม่ได้ใส่แล้วให้คนอื่น
หิมะมาก|แม้แต่นกฤดูหนาวก็เงียบ|เสือเริ่มมองหาคู่|หน่อไอริสแทงขึ้นจากหิมะ|กวาดทางให้คนที่จะเดินตามมา
เหมายัน|ไส้เดือนขดตัวอยู่ในดิน|กวางใหญ่ผลัดเขา|ตาน้ำใต้ดินเริ่มไหล|โทรหาคนที่อาจกำลังกินข้าวคนเดียว
หนาวน้อย|ห่านป่าคิดถึงบ้านทางเหนือ|นกสาลิกาปากดำเริ่มทำรัง|ไก่ฟ้าเริ่มขัน|ทิ้งเมล็ดพืชไว้ให้นกในฤดูหนาว
หนาวมาก|แม่ไก่เริ่มกกไข่|เหยี่ยวบินสูงและเร็วในลมหนาว|น้ำแข็งกลางทะเลสาบหนาที่สุด|พักผ่อนแต่หัวค่ำ ให้เรื่องกังวลสักเรื่องรอถึงฤดูใบไม้ผลิ`),
    moon: ['จันทร์ดับ', 'จันทร์เสี้ยวข้างขึ้น', 'จันทร์ครึ่งดวงข้างขึ้น', 'จันทร์ใกล้เต็มดวง', 'จันทร์เต็มดวง', 'จันทร์เริ่มแหว่ง', 'จันทร์ครึ่งดวงข้างแรม', 'จันทร์เสี้ยวข้างแรม'],
    today: 'วันนี้', back: 'กลับมาวันนี้', earlier: 'ห้าวันก่อน', later: 'ห้าวันถัดไป', five: 'ห้าวันนี้', act: 'ความดีเล็ก ๆ', year: 'หนึ่งปีในยี่สิบสี่ช่วงสุริยคติ', hint: 'ลากดวงอาทิตย์ หรือใช้ปุ่มลูกศร เพื่อเดินผ่านทั้งปี', line: 'หนึ่งบรรทัดสำหรับวันนี้', own: 'จะเขียนหรือไม่ก็ได้ มีเพียงคุณที่เห็น ออกจากหน้านี้แล้วข้อความจะหายไป',
    note: 'สัญญาณจากธรรมชาติมาจากหนังสือจีนเก่าแก่ว่าด้วยเจ็ดสิบสองช่วงฤดู และเล่าถึงฤดูกาลทางเหนือของจีน อุปกรณ์ของคุณคำนวณตำแหน่งดวงอาทิตย์และดวงจันทร์เอง ที่นี่ไม่มีการทำนายดวง', source: 'ที่มา'
  },
  ja: {
    terms: lines(`
立春|東の風が氷を解かしはじめる。|眠っていた虫が、かすかに動く。|魚が薄い氷のすぐ下まで上がってくる。|窓を開けて、今日最初に会う人にあいさつを。
雨水|かわうそが、とった魚を岸に並べる。|雁が北へ帰っていく。|草木が芽を出しはじめる。|傘を貸す。それとも、一本の傘に二人で入る。
啓蟄|桃の花が咲く。|うぐいすが鳴く。|鷹の姿が消え、かっこうが来る。|しばらく話していない友だちに、短いひと言を。
春分|つばめが帰ってくる。|遠くで春の雷が鳴る。|雲の中に稲妻が光る。|今日は何かを半分ずつ、分け合ってみる。
清明|桐の花が咲く。|野ねずみが隠れ、小鳥が出てくる。|雨のあとに虹が見えはじめる。|もう会えない人を思い出し、その人の話をひとつ。
穀雨|水の上に浮き草が生える。|鳩が鳴きながら羽を整える。|やつがしらが桑の木にとまる。|誰も世話をしていない草木に、水を。
立夏|夜になると、蛙や虫の声がする。|みみずが土から出てくる。|瓜のつるが、日ごとに伸びる。|小鳥のために、きれいな水を少し。
小満|のげしの花が咲く。|暑さに弱い草が枯れる。|麦がもうすぐ実る。|もう十分だと思えることに、ありがとうを。
芒種|かまきりの子が生まれる。|もずが鳴きはじめる。|まねの上手な鳥が静かになる。|忙しい人の用事を、ひとつ引き受ける。
夏至|鹿の角が落ちる。|せみが鳴きはじめる。|畑のそばに半夏が生える。|長い日の光の中を、誰かとゆっくり歩く。
小暑|風まで暖かい。|こおろぎが壁のかげで涼む。|若い鷹が、高く飛ぶことを覚える。|外で働く人に、冷たい飲み物を。
大暑|古い草むらから蛍が飛び立つ。|土は湿り、空気は重い。|ときどき大雨が通りすぎる。|年上のご近所さんに、暑さは大丈夫ですかと声を。
立秋|最初の涼しい風が吹く。|朝、白い霧がおりる。|ひぐらしが鳴く。|この夏使わなかったものを、ひとつ誰かに。
処暑|鷹が、とった鳥を並べる。|天も地も、静かになっていく。|稲が実る。|今日は誰かに、お先にどうぞ。
白露|雁が北からやって来る。|つばめが南へ帰る。|鳥たちが冬の食べ物をたくわえる。|朝、誰かに温かいものを。
秋分|雷が鳴らなくなる。|虫が土で戸をふさぐ。|池の水が浅くなる。|今日は、話した分だけ耳を傾ける。
寒露|最後の雁が、客のように着く。|すずめが減り、浜にははまぐり。|菊が黄色に咲く。|寒くなるから暖かくしてね、と誰かに。
霜降|山犬が、とった獲物を並べる。|葉が黄色くなって落ちる。|虫がみな頭を下げて眠りにつく。|落ち葉の中のごみを、いくつか拾う。
立冬|水に薄い氷が張る。|土が凍りはじめる。|きじの姿が減り、海辺に大きな貝。|少し多めに作って、分け合う。
小雪|虹が隠れて見えなくなる。|天と地が、遠く離れたように見える。|すべてが戸を閉じて、冬になる。|もう着ない暖かい服を、誰かに。
大雪|冬の鳥さえ鳴かない。|虎が相手を探しはじめる。|雪の中から、あやめの芽が出る。|あとから来る人のために、道の雪をのける。
冬至|みみずが土の中で丸くなる。|大鹿の角が落ちる。|地の下で泉が動きはじめる。|ひとりで食事をしているかもしれない人に、電話を。
小寒|雁が北のふるさとを思う。|かささぎが巣を作りはじめる。|きじが鳴きはじめる。|冬の小鳥のために、種を少し。
大寒|めんどりが卵を温める。|鷹が寒風の中を、高く速く飛ぶ。|湖の真ん中の氷がいちばん厚い。|早めに休んで、心配ごとをひとつ、春まで待たせる。`),
    moon: ['新月', '三日月', '上弦の月', '満ちていく月', '満月', '欠けていく月', '下弦の月', '夜明けの細い月'],
    today: '今日', back: '今日に戻る', earlier: '五日前へ', later: '五日先へ', five: 'この五日間', act: '小さな親切', year: '一年と二十四節気', hint: '太陽を動かすか、矢印キーで、一年をめぐります。', line: '今日のひと言を書く', own: '書かなくてもかまいません。見えるのはあなただけで、離れると消えます。',
    note: '自然のしるしは中国の古い書物『月令七十二候集解』によるもので、中国北部の四季を伝えています。太陽と月の位置は、お使いの機器が計算します。吉凶や運勢は占いません。', source: '出典'
  }
};
export const LOCALES = Object.keys(WORDS);
// A page of this site that goes well with each term.
export const PLACES = ['lantern', 'listen', 'send', 'litter-five', 'bless', 'tree', 'koi', 'pebbles', 'lamps', 'lotus', 'coastline-cleanup', 'lotus', 'wheel', 'breath', 'card', 'cushion', 'pebbles', 'tree', 'lamps', 'incense', 'muyu', 'send', 'winter-birds', 'breath'];
