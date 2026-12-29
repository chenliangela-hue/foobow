// The terms and the privacy notice for accounts, in plain words. A DRAFT until a lawyer has read it (docs/deployment.md, "Accounts").
// A change of meaning needs a new day here and in prototype/api/account.mjs (TERMS): people then agree again when they sign in.
export const DAY = '2026-12-29';
// Both must be filled in before accounts open: who runs Foobow, and the country where Supabase keeps the data. Never commit a private person's data without their yes.
export const RESPONSIBLE = '', COUNTRY = '';
const HELPERS = 'Supabase, Resend, Vercel';
export const TEXT = {
  en: {
    title: 'Terms and privacy notice', back: 'Back', language: 'Language', draft: 'This is a draft. A lawyer reads it before accounts open. Until then nobody can create an account.', of: 'Version of {day}', later: 'This will be named here before accounts open.',
    parts: [
      ['What Foobow is', ['Foobow is a quiet place to pause. Everything here is symbolic. We do not promise luck, merit, healing or any result, and Foobow does not replace medical or psychological help.', 'You need no account. Everything works without one.']],
      ['Your account', ['An account is for people aged 16 or older. It is for you alone.', 'You sign in with six numbers that we send to your email address. There is no password. Please do not pass the numbers on.', 'We may close an account that is used to attack or disturb the service.']],
      ['What we keep', ['Your email address, the name from nature you chose, your language, and the day you agreed to this text.', 'The visits you chose to keep: the place, the activity and the date. They may hint at what you believe in. That is why we ask for your clear agreement, and you can take it back at any time by deleting the account.']],
      ['Cards you share', ['Nothing is shared unless you do it. If you hang up a card, anyone who opens Foobow sees a scene, a sentence from our list, your name from nature and the month. Never your address, the day or a place where you are. A scene may hint at what you believe in.', 'You can take a card back at any time, and it is then erased. We also keep which lamps you lit, which cards you reported and whom you do not want to see. The person whose card it is never learns that it was you.', 'A reported card may be set aside while we look at it. We may take cards down, or pause sharing for everybody.']],
      ['What we do not keep', ['No password, no real name, no location, and no words you write in wishes or letters.', 'No advertising, no tracking, and we never sell anything about you.']],
      ['One cookie', ['When you sign in, one cookie keeps you signed in, for up to 60 days. It is needed for that and does nothing else. This device also remembers which visits are already in your account.']],
      ['Who helps us', [`${HELPERS}: they store the data, send the email and run the website for us. For technical reasons they see your network address. We hold it in memory only, for about ten minutes, to stop misuse.`, 'Country where the data is stored: {country}']],
      ['How long', ['As long as you have the account. When you delete it, your address, your name and your album are erased at once. Safety copies at our provider disappear about a week later.', 'An address that never entered its six numbers is erased after a day, when the next code is sent.', 'To stop guessing and floods we count how often numbers are sent or tried, under a mark made from the address, for one day at most.']],
      ['Your rights', ['On the Account page you can see everything, save a copy, change your name, and delete it all.', 'You can also write to us, and you can complain to the data protection authority where you live.']],
      ['Who is responsible', ['{responsible}', 'Write to us: {contact}']],
      ['Changes', ['If something important changes here, we ask you again.']]
    ]
  },
  'zh-Hans': {
    title: '使用约定与隐私说明', back: '返回', language: '语言', draft: '这是草稿。账号开放之前，会由律师审阅。在那之前，没有人可以注册账号。', of: '{day} 版', later: '账号开放之前会在这里写明。',
    parts: [
      ['Foobow 是什么', ['Foobow 是一个让人静下来的地方。这里的一切都是象征性的。我们不承诺好运、功德、疗愈或任何结果，Foobow 也不能代替医疗或心理帮助。', '你不需要账号。不登录也能使用全部内容。']],
      ['你的账号', ['账号供年满 16 岁的人使用，只归你自己用。', '登录时，我们把六位数字寄到你的邮箱。没有密码。请不要把数字告诉别人。', '如果账号被用来攻击或扰乱服务，我们可能会关闭它。']],
      ['我们保存什么', ['你的邮箱地址、你选的自然名字、你的语言，以及你同意本说明的日期。', '你选择保存的足迹：地点、活动和日期。它们可能让人猜到你的信仰，所以我们需要你的明确同意。你随时可以删除账号，收回同意。']],
      ['你分享的心笺', ['除非你自己分享，否则什么都不会公开。挂出一张心笺后，打开 Foobow 的任何人都能看到：一幅画面、我们列表里的一句话、你的自然名字和月份。绝不会显示你的邮箱、日期或你所在的地方。画面可能让人猜到你的信仰。', '你随时可以收回心笺，收回后即被清除。我们还会保存你点亮了哪些灯、举报了哪些心笺、不想看到谁。心笺的主人不会知道是你。', '被举报的心笺，可能会在我们查看期间暂时不公开。我们可以撤下心笺，也可以暂停所有人的分享。']],
      ['我们不保存什么', ['不保存密码、真名和位置，也不保存你在心愿或书信里写下的文字。', '没有广告，没有跟踪，也绝不出售任何关于你的信息。']],
      ['一个 Cookie', ['登录后，有一个 Cookie 让你保持登录，最长 60 天。它只做这一件事。这台设备还会记住哪些足迹已经在账号里。']],
      ['谁在帮助我们', [`${HELPERS}：它们替我们存放数据、发送邮件和运行网站。出于技术原因，它们会看到你的网络地址。我们只在内存里保留约十分钟，用来防止滥用。`, '数据存放的国家：{country}']],
      ['保存多久', ['只要你还有账号，就一直保存。删除账号时，邮箱、名字和足迹会立即清除。服务商的安全备份大约一周后消失。', '从未输入六位数字的邮箱，会在一天之后、下一次发送数字时清除。', '为了防止猜测和滥发，我们会用由邮箱生成的记号计算发送和输入数字的次数，最多保留一天。']],
      ['你的权利', ['在账号页面，你可以查看全部内容、保存副本、更换名字，也可以全部删除。', '你也可以写信给我们，或向你所在地的数据保护机构投诉。']],
      ['谁负责', ['{responsible}', '写信给我们：{contact}']],
      ['变更', ['如果这里有重要变化，我们会再次征求你的同意。']]
    ]
  },
  fr: {
    title: 'Conditions et confidentialité', back: 'Retour', language: 'Langue', draft: 'Ceci est un projet. Un juriste le relit avant l’ouverture des comptes. D’ici là, personne ne peut créer de compte.', of: 'Version du {day}', later: 'Ce point sera précisé ici avant l’ouverture des comptes.',
    parts: [
      ['Ce qu’est Foobow', ['Foobow est un lieu calme pour faire une pause. Tout y est symbolique. Nous ne promettons ni chance, ni mérite, ni guérison, ni résultat, et Foobow ne remplace pas une aide médicale ou psychologique.', 'Vous n’avez pas besoin de compte. Tout fonctionne sans.']],
      ['Votre compte', ['Un compte est réservé aux personnes de 16 ans ou plus. Il est pour vous seul.', 'Vous vous connectez avec six chiffres envoyés à votre adresse e-mail. Il n’y a pas de mot de passe. Ne transmettez pas ces chiffres.', 'Nous pouvons fermer un compte qui sert à attaquer ou à perturber le service.']],
      ['Ce que nous gardons', ['Votre adresse e-mail, le nom de la nature que vous avez choisi, votre langue et le jour où vous avez accepté ce texte.', 'Les visites que vous avez choisi de garder : le lieu, l’activité et la date. Elles peuvent laisser deviner vos croyances. C’est pourquoi nous demandons votre accord explicite, que vous pouvez retirer à tout moment en supprimant le compte.']],
      ['Les cartes que vous partagez', ['Rien n’est partagé sans vous. Si vous accrochez une carte, toute personne qui ouvre Foobow voit une scène, une phrase de notre liste, votre nom de la nature et le mois. Jamais votre adresse, le jour ni un lieu où vous êtes. Une scène peut laisser deviner vos croyances.', 'Vous pouvez reprendre une carte à tout moment ; elle est alors effacée. Nous gardons aussi quelles lampes vous avez allumées, quelles cartes vous avez signalées et les personnes que vous ne voulez pas voir. L’auteur d’une carte n’apprend jamais de qui il s’agit.', 'Une carte signalée peut être mise de côté le temps que nous la regardions. Nous pouvons retirer des cartes ou suspendre le partage pour tout le monde.']],
      ['Ce que nous ne gardons pas', ['Ni mot de passe, ni vrai nom, ni position, ni les mots écrits dans vos vœux ou vos lettres.', 'Pas de publicité, pas de suivi, et nous ne vendons jamais rien à votre sujet.']],
      ['Un cookie', ['Quand vous vous connectez, un cookie vous garde connecté, 60 jours au plus. Il sert uniquement à cela. Cet appareil retient aussi quelles visites sont déjà dans votre compte.']],
      ['Qui nous aide', [`${HELPERS} : ils conservent les données, envoient l’e-mail et font fonctionner le site pour nous. Pour des raisons techniques, ils voient votre adresse réseau. Nous la gardons seulement en mémoire, environ dix minutes, contre les abus.`, 'Pays où les données sont conservées : {country}']],
      ['Combien de temps', ['Aussi longtemps que vous avez le compte. Quand vous le supprimez, votre adresse, votre nom et votre album sont effacés aussitôt. Les copies de sécurité de notre prestataire disparaissent environ une semaine plus tard.', 'Une adresse qui n’a jamais saisi ses six chiffres est effacée après un jour, lors de l’envoi du code suivant.', 'Pour empêcher les essais au hasard et les envois en masse, nous comptons les envois et les essais de chiffres sous une marque tirée de l’adresse, un jour au plus.']],
      ['Vos droits', ['Sur la page Compte, vous pouvez tout voir, enregistrer une copie, changer de nom et tout supprimer.', 'Vous pouvez aussi nous écrire, et vous adresser à l’autorité de protection des données de votre pays.']],
      ['Qui est responsable', ['{responsible}', 'Nous écrire : {contact}']],
      ['Changements', ['Si quelque chose d’important change ici, nous vous redemanderons votre accord.']]
    ]
  },
  es: {
    title: 'Condiciones y privacidad', back: 'Volver', language: 'Idioma', draft: 'Esto es un borrador. Un abogado lo revisa antes de abrir las cuentas. Hasta entonces nadie puede crear una cuenta.', of: 'Versión del {day}', later: 'Se indicará aquí antes de abrir las cuentas.',
    parts: [
      ['Qué es Foobow', ['Foobow es un lugar tranquilo para hacer una pausa. Todo aquí es simbólico. No prometemos suerte, mérito, curación ni ningún resultado, y Foobow no sustituye la ayuda médica o psicológica.', 'No necesitas una cuenta. Todo funciona sin ella.']],
      ['Tu cuenta', ['La cuenta es para personas de 16 años o más. Es solo para ti.', 'Entras con seis números que enviamos a tu correo. No hay contraseña. No compartas esos números.', 'Podemos cerrar una cuenta que se use para atacar o perturbar el servicio.']],
      ['Qué guardamos', ['Tu correo, el nombre de la naturaleza que elegiste, tu idioma y el día en que aceptaste este texto.', 'Las visitas que elegiste guardar: el lugar, la actividad y la fecha. Pueden dar a entender tus creencias. Por eso pedimos tu acuerdo expreso, que puedes retirar en cualquier momento eliminando la cuenta.']],
      ['Las tarjetas que compartes', ['No se comparte nada si tú no lo haces. Si cuelgas una tarjeta, cualquiera que abra Foobow ve una escena, una frase de nuestra lista, tu nombre de la naturaleza y el mes. Nunca tu correo, el día ni un lugar donde estés. Una escena puede dar a entender tus creencias.', 'Puedes retirar una tarjeta en cualquier momento, y entonces se borra. También guardamos qué faroles encendiste, qué tarjetas denunciaste y a quién no quieres ver. La persona de la tarjeta nunca sabe que fuiste tú.', 'Una tarjeta denunciada puede quedar apartada mientras la revisamos. Podemos retirar tarjetas o pausar el uso compartido para todos.']],
      ['Qué no guardamos', ['Ni contraseña, ni nombre real, ni ubicación, ni las palabras que escribes en deseos o cartas.', 'Sin publicidad, sin seguimiento, y nunca vendemos nada sobre ti.']],
      ['Una cookie', ['Al iniciar sesión, una cookie mantiene tu sesión abierta, 60 días como máximo. Solo sirve para eso. Este dispositivo recuerda además qué visitas están ya en tu cuenta.']],
      ['Quién nos ayuda', [`${HELPERS}: guardan los datos, envían el correo y mantienen el sitio por nosotros. Por razones técnicas ven tu dirección de red. Nosotros la conservamos solo en memoria, unos diez minutos, para evitar abusos.`, 'País donde se guardan los datos: {country}']],
      ['Cuánto tiempo', ['Mientras tengas la cuenta. Al eliminarla, tu correo, tu nombre y tu álbum se borran al momento. Las copias de seguridad de nuestro proveedor desaparecen más o menos una semana después.', 'Un correo que nunca introdujo sus seis números se borra pasado un día, cuando se envía el siguiente código.', 'Para evitar intentos al azar y envíos masivos, contamos cuántas veces se envían o se prueban números, con una marca creada a partir del correo, durante un día como máximo.']],
      ['Tus derechos', ['En la página Cuenta puedes verlo todo, guardar una copia, cambiar de nombre y eliminarlo todo.', 'También puedes escribirnos y reclamar ante la autoridad de protección de datos de tu país.']],
      ['Quién es responsable', ['{responsible}', 'Escríbenos: {contact}']],
      ['Cambios', ['Si aquí cambia algo importante, te lo preguntaremos de nuevo.']]
    ]
  },
  th: {
    title: 'ข้อตกลงและประกาศความเป็นส่วนตัว', back: 'กลับ', language: 'ภาษา', draft: 'นี่คือฉบับร่าง ทนายความจะตรวจก่อนเปิดบัญชี ระหว่างนี้ยังไม่มีใครสร้างบัญชีได้', of: 'ฉบับวันที่ {day}', later: 'จะระบุไว้ที่นี่ก่อนเปิดบัญชี',
    parts: [
      ['Foobow คืออะไร', ['Foobow เป็นที่สงบสำหรับหยุดพัก ทุกอย่างที่นี่เป็นเชิงสัญลักษณ์ เราไม่รับประกันโชค บุญ การเยียวยา หรือผลใด ๆ และ Foobow ไม่แทนความช่วยเหลือทางการแพทย์หรือจิตใจ', 'คุณไม่จำเป็นต้องมีบัญชี ใช้ได้ทุกอย่างโดยไม่ต้องมี']],
      ['บัญชีของคุณ', ['บัญชีมีไว้สำหรับผู้ที่อายุ 16 ปีขึ้นไป และสำหรับคุณคนเดียว', 'คุณเข้าสู่ระบบด้วยตัวเลขหกตัวที่เราส่งไปทางอีเมล ไม่มีรหัสผ่าน โปรดอย่าบอกตัวเลขแก่ผู้อื่น', 'เราอาจปิดบัญชีที่ใช้โจมตีหรือรบกวนบริการ']],
      ['สิ่งที่เราเก็บ', ['อีเมล ชื่อจากธรรมชาติที่คุณเลือก ภาษา และวันที่คุณยอมรับข้อความนี้', 'การเยือนที่คุณเลือกเก็บ ได้แก่ สถานที่ กิจกรรม และวันที่ ซึ่งอาจบอกเป็นนัยถึงความเชื่อของคุณ เราจึงขอความยินยอมอย่างชัดแจ้ง และคุณถอนได้ทุกเมื่อโดยลบบัญชี']],
      ['การ์ดที่คุณแบ่งปัน', ['ไม่มีสิ่งใดถูกแบ่งปันหากคุณไม่ได้ทำเอง เมื่อคุณแขวนการ์ด ทุกคนที่เปิด Foobow จะเห็นภาพหนึ่งภาพ ประโยคหนึ่งจากรายการของเรา ชื่อจากธรรมชาติของคุณ และเดือน จะไม่เห็นอีเมล วันที่ หรือสถานที่ที่คุณอยู่ ภาพอาจทำให้เดาความเชื่อของคุณได้', 'คุณนำการ์ดกลับได้ทุกเมื่อ แล้วการ์ดจะถูกลบ เรายังเก็บว่าคุณจุดโคมดวงใด รายงานการ์ดใบใด และไม่ต้องการเห็นใคร เจ้าของการ์ดจะไม่มีวันรู้ว่าเป็นคุณ', 'การ์ดที่ถูกรายงานอาจถูกพักไว้ระหว่างที่เราตรวจดู เราอาจนำการ์ดลง หรือหยุดการแบ่งปันของทุกคนชั่วคราว']],
      ['สิ่งที่เราไม่เก็บ', ['ไม่เก็บรหัสผ่าน ชื่อจริง ตำแหน่งที่อยู่ หรือข้อความที่คุณเขียนในคำอธิษฐานและจดหมาย', 'ไม่มีโฆษณา ไม่มีการติดตาม และเราไม่ขายข้อมูลใด ๆ เกี่ยวกับคุณ']],
      ['คุกกี้หนึ่งชิ้น', ['เมื่อเข้าสู่ระบบ คุกกี้หนึ่งชิ้นจะทำให้คุณอยู่ในระบบได้นานสุด 60 วัน ใช้เพื่อสิ่งนี้เท่านั้น อุปกรณ์นี้ยังจำไว้ด้วยว่าการเยือนใดอยู่ในบัญชีแล้ว']],
      ['ใครช่วยเรา', [`${HELPERS} เก็บข้อมูล ส่งอีเมล และดูแลเว็บไซต์ให้เรา ด้วยเหตุผลทางเทคนิค ผู้ให้บริการเหล่านี้เห็นที่อยู่เครือข่ายของคุณ เราเก็บไว้ในหน่วยความจำเท่านั้นราวสิบนาที เพื่อป้องกันการใช้ในทางที่ผิด`, 'ประเทศที่เก็บข้อมูล: {country}']],
      ['เก็บนานเท่าใด', ['ตราบเท่าที่คุณยังมีบัญชี เมื่อลบบัญชี อีเมล ชื่อ และอัลบั้มจะถูกลบทันที สำเนาสำรองของผู้ให้บริการจะหายไปราวหนึ่งสัปดาห์ต่อมา', 'อีเมลที่ไม่เคยใส่ตัวเลขหกตัวจะถูกลบหลังหนึ่งวัน เมื่อมีการส่งรหัสครั้งถัดไป', 'เพื่อป้องกันการเดาและการส่งจำนวนมาก เรานับจำนวนครั้งที่ส่งหรือลองตัวเลข ด้วยเครื่องหมายที่สร้างจากอีเมล เก็บไว้ไม่เกินหนึ่งวัน']],
      ['สิทธิของคุณ', ['ในหน้าบัญชี คุณดูทุกอย่าง บันทึกสำเนา เปลี่ยนชื่อ และลบทั้งหมดได้', 'คุณยังเขียนถึงเรา หรือร้องเรียนต่อหน่วยงานคุ้มครองข้อมูลในที่ที่คุณอยู่ได้']],
      ['ผู้รับผิดชอบ', ['{responsible}', 'เขียนถึงเรา: {contact}']],
      ['การเปลี่ยนแปลง', ['หากมีเรื่องสำคัญเปลี่ยนไป เราจะขอความยินยอมจากคุณอีกครั้ง']]
    ]
  },
  ja: {
    title: '利用のきまりとプライバシー', back: '戻る', language: '言語', draft: 'これは下書きです。アカウントを始める前に、弁護士が確認します。それまでは誰もアカウントを作れません。', of: '{day} 版', later: 'アカウントを始める前に、ここに記します。',
    parts: [
      ['Foobow について', ['Foobow は、静かにひと休みする場所です。ここにあるものはすべて象徴です。幸運、功徳、癒やし、そのほかの結果をお約束するものではなく、医療や心理の支援に代わるものでもありません。', 'アカウントは必要ありません。なくても、すべて使えます。']],
      ['あなたのアカウント', ['アカウントは16歳以上の方のためのものです。ご本人だけがお使いください。', 'メールでお送りする六つの数字でログインします。パスワードはありません。数字を人に教えないでください。', 'サービスへの攻撃や妨害に使われたアカウントは、閉じることがあります。']],
      ['保存するもの', ['メールアドレス、選んだ自然の名前、言語、そしてこの文に同意した日。', 'あなたが残した記録：場所、活動、日付。ここから信仰が推測されることがあります。そのため、はっきりとした同意をお願いしています。同意は、アカウントを削除していつでも取り消せます。']],
      ['あなたが分かち合う便り', ['自分で選ばないかぎり、何も公開されません。便りを吊るすと、Foobow を開いた誰もが、風景ひとつ、私たちの一覧にあることばひとつ、あなたの自然の名前、そして月を見られます。メールアドレス、日にち、あなたのいる場所は決して表示されません。風景から、信じているものが推測されることがあります。', '便りはいつでも取り下げられ、そのとき消去されます。ともした灯り、報告した便り、表示しないことにした人も記録します。それがあなただったことは、便りの持ち主には伝わりません。', '報告された便りは、確認のあいだ表示を止めることがあります。便りを取り下げたり、全員の共有を一時止めたりすることもあります。']],
      ['保存しないもの', ['パスワード、本名、位置情報、そして願いや手紙に書いた言葉。', '広告も追跡もありません。あなたについての情報を売ることは決してありません。']],
      ['ひとつの Cookie', ['ログインすると、ひとつの Cookie が最長60日間ログインを保ちます。使い道はそれだけです。この端末は、どの記録がアカウントにあるかも覚えています。']],
      ['手伝ってくれる会社', [`${HELPERS}：データの保管、メールの送信、サイトの運営を任せています。技術上の理由で、あなたのネットワークアドレスが見えます。私たちは不正を防ぐため、メモリの中だけにおよそ十分間保持します。`, 'データを保管する国：{country}']],
      ['保存する期間', ['アカウントがあるあいだです。削除すると、アドレス、名前、アルバムはすぐに消えます。提供会社の予備の写しは、およそ一週間後に消えます。', '六つの数字が一度も入力されなかったアドレスは、一日を過ぎて次の数字が送られるときに消えます。', '推測や大量送信を防ぐため、メールアドレスから作った印で、数字を送った回数と試した回数を数えます。保存は長くて一日です。']],
      ['あなたの権利', ['アカウントのページで、すべてを見る、コピーを保存する、名前を変える、すべてを削除することができます。', '私たちに書いて知らせることも、お住まいの地域のデータ保護機関に申し立てることもできます。']],
      ['責任者', ['{responsible}', 'お問い合わせ：{contact}']],
      ['変更', ['大切な変更があるときは、もう一度同意をお願いします。']]
    ]
  }
};
