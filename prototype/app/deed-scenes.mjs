import fish from './deed-scenes-water.mjs';
import birds from './deed-scenes-winter.mjs';
import care from './deed-scenes-care.mjs';
import terrain from './deed-scenes-terrain.mjs';

// Only an explicit pairing is playable. A category is never a fallback scene.
const scenes = new Map([
  ['release-fish', fish],
  ['winter-birds', birds],
  ['shelter-day', care],
  ['walk-neighbour-dog', care],
  ['elder-crosswalk', terrain],
  ['anonymous-blessing', terrain],
  ['coastline-cleanup', terrain],
]);
const sessions = new WeakMap();
let sequence = 0;

export function hasDeedScene(id) {
  return scenes.has(id);
}

// One captured pointer per round. All illustrators work in the same coordinates,
// independent of CSS size, browser zoom, pointer type and device pixel ratio.
function gestures(stage, game, signal, canAct) {
  const drag = typeof game.move === 'function';
  stage.toggleAttribute('data-drag', drag);
  let press = null;
  const scrolled = event => !drag && Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY) > 10;
  function position(event) {
    const { left, top, width, height } = stage.getBoundingClientRect();
    const x = Math.max(0, Math.min(360, (event.clientX - left) * 360 / width));
    const y = Math.max(0, Math.min(330, (event.clientY - top) * 330 / height));
    stage.style.setProperty('--touch-x', x / 3.6 + '%');
    stage.style.setProperty('--touch-y', y / 3.3 + '%');
    return { x, y };
  }
  function release() {
    const id = press?.pointerId;
    press = null;
    stage.removeAttribute('data-pressed');
    if (id != null && stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
  }
  function cancel(event) {
    if (!press || (event.pointerId != null && event.pointerId !== press.pointerId)) return;
    release();
    game.cancel?.();
  }
  stage.addEventListener('pointerdown', event => {
    if (!canAct() || event.button !== 0 || press || !event.isPrimary) return;
    press = event;
    stage.setPointerCapture(event.pointerId);
    stage.setAttribute('data-pressed', '');
    const point = position(event);
    game.down?.(point);
  }, { signal });
  stage.addEventListener('pointermove', event => {
    if (event.pointerId !== press?.pointerId || !canAct()) return;
    if (scrolled(event)) return cancel(event);
    game.move?.(position(event));
  }, { signal });
  stage.addEventListener('pointerup', event => {
    if (event.pointerId !== press?.pointerId) return;
    const rect = stage.getBoundingClientRect();
    if (!canAct() || scrolled(event) || event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) return cancel(event);
    release();
    game.up?.(position(event));
  }, { signal });
  stage.addEventListener('pointercancel', cancel, { signal });
  stage.addEventListener('lostpointercapture', cancel, { signal });
  window.addEventListener('blur', cancel, { signal });
  signal.addEventListener('abort', release, { once: true });
  return () => {
    if (canAct() && !press) game.activate();
  };
}

/**
 * Scene contract: paint a 360 × 330 stage; report {hint, action, count, total}
 * on entry and partial updates thereafter. Return activate() for the native
 * button and down/move/up({x,y}), cancel(), destroy() as needed. The caller
 * decides whether to offer a separate record action. No persistence here.
 */
export function mountDeedScene(target, { id, category, locale = 'en', title, water, onComplete, onReset }) {
  sessions.get(target)?.destroy();
  const create = scenes.get(id);
  if (!create) return null;

  const language = ['en', 'zh-Hans', 'fr', 'es', 'th', 'ja'].indexOf(locale);
  const t = (...words) => words[language] ?? words[0];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => motion.matches;
  const root = document.createElement('div');
  root.dataset.deedScene = id;
  root.setAttribute('role', 'group');
  if (title) root.setAttribute('aria-label', title);
  root.innerHTML = `
    <div class="deed-readout" role="status" aria-live="polite" aria-atomic="true">
      <span class="deed-measure" aria-hidden="true">
        <span class="deed-leaves"></span>
        <span data-deed-progress></span>
      </span>
      <span class="deed-announcement"></span>
      <span data-deed-hint></span>
    </div>
    <div class="deed-actions">
      <button type="button" data-deed-action></button>
      <button type="button" data-deed-reset>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
          <path d="M4.5 5v5H10M4.8 9.6A8 8 0 1 1 5.6 17" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>
        </svg>
        <span></span>
      </button>
    </div>`;
  const action = root.querySelector('[data-deed-action]');
  const reset = root.querySelector('[data-deed-reset]');
  const hint = root.querySelector('[data-deed-hint]');
  const progress = root.querySelector('[data-deed-progress]');
  const leaves = root.querySelector('.deed-leaves');
  const announcement = root.querySelector('.deed-announcement');
  hint.id = 'deed-hint-' + ++sequence;
  action.setAttribute('aria-describedby', hint.id);
  reset.title = t('Restart', '重新开始', 'Recommencer', 'Reiniciar', 'เริ่มใหม่', 'やり直す');
  reset.querySelector('span').textContent = reset.title;
  target.replaceChildren(root);

  // Keep both native controls in place (including focus) across every reset.
  // A fresh stage and abort signal isolate late updates from the previous round.
  const lifetime = new AbortController();
  let stopRound;
  function startRound() {
    stopRound?.();
    const stage = document.createElement('div');
    stage.dataset.deedStage = '';
    stage.setAttribute('aria-hidden', 'true');
    root.prepend(stage);
    const round = new AbortController();
    const { signal } = round;
    const state = { count: 0, total: 0, hint: '', action: '' };
    let complete = false;
    const canAct = () => !complete || state.continueAfterComplete;
    function update(patch) {
      if (signal.aborted) return;
      Object.assign(state, patch);
      const { count, total } = state;
      const finished = !complete && total > 0 && count >= total;
      if (finished) complete = true;
      root.dataset.complete = String(complete);
      root.dataset.count = String(count);
      root.dataset.total = String(total);
      if (hint.textContent !== state.hint) hint.textContent = state.hint;
      if (progress.textContent !== count + ' / ' + total) {
        progress.textContent = count + ' / ' + total;
        announcement.textContent = t(
          `${count} of ${total}.`, `已完成 ${count} 步，共 ${total} 步。`, `${count} sur ${total}.`,
          `${count} de ${total}.`, `${count} จาก ${total} ขั้นตอน`, `${total} ステップ中 ${count} ステップ完了。`
        );
        if (leaves.childElementCount !== total) {
          leaves.replaceChildren(...Array.from({ length: total }, () => document.createElement('i')));
        }
        [...leaves.children].forEach((leaf, index) => leaf.classList.toggle('filled', index < count));
      }
      action.setAttribute('aria-disabled', String(!canAct()));
      const label = canAct() ? state.action : t('Complete', '已完成', 'Terminé', 'Listo', 'เสร็จแล้ว', '完了');
      if (action.textContent !== label) action.textContent = label;
      if (finished) onComplete?.();
    }
    let game;
    const stopMotion = () => stage.getAnimations?.({ subtree: true }).forEach(animation => animation.cancel());
    stopRound = () => {
      round.abort();
      game?.destroy?.();
      stopMotion();
      stage.remove();
    };
    game = create({ stage, id, category, locale, t, signal, update, reduced, water });
    const activate = gestures(stage, game, signal, canAct);
    action.addEventListener('click', activate, { signal });
    motion.addEventListener('change', () => { if (reduced()) stopMotion(); }, { signal });
  }
  reset.addEventListener('click', () => {
    startRound();
    onReset?.();
  }, { signal: lifetime.signal });
  root.addEventListener('keydown', event => {
    if (event.repeat && event.key === 'Enter') event.preventDefault();
  }, { signal: lifetime.signal });
  const session = {
    destroy() {
      if (lifetime.signal.aborted) return;
      lifetime.abort();
      stopRound?.();
      root.remove();
      sessions.delete(target);
    },
  };
  sessions.set(target, session);
  try {
    startRound();
  } catch (error) {
    session.destroy();
    throw error;
  }
  return session;
}
