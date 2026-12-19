// Reflections never enter the saved app state. Only the visitor reads the draft.
function createWishes() {
  const root = document.getElementById("screen-wishes");
  const field = root.querySelector("textarea");
  const reply = root.querySelector("output");
  const options = root.querySelector(".wish-options");
  const titles = ["Wishes","心愿","Vœux","Deseos","อธิษฐาน","願い"];
  const practices = [
    ["祈福","A blessing", "愿你今日多一分轻松。想把这句话送给谁？", "May today feel a little lighter. Who comes to mind?"],
    ["求善意","Ask for kindness", "想一位你信任的人。今天希望对方怎样陪伴你？","Think of someone you trust. What small kindness could you ask of them today?"],
    ["今日黄历","Lunar calendar","看看窗外，今天的天气适合做哪件小事？","Look outside. What small act suits the weather today?"],
    ["求灵签","Draw a lot","松间月。把一件不急的事放到明天，今晚会有什么不同？","Moon through the pines. What could wait until tomorrow?"],
    ["求八字","Eight characters","回想一路陪你长大的习惯，哪一个值得留下？","What habit from your early years would you keep?"],
    ["周公解梦","Dream reflection","醒来时，哪一种感受留得最久？","Which feeling stayed with you after waking?"],
    ["宝宝起名","Baby names","从山水草木里，选一个寄托希望的字。","Choose a word from nature that carries a hope for this child."],
    ["占卜","Symbols","如果答案还没出现，今天有什么可以先试一小步？","While the answer is unclear, what small thing could you try?"]
  ];
  const lots = [
    practices[3].slice(2),
    ["溪水。绕过眼前的石头，还有哪条路可走？","Stream. What other route could take you around this obstacle?"],
    ["归舟。今天有什么小事让你有回家的感觉？","Returning boat. What made you feel at home today?"]
  ];
  let selected = 0;
  let zh;
  function clear() {
    field.value = "";
    reply.textContent = "";
  }
  function select(index) {
    selected = index;
    clear();
    [...options.children].forEach((b,i)=>b.setAttribute("aria-pressed", String(i === index)));
    root.querySelector("#wishLabel").textContent = practices[index][zh ? 0 : 1];
    root.querySelector("#reflect").textContent = index === 3 ? (zh ? "抽一签" : "Draw a lot") : (zh ? "读一段寄语" : "Read a reflection");
  }
  function render(locale) {
    zh = locale === "zh-Hans";
    const name = titles[I18N.locales.indexOf(locale)] || titles[0];
    document.querySelector("#topNav [data-target=wishes]").textContent = name;
    root.querySelector("h2").textContent = name;
    root.querySelector("p").textContent = zh ? "借传统习俗静思片刻。这里只提供寄语，不做预测或命理推算。" : "These traditions offer prompts for reflection. There are no predictions or personal calculations.";
    root.querySelector("small").textContent = zh ? "可以留空。文字仅自己可见，切换主题或离开即清空。" : "Writing is optional and private. Changing topics or leaving clears your words.";
    root.querySelector("#clearWish").textContent = zh ? "清空" : "Clear";
    options.replaceChildren(...practices.map((pair,i)=>{
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = pair[zh ? 0 : 1];
      b.onclick = () => select(i);
      return b;
    }));
    const draft = field.value;
    select(selected);
    field.value = draft;
  }
  root.querySelector("#reflect").onclick = () => {
    const index = zh ? 0 : 1;
    let message = practices[selected][index + 2];
    if (selected === 3) message = lots[Math.floor(Math.random()*lots.length)][index];
    if (selected === 2) {
      const date = new Intl.DateTimeFormat(zh ? "zh-CN" : "en", {calendar:"chinese",month:"long",day:"numeric"}).format(new Date());
      message = date + " · " + message;
    }
    reply.textContent = message;
  };
  root.querySelector("#clearWish").onclick = () => { clear(); field.focus(); };
  window.addEventListener("pagehide",clear);
  return { render, clear };
}
