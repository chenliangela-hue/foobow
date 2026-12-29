// The words. An account is an offer, never a need. What is kept is said before anything is asked for.
import { LOCALES, NAMES, pickLocale } from '../../together/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const T = {
  'zh-Hans': {
    title: '以灯为记', invite: '换一台设备，也能打开你的足迹。我们把六位数字寄到你的邮箱，每个数字点亮一盏灯。', optional: '不登录，也能使用全部内容。', virtual: '想象中的夜湖',
    email: '你的邮箱地址', age: '我已年满 16 岁。', agree: '我同意{terms}，并同意 Foobow 保存我的足迹。足迹可能让人猜到我的信仰。', terms: '使用约定与隐私说明', send: '把数字寄给我',
    sending: '你的灯正带着消息过湖。', skip: '不等了', code: '信里的六位数字，一字一灯。', to: '已寄往 {email}', field: '六位数字', again: '再寄一次', soon: '一分钟后可以再寄', sentAgain: '又寄出了一封。', other: '换一个邮箱', asking: '灯在认你……', opening: '灯认得你了。',
    pick: '选一个来自自然的名字。不必写真名。', before: '上一个名字', next: '下一个名字', take: '就叫这个名字', newcomer: '你好，{name}', back: '又见面了，{name}', kept: '在哪里登录，你的足迹就在哪里。', album: '去看我的足迹', rename: '换个名字',
    closed: '账号还没有开放。', closedNote: '现在不登录也能使用全部内容，足迹保存在这台设备上。', waking: '湖面正在亮起来……',
    eEmail: '这个邮箱地址好像不完整，请看一看。', eAgree: '请先勾选上面两项。', eCode: '这几个数字不对，或者已经过期。再看看信，或再寄一次。', eWait: '试的次数有点多。歇一刻钟再来。', eAway: '湖那边暂时没有回音。请稍后再试。', eSignin: '登录已过期，请重新登录。',
    home: '返回', language: '语言', sound: '打开声音', silence: '关闭声音', still: '这台设备显示静态画面。'
  },
  en: {
    title: 'By lamplight', invite: 'Open your album on another device too. We send six numbers to your email, and each one lights a lamp.', optional: 'Everything here works without signing in.', virtual: 'An imagined lake at night',
    email: 'Your email address', age: 'I am 16 or older.', agree: 'I agree to the {terms}, and to Foobow keeping my album. It may hint at what I believe in.', terms: 'terms and privacy notice', send: 'Send me the numbers',
    sending: 'Your lamp is carrying the message over the lake.', skip: 'Skip ahead', code: 'Six numbers from the email, one for each lamp.', to: 'Sent to {email}', field: 'Six numbers', again: 'Send it again', soon: 'Send again in a minute', sentAgain: 'Another email is on its way.', other: 'Use another address', asking: 'The lamps are looking at you…', opening: 'The lamps know you.',
    pick: 'Choose a name from nature. No real name is needed.', before: 'The name before', next: 'The next name', take: 'Take this name', newcomer: 'Welcome, {name}', back: 'Good to see you, {name}', kept: 'Your album is with you wherever you sign in.', album: 'Open my album', rename: 'Choose another name',
    closed: 'Accounts are not open yet.', closedNote: 'Everything works without one. Your album stays on this device.', waking: 'The lake is lighting up…',
    eEmail: 'This address looks incomplete. Please check it.', eAgree: 'Please tick both lines first.', eCode: 'These numbers do not fit, or they are too old. Check the email or send a new one.', eWait: 'That was a lot of tries. Please rest for a quarter of an hour.', eAway: 'No answer from across the lake. Please try again a little later.', eSignin: 'Your sign-in has ended. Please sign in again.',
    home: 'Back', language: 'Language', sound: 'Turn sound on', silence: 'Turn sound off', still: 'This device shows still pictures.'
  },
  fr: {
    title: 'À la lueur des lampes', invite: 'Retrouvez votre album sur un autre appareil. Nous envoyons six chiffres par e-mail, et chacun allume une lampe.', optional: 'Tout est accessible sans connexion.', virtual: 'Un lac imaginaire, la nuit',
    email: 'Votre adresse e-mail', age: 'J’ai 16 ans ou plus.', agree: 'J’accepte les {terms}, et que Foobow garde mon album. Il peut laisser deviner mes croyances.', terms: 'conditions et la confidentialité', send: 'M’envoyer les chiffres',
    sending: 'Votre lampe porte le message de l’autre côté du lac.', skip: 'Passer', code: 'Les six chiffres reçus, un pour chaque lampe.', to: 'Envoyé à {email}', field: 'Six chiffres', again: 'Renvoyer', soon: 'Renvoyer dans une minute', sentAgain: 'Un autre e-mail est en route.', other: 'Changer d’adresse', asking: 'Les lampes vous regardent…', opening: 'Les lampes vous reconnaissent.',
    pick: 'Choisissez un nom de la nature. Votre vrai nom n’est pas utile.', before: 'Nom précédent', next: 'Nom suivant', take: 'Prendre ce nom', newcomer: 'Bienvenue, {name}', back: 'Heureux de vous revoir, {name}', kept: 'Votre album vous suit partout où vous vous connectez.', album: 'Ouvrir mon album', rename: 'Choisir un autre nom',
    closed: 'Les comptes ne sont pas encore ouverts.', closedNote: 'Tout fonctionne sans compte. Votre album reste sur cet appareil.', waking: 'Le lac s’éclaire…',
    eEmail: 'Cette adresse semble incomplète. Vérifiez-la.', eAgree: 'Cochez d’abord les deux lignes.', eCode: 'Ces chiffres ne conviennent pas ou sont trop anciens. Relisez l’e-mail ou demandez-en un nouveau.', eWait: 'Cela fait beaucoup d’essais. Reposez-vous un quart d’heure.', eAway: 'Pas de réponse de l’autre rive. Réessayez un peu plus tard.', eSignin: 'Votre session est terminée. Reconnectez-vous.',
    home: 'Retour', language: 'Langue', sound: 'Activer le son', silence: 'Couper le son', still: 'Cet appareil affiche des images fixes.'
  },
  es: {
    title: 'A la luz de los faroles', invite: 'Abre tu álbum también en otro dispositivo. Te enviamos seis números por correo, y cada uno enciende un farol.', optional: 'Todo funciona sin iniciar sesión.', virtual: 'Un lago imaginario de noche',
    email: 'Tu correo electrónico', age: 'Tengo 16 años o más.', agree: 'Acepto las {terms}, y que Foobow guarde mi álbum. Puede dar a entender mis creencias.', terms: 'condiciones y la privacidad', send: 'Enviarme los números',
    sending: 'Tu farol lleva el mensaje al otro lado del lago.', skip: 'Continuar', code: 'Los seis números del correo, uno para cada farol.', to: 'Enviado a {email}', field: 'Seis números', again: 'Enviar otra vez', soon: 'Otra vez en un minuto', sentAgain: 'Otro correo va en camino.', other: 'Usar otro correo', asking: 'Los faroles te miran…', opening: 'Los faroles te conocen.',
    pick: 'Elige un nombre de la naturaleza. No hace falta el tuyo.', before: 'Nombre anterior', next: 'Nombre siguiente', take: 'Quedarme con este', newcomer: 'Te damos la bienvenida, {name}', back: 'Qué alegría verte, {name}', kept: 'Tu álbum va contigo donde inicies sesión.', album: 'Abrir mi álbum', rename: 'Elegir otro nombre',
    closed: 'Las cuentas aún no están abiertas.', closedNote: 'Todo funciona sin cuenta. Tu álbum se queda en este dispositivo.', waking: 'El lago se ilumina…',
    eEmail: 'Este correo parece incompleto. Revísalo.', eAgree: 'Marca primero las dos líneas.', eCode: 'Estos números no coinciden o ya caducaron. Mira el correo o pide uno nuevo.', eWait: 'Han sido muchos intentos. Descansa un cuarto de hora.', eAway: 'No hay respuesta del otro lado del lago. Inténtalo un poco más tarde.', eSignin: 'Tu sesión terminó. Inicia sesión de nuevo.',
    home: 'Volver', language: 'Idioma', sound: 'Activar sonido', silence: 'Silenciar', still: 'Este dispositivo muestra imágenes fijas.'
  },
  th: {
    title: 'ด้วยแสงโคม', invite: 'เปิดอัลบั้มของคุณบนอุปกรณ์อื่นได้ด้วย เราจะส่งตัวเลขหกตัวไปทางอีเมล แต่ละตัวจุดโคมหนึ่งดวง', optional: 'ใช้ได้ทุกอย่างโดยไม่ต้องเข้าสู่ระบบ', virtual: 'ทะเลสาบยามค่ำคืนในจินตนาการ',
    email: 'อีเมลของคุณ', age: 'ฉันอายุ 16 ปีขึ้นไป', agree: 'ฉันยอมรับ{terms} และยอมให้ Foobow เก็บอัลบั้มของฉัน ซึ่งอาจบอกเป็นนัยถึงความเชื่อของฉัน', terms: 'ข้อตกลงและประกาศความเป็นส่วนตัว', send: 'ส่งตัวเลขให้ฉัน',
    sending: 'โคมของคุณกำลังนำข้อความข้ามทะเลสาบ', skip: 'ข้าม', code: 'ตัวเลขหกตัวจากอีเมล ตัวละหนึ่งดวง', to: 'ส่งไปที่ {email} แล้ว', field: 'ตัวเลขหกตัว', again: 'ส่งอีกครั้ง', soon: 'ส่งใหม่ได้ในอีกหนึ่งนาที', sentAgain: 'ส่งอีเมลอีกฉบับแล้ว', other: 'ใช้อีเมลอื่น', asking: 'เหล่าโคมกำลังมองคุณ…', opening: 'เหล่าโคมจำคุณได้แล้ว',
    pick: 'เลือกชื่อจากธรรมชาติ ไม่ต้องใช้ชื่อจริง', before: 'ชื่อก่อนหน้า', next: 'ชื่อถัดไป', take: 'ใช้ชื่อนี้', newcomer: 'ยินดีต้อนรับ {name}', back: 'ดีใจที่ได้พบกันอีก {name}', kept: 'อัลบั้มอยู่กับคุณทุกที่ที่เข้าสู่ระบบ', album: 'เปิดอัลบั้มของฉัน', rename: 'เลือกชื่ออื่น',
    closed: 'บัญชียังไม่เปิดให้ใช้', closedNote: 'ใช้ได้ทุกอย่างโดยไม่ต้องมีบัญชี อัลบั้มอยู่ในอุปกรณ์นี้', waking: 'ทะเลสาบกำลังสว่างขึ้น…',
    eEmail: 'อีเมลนี้ดูไม่ครบ โปรดตรวจอีกครั้ง', eAgree: 'โปรดทำเครื่องหมายทั้งสองข้อก่อน', eCode: 'ตัวเลขไม่ตรงหรือหมดอายุแล้ว ดูอีเมลอีกครั้งหรือขอฉบับใหม่', eWait: 'ลองหลายครั้งแล้ว พักสักสิบห้านาทีก่อนนะ', eAway: 'ยังไม่มีคำตอบจากอีกฝั่งทะเลสาบ โปรดลองใหม่ภายหลัง', eSignin: 'การเข้าสู่ระบบหมดอายุแล้ว โปรดเข้าใหม่',
    home: 'กลับ', language: 'ภาษา', sound: 'เปิดเสียง', silence: 'ปิดเสียง', still: 'อุปกรณ์นี้แสดงภาพนิ่ง'
  },
  ja: {
    title: '灯りをしるべに', invite: 'ほかの端末でもアルバムを開けます。メールで六つの数字をお送りします。数字ひとつで、灯りがひとつともります。', optional: 'ログインしなくても、すべて使えます。', virtual: '想像の夜の湖',
    email: 'メールアドレス', age: '16歳以上です。', agree: '{terms}と、Foobow がアルバムを保存することに同意します。アルバムから信仰が推測されることがあります。', terms: '利用のきまりとプライバシー', send: '数字を送ってもらう',
    sending: 'あなたの灯りが、湖を渡って知らせを運んでいます。', skip: '先へ進む', code: 'メールの六つの数字を。ひとつにつき、灯りひとつ。', to: '{email} に送りました', field: '六つの数字', again: 'もう一度送る', soon: '一分後にもう一度送れます', sentAgain: 'もう一通お送りしました。', other: '別のアドレスを使う', asking: '灯りがあなたを見ています……', opening: '灯りがあなたを覚えました。',
    pick: '自然の名前をひとつ選んでください。本名はいりません。', before: '前の名前', next: '次の名前', take: 'この名前にする', newcomer: 'ようこそ、{name}さん', back: 'おかえりなさい、{name}さん', kept: 'ログインした先で、いつでもアルバムを開けます。', album: 'アルバムを開く', rename: '別の名前を選ぶ',
    closed: 'アカウントはまだ始まっていません。', closedNote: 'なくても、すべて使えます。アルバムはこの端末に残ります。', waking: '湖に灯りがともります……',
    eEmail: 'アドレスが途中のようです。ご確認ください。', eAgree: '先に二つの項目を選んでください。', eCode: '数字が合わないか、古くなっています。メールを確かめるか、もう一度送ってください。', eWait: '何度も試されたようです。十五分ほど休んでください。', eAway: '湖の向こうから返事がありません。少し後でお試しください。', eSignin: 'ログインが切れました。もう一度ログインしてください。',
    home: '戻る', language: '言語', sound: '音を出す', silence: '音を消す', still: 'この端末では静止画を表示しています。'
  }
};
export const COPY = T;
