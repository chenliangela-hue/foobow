// Six voices beside the same imagined river. Nobody behind the window is seen.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title: ['纸鹤','The paper crane','La grue de papier','La grulla de papel','นกกระเรียนกระดาษ','紙の鶴'],
  place: ['汉口江边','Hankou riverside','Rive de Hankou','Ribera de Hankou','ริมน้ำฮั่นโข่ว','漢口の川辺'],
  virtual: ['想象中的书房','An imagined study','Un cabinet imaginé','Un estudio imaginado','ห้องหนังสือในจินตนาการ','想像の書斎'],
  invite: ['对岸还有一扇窗亮着。有人睡不着。','One window across the river is still lit. Somebody cannot sleep.','Une fenêtre brille encore sur l’autre rive. Quelqu’un ne dort pas.','Al otro lado del río aún hay una ventana encendida. Alguien no puede dormir.','ฝั่งตรงข้ามยังมีหน้าต่างบานหนึ่งสว่างอยู่ ใครบางคนยังนอนไม่หลับ','川向こうに、まだ灯りのついた窓がひとつ。眠れない人がいるようです。'],
  inviteHome: ['今夜，对岸又亮着一扇窗。','Tonight a window across the river is lit again.','Ce soir, une fenêtre s’éclaire à nouveau sur l’autre rive.','Esta noche vuelve a encenderse una ventana al otro lado del río.','คืนนี้ หน้าต่างฝั่งตรงข้ามสว่างขึ้นอีกครั้ง','今夜も、川向こうの窓に灯りがともっています。'],
  enter: ['坐到窗前','Sit by the window','S’asseoir à la fenêtre','Siéntate junto a la ventana','นั่งลงข้างหน้าต่าง','窓辺に座る'],
  hand: ['把纸角轻轻折过来','Fold the corner over, gently','Rabattez doucement le coin du papier','Dobla la esquina con cuidado','ค่อย ๆ พับมุมกระดาษเข้ามา','紙の角を、そっと折って'],
  first: ['折第一下','Make the first fold','Faire le premier pli','Haz el primer pliegue','พับครั้งแรก','ひと折りする'],
  second: ['再折一下','Fold it once more','Plier encore une fois','Dóblala una vez más','พับอีกครั้ง','もうひと折り'],
  last: ['折出翅膀','Fold the wings','Former les ailes','Pliega las alas','พับให้เป็นปีก','翼を折る'],
  undo: ['打开重折','Open it again','Déplier pour reprendre','Ábrela de nuevo','คลี่ออกแล้วพับใหม่','開いて折り直す'],
  folded: ['它好像在呼吸。','It seems to breathe.','On dirait qu’elle respire.','Parece que respira.','ดูเหมือนมันกำลังหายใจ','息をしているみたい。'],
  wake: ['去吧，替我去看看。','Go, and look in for me.','Va, prends de ses nouvelles pour moi.','Ve a ver cómo está, de mi parte.','ไปเถอะ ฝากไปดูเขาแทนฉันที','行っておいで。私のかわりに、様子を見てきて。'],
  fly: ['带着它飞。月光里，会有同伴来。','Lead it on. Others will come out of the moonlight.','Guidez-la. D’autres la rejoindront dans le clair de lune.','Guíala. Otras vendrán entre la luz de la luna.','พามันบินไป เดี๋ยวเพื่อน ๆ จะออกมาจากแสงจันทร์','導いてあげて。月明かりから、仲間がやってきます。'],
  turn: ['绕月亮一圈','Circle the moon','Faire le tour de la lune','Rodea la luna','บินวนรอบดวงจันทร์','月をひとまわり'],
  leave: ['飞向那扇窗','Fly to the window','Voler vers la fenêtre','Vuela hacia la ventana','บินไปที่หน้าต่างบานนั้น','あの窓へ飛ぶ'],
  wish: ['它们都到了。灯光慢慢柔下来。','They are all there. The light grows soft.','Elles sont toutes là. La lumière s’adoucit.','Ya están todas allí. La luz se vuelve suave.','ไปถึงกันหมดแล้ว แสงไฟค่อย ๆ นุ่มลง','みんな着きました。灯りがゆっくり、やわらいでいきます。'],
  gone: ['有人惦记着，夜就不那么长。','With somebody thinking of you, the night is not so long.','Quand quelqu’un pense à vous, la nuit paraît moins longue.','Cuando alguien piensa en ti, la noche no se hace tan larga.','เมื่อมีใครนึกถึง ค่ำคืนก็ไม่ยาวนานเท่าเดิม','誰かが気にかけている。それだけで、夜は少し短くなる。'],
  goneNote: ['也许今晚，可以给一个人发句话。','Perhaps there is somebody you could write to tonight.','Ce soir, vous pourriez peut-être écrire à quelqu’un.','Quizá esta noche puedas escribirle a alguien.','คืนนี้ อาจมีใครสักคนที่คุณอยากส่งข้อความไปหา','今夜、誰かにひと言、送ってみてもいいですね。'],
  cardLine: ['在想象中的书房折一只纸鹤，送向对岸的灯光','In an imagined study, a paper crane folded and sent towards a light across the river','Dans un cabinet imaginé, une grue de papier pliée pour une fenêtre sur l’autre rive','En un estudio imaginado, una grulla de papel rumbo a una luz al otro lado del río','ในห้องหนังสือแห่งจินตนาการ พับนกกระเรียนส่งไปหาแสงไฟอีกฝั่งน้ำ','想像の書斎で紙の鶴を折り、川向こうの灯りへ送りました'],
  sound: ['听水，听纸响','Hear the water and paper','Écouter l’eau et le papier','Oír el agua y el papel','ฟังเสียงน้ำและกระดาษ','水と紙の音を聴く'],
  again: ['再折一只纸鹤','Fold another crane','Plier une autre grue','Pliega otra grulla','พับนกกระเรียนอีกตัว','また鶴を折る'],
  home: ['返回','Go back','Retour','Volver','กลับ','戻る'],
  paused: ['江边静下来了','The riverside is still','La rive est immobile','La ribera está en calma','ริมน้ำหยุดนิ่ง','川辺は静止しています'],
  waking: ['书房正在醒来','The study is waking','Le cabinet s’éveille','El estudio despierta','ห้องหนังสือกำลังตื่น','書斎が目を覚ましています'],
  next: ['继续','Go on','Continuer','Seguir','ไปต่อ','先へ']
};
const controls = ['map','keep','kept','keptNot','local','card','pause','resume','silence','skip','language','still'];
export const COPY = Object.fromEntries(LOCALES.map((l,i) => [l, { ...Object.fromEntries(controls.map(k=>[k,LAKE[l][k]])), ...Object.fromEntries(Object.entries(rows).map(([k,r])=>[k,r[i]])) }]));
