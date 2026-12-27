// Every word of the card page: zh-Hans, en, fr, es, th, ja. The lines to borrow come last.
export const LOCALES = ['zh-Hans', 'en', 'fr', 'es', 'th', 'ja'];
const rows = {
  title:   ['给谁一张心意卡', 'A card for someone', 'Une carte pour quelqu’un', 'Una tarjeta para alguien', 'การ์ดสักใบให้ใครสักคน', '誰かに一枚のカードを'],
  intro:   ['写一句话，选一幅景色，盖上红印。', 'Write one line, choose a view, press the red seal.', 'Écrivez une ligne, choisissez une vue, posez le sceau rouge.', 'Escribe una línea, elige un paisaje y pon el sello rojo.', 'เขียนหนึ่งประโยค เลือกหนึ่งภาพ แล้วประทับตราแดง', '一行書いて、景色を選び、朱の印を押します。'],
  field:   ['你想说的一句话', 'Your line', 'Votre ligne', 'Tu línea', 'ประโยคของคุณ', '伝えたい一行'],
  other:   ['借一句', 'Borrow a line', 'Emprunter une ligne', 'Tomar una línea prestada', 'ยืมสักประโยค', '言葉を借りる'],
  hint:    ['最多 80 字。请不要写个人信息。文字只在这台设备上变成图片，离开就清空。', 'Up to 80 characters. Leave out personal details. Your words become a picture on this device only, and are gone when you leave.', '80 caractères au plus, sans informations personnelles. Vos mots deviennent une image sur cet appareil seulement et disparaissent quand vous partez.', 'Hasta 80 caracteres, sin datos personales. Tus palabras se vuelven imagen solo en este dispositivo y desaparecen al salir.', 'ไม่เกิน 80 ตัวอักษร งดข้อมูลส่วนตัว ข้อความกลายเป็นภาพในเครื่องนี้เท่านั้น และหายไปเมื่อคุณออก', '80文字まで。個人情報は書かないでください。言葉はこの端末の中だけで絵になり、離れると消えます。'],
  views:   ['选一幅景色', 'Choose a view', 'Choisissez une vue', 'Elige un paisaje', 'เลือกภาพ', '景色を選ぶ'],
  press:   ['盖上印章', 'Press the seal', 'Poser le sceau', 'Poner el sello', 'ประทับตรา', '印を押す'],
  save:    ['保存图片', 'Save the picture', 'Enregistrer l’image', 'Guardar la imagen', 'บันทึกภาพ', '画像を保存'],
  share:   ['分享', 'Share', 'Partager', 'Compartir', 'แบ่งปัน', '共有'],
  change:  ['再改一改', 'Change it', 'La modifier', 'Cambiarla', 'แก้ไขอีกครั้ง', '書き直す'],
  done:    ['印盖好了。愿这份心意，轻轻到达。', 'It is sealed. May it arrive gently.', 'La carte est scellée. Qu’elle arrive en douceur.', 'Ya está sellada. Que llegue con suavidad.', 'ประทับตราแล้ว ขอให้ส่งถึงอย่างอ่อนโยน', '印を押しました。やさしく届きますように。'],
  saved:   ['图片已保存', 'The picture is saved', 'L’image est enregistrée', 'La imagen se ha guardado', 'บันทึกภาพแล้ว', '画像を保存しました'],
  short:   ['请写短一些，或去掉联系方式。', 'Please shorten your line, or remove contact details.', 'Raccourcissez la ligne ou retirez les coordonnées.', 'Acorta la línea o quita los datos de contacto.', 'โปรดเขียนให้สั้นลง หรือลบข้อมูลติดต่อ', '短くするか、連絡先を消してください。'],
  failed:  ['图片暂时做不出来。请选中文字复制。', 'The picture cannot be made right now. Select the text to copy it.', 'L’image n’est pas disponible. Sélectionnez le texte pour le copier.', 'Ahora no se puede crear la imagen. Selecciona el texto para copiarlo.', 'ยังสร้างภาพไม่ได้ โปรดเลือกข้อความเพื่อคัดลอก', '今は画像を作れません。文字を選んで写してください。']
};
const borrowed = {
  'zh-Hans': ['愿你今日安好。', '风起了，记得添衣。', '不急，慢慢来，春天会等你。', '想起你，心里就暖了。', '愿你眼里有光，心里有岸。'],
  en: ['May today be gentle with you.', 'No hurry. Spring will wait for you.', 'I thought of you, and the day grew warmer.', 'May you find a quiet shore tonight.', 'Thank you for being here.'],
  fr: ['Que cette journée te soit douce.', 'Rien ne presse. Le printemps t’attendra.', 'J’ai pensé à toi, et le jour s’est réchauffé.', 'Que ce soir t’offre une rive tranquille.', 'Merci d’être là.'],
  es: ['Que hoy sea un día amable contigo.', 'Sin prisa. La primavera te esperará.', 'Pensé en ti y el día se hizo más cálido.', 'Que esta noche encuentres una orilla tranquila.', 'Gracias por estar aquí.'],
  th: ['ขอให้วันนี้อ่อนโยนกับคุณ', 'ไม่ต้องรีบ ฤดูใบไม้ผลิจะรอคุณ', 'พอนึกถึงคุณ ใจก็อบอุ่นขึ้น', 'ขอให้คืนนี้คุณพบที่พักใจอันเงียบสงบ', 'ขอบคุณที่อยู่ตรงนี้'],
  ja: ['今日があなたにやさしい日でありますように。', '急がなくていい、春は待っています。', 'あなたを思うと、心があたたまります。', '今夜、静かな岸辺が見つかりますように。', 'ここにいてくれて、ありがとう。']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])), lines: borrowed[l] }]));
