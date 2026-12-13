// Keys correspond to the active session, never to the visual order of controls.
export const words = {
  en: {
    stream: ['After the Rain', 'Turn the channels to connect the spring on the left to the pond on the right.'],
    herbarium: ['The Herbarium', 'Turn over two tiles at a time and find six matching pairs.'],
    mosaic: ['Courtyard Mosaic', 'Choose a piece. Place its top row’s leftmost square in the tray. Fit all four pieces.'],
    back: 'Back to games', undo: 'Undo last piece', restart: 'New board',
    directions: ['north', 'east', 'south', 'west'], spring: 'Spring', pond: 'Pond', stone: 'Stone',
    start: 'The spring is on the left.', flow: 'The pond is flowing.', turns: 'turns',
    plants: ['Clover','Zinnia','Aster','Iris','Fern','Daisy'], covered: 'Covered tile', tile: 'tile',
    pairs: 'pairs', revealed: 'revealed', again: 'Try another pair.', collected: 'Collection complete.',
    colors: ['Clay','Ochre','Jade','Indigo'], row: 'Row', col: 'column', empty: 'empty',
    invalid: 'That piece does not fit there.', placed: 'pieces placed', selected: 'selected', complete: 'The mosaic is complete.'
  },
  'zh-Hans': {
    stream: ['雨后', '转动水渠，把左边的泉水引到右边的池塘。'],
    herbarium: ['植物标本册', '每次翻开两张卡片，找出六对相同的植物。'],
    mosaic: ['庭院花砖', '选一块花砖，点选它最上排最左格的位置，铺满整个方盘。'],
    back: '返回游戏', undo: '撤销上一步', restart: '再来一局',
    directions: ['北','东','南','西'], spring: '泉水', pond: '池塘', stone: '石头',
    start: '泉水在左边。', flow: '泉水流进池塘了。', turns: '步',
    plants: ['三叶草','百日菊','紫菀','鸢尾','蕨叶','雏菊'], covered: '未翻开的卡片', tile: '卡片',
    pairs: '对', revealed: '已翻开', again: '换一对试试。', collected: '标本收集完成。',
    colors: ['陶红','赭黄','玉绿','靛蓝'], row: '行', col: '列', empty: '空',
    invalid: '这里放不下这块花砖。', placed: '块已放好', selected: '已选择', complete: '花砖铺好了。'
  },
  fr: {
    stream: ['Après la pluie', 'Tournez les canaux pour relier la source à gauche à l’étang à droite.'],
    herbarium: ['L’herbier', 'Retournez deux cartes à la fois pour retrouver les six paires.'],
    mosaic: ['Mosaïque du patio', 'Choisissez une pièce et placez la case la plus à gauche de sa rangée du haut. Remplissez le plateau.'],
    back: 'Retour aux jeux', undo: 'Retirer la dernière pièce', restart: 'Rejouer',
    directions: ['nord','est','sud','ouest'], spring: 'Source', pond: 'Étang', stone: 'Pierre',
    start: 'La source se trouve à gauche.', flow: 'L’eau arrive dans l’étang.', turns: 'coups',
    plants: ['Trèfle','Zinnia','Aster','Iris','Fougère','Marguerite'], covered: 'Carte cachée', tile: 'carte',
    pairs: 'paires', revealed: 'visible', again: 'Essayez une autre paire.', collected: 'Herbier complet.',
    colors: ['Argile','Ocre','Jade','Indigo'], row: 'Ligne', col: 'colonne', empty: 'vide',
    invalid: 'La pièce ne rentre pas ici.', placed: 'pièces posées', selected: 'en cours', complete: 'La mosaïque est terminée.'
  },
  es: {
    stream: ['Tras la lluvia', 'Gira los canales para llevar el agua del manantial izquierdo al estanque de la derecha.'],
    herbarium: ['El herbario', 'Da la vuelta a dos fichas cada vez y encuentra las seis parejas.'],
    mosaic: ['Mosaico del patio', 'Elige una pieza. Coloca la primera casilla de la izquierda de su fila superior. Completa el tablero.'],
    back: 'Volver a los juegos', undo: 'Retirar la última pieza', restart: 'Otra partida',
    directions: ['norte','este','sur','oeste'], spring: 'Manantial', pond: 'Estanque', stone: 'Piedra',
    start: 'El manantial está a la izquierda.', flow: 'El agua llega al estanque.', turns: 'turnos',
    plants: ['Trébol','Zinia','Áster','Iris','Helecho','Margarita'], covered: 'Ficha oculta', tile: 'ficha',
    pairs: 'parejas', revealed: 'visible', again: 'Prueba otra pareja.', collected: 'Colección completa.',
    colors: ['Arcilla','Ocre','Jade','Índigo'], row: 'Fila', col: 'columna', empty: 'vacía',
    invalid: 'La pieza no cabe aquí.', placed: 'piezas colocadas', selected: 'en uso', complete: 'El mosaico está completo.'
  },
  th: {
    stream: ['หลังฝนตก', 'หมุนรางน้ำเพื่อเชื่อมตาน้ำทางซ้ายกับสระทางขวา'],
    herbarium: ['สมุดพรรณไม้', 'พลิกแผ่นภาพครั้งละสองแผ่น จับคู่ให้ครบหกคู่'],
    mosaic: ['โมเสกลานบ้าน', 'เลือกชิ้นกระเบื้องแล้วแตะช่องซ้ายสุดของแถวบนสุดของชิ้นนั้น วางให้ครบสี่ชิ้น'],
    back: 'กลับไปที่เกม', undo: 'ยกเลิกชิ้นล่าสุด', restart: 'เริ่มใหม่',
    directions: ['เหนือ','ตะวันออก','ใต้','ตะวันตก'], spring: 'ตาน้ำ', pond: 'สระ', stone: 'หิน',
    start: 'ตาน้ำอยู่ซ้ายมือ', flow: 'น้ำไหลถึงสระแล้ว', turns: 'ครั้ง',
    plants: ['โคลเวอร์','บานชื่น','แอสเตอร์','ไอริส','เฟิร์น','เดซี่'], covered: 'แผ่นที่ยังไม่เปิด', tile: 'แผ่น',
    pairs: 'คู่', revealed: 'เปิดแล้ว', again: 'ลองคู่อื่น', collected: 'เก็บครบแล้ว',
    colors: ['ดินเผา','เหลือง','หยก','คราม'], row: 'แถว', col: 'คอลัมน์', empty: 'ว่าง',
    invalid: 'ชิ้นนี้วางตรงนี้ไม่ได้', placed: 'ชิ้นที่วางแล้ว', selected: 'ที่เลือก', complete: 'โมเสกเสร็จแล้ว'
  },
  ja: {
    stream: ['雨上がり', '水路を回して、左の泉と右の池をつなぎましょう。'],
    herbarium: ['植物標本帳', '一度に2枚ずつめくって、同じ植物を6組見つけましょう。'],
    mosaic: ['中庭のモザイク', 'ピースを選び、一番上の列の左端を置くマスを押します。4つ並べて完成です。'],
    back: 'ゲームに戻る', undo: 'ひとつ戻す', restart: 'もう一度',
    directions: ['北','東','南','西'], spring: '泉', pond: '池', stone: '石',
    start: '左側に泉があります。', flow: '池に水が届きました。', turns: '手',
    plants: ['クローバー','ヒャクニチソウ','アスター','アヤメ','シダ','ヒナギク'], covered: '伏せた札', tile: '札',
    pairs: '組', revealed: 'をめくりました', again: '別の組を試しましょう。', collected: '標本がそろいました。',
    colors: ['赤土','黄土','翡翠','藍'], row: '行', col: '列', empty: '空き',
    invalid: 'ここには置けません。', placed: '個配置済み', selected: 'を選択中', complete: 'モザイクが完成しました。'
  }
};
