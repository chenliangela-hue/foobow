import { test, expect } from '@playwright/test';
import { withStaticServer } from '../helpers.mjs';
import { stillPictures } from './koi-helpers.mjs';

test.beforeEach(async ({page}) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:)/, route => route.abort());
});

test('the landscape and app share five destinations, a reachable player and private Back navigation',async ({page})=>{
  await withStaticServer(async base=>{
    await page.goto(base+'/?lang=zh-Hans');
    await expect(page.locator('#topNav a')).toHaveCount(5);
    const labels=await page.locator('#topNav a span').allTextContents();
    await page.locator('#quietMomentsCta').click();
    await expect(page.locator('#topNav button')).toHaveText(labels);
    await expect(page.locator('#lakeSong')).toBeVisible();
    await page.locator('#lakeSong').click();
    await page.locator('[data-paint=hill]').click();
    await page.locator('[data-target=wishes]').first().press('Enter');
    await expect(page).toHaveURL(/view=wishes/);
    await page.locator('#privateWish').fill('a-private-moment');
    await page.goBack();
    await expect(page.locator('#spotName')).toContainText('磨山');
    await expect(page.locator('#lakeSong')).toHaveAttribute('aria-pressed','true');
    await page.goForward();
    await expect(page.locator('#privateWish')).toHaveValue('');
    expect(await page.evaluate(()=>JSON.stringify([location.href,history.state,localStorage,sessionStorage]))).not.toContain('a-private-moment');
    await page.locator('#lakeSong').click();
    await page.locator('#languageSelect').selectOption('en');
    await page.reload();
    await expect(page.locator('#languageSelect')).toHaveValue('en');
    await expect(page.locator('#topNav [aria-current]')).toHaveText('Wishes');
  });
});

test('place list, real map and browser history use the same selected record',async ({page})=>{
  await stillPictures(page);
  await page.emulateMedia({reducedMotion:'reduce'});
  await withStaticServer(async base=>{
    await page.goto(base+'/app/?view=map&place=temple&lang=en');
    await expect(page.locator('#spotName')).toContainText('Guiyuan');
    await page.locator('#placeListMode').click();
    await expect(page.locator('.water-frame')).toBeHidden();
    await expect(page.locator('[data-visit=temple] button')).toHaveAttribute('aria-pressed','true');
    await page.locator('[data-visit=temple] button').press('Enter');
    await expect(page).toHaveURL(/\/play\/cushion\//);
    await expect(page.locator('#primary')).toHaveText('Step inside');
    await page.goBack();
    await expect(page.locator('.water-frame')).toBeHidden();
    await expect(page.locator('[data-visit=temple] button')).toHaveAttribute('aria-pressed','true');
    await page.locator('#mapModeInkBtn').click();
    await page.locator('[data-paint=lake]').press('Enter');
    await expect(page.locator('#spotName')).toContainText('East Lake');
    await page.locator('#mapModeOsmBtn').click();
    await expect(page.locator('[data-marker=lake]')).toHaveAttribute('aria-pressed','true');
    await page.locator('#spotActionBtn').click();
    await expect(page).toHaveURL(/\/play\/koi-release\//);
    await expect(page.locator('#whereFish')).toContainText('Kohaku');
    await page.goBack();
    await expect(page.locator('#spotActionBtn')).toBeVisible();
    await expect(page.locator('[data-paint=lake]')).toHaveAttribute('aria-pressed','true');
    await page.goForward();
    await expect(page.locator('#whereFish')).toContainText('Kohaku');
    await page.reload();
    await expect(page.locator('#whereFish')).toContainText('Kohaku');
    await page.locator('#back').click();
    await expect(page.locator('[data-paint=lake]')).toHaveAttribute('aria-pressed','true');
  });
});

test('editorial reading and the browser album work without an account',async ({page})=>{
  await withStaticServer(async base=>{
    await page.goto(base+'/app/?view=community&lang=en');
    await expect(page.locator('[data-story]')).toHaveCount(3);
    const title=page.locator('[data-story]').first();
    await title.press('Enter');
    await expect(page.locator('#storyPage')).toBeVisible();
    await expect(page.locator('#storyTitle')).toHaveText('The dry half of the bench');
    await expect(page.locator('#storyTitle')).toBeFocused();
    await expect(page.locator('#storyBody')).toContainText('Rain had just passed over the lake.');
    await expect(page).toHaveTitle('The dry half of the bench \u00b7 Foobow');
    await expect(page).toHaveURL(/view=community&page=stories&item=bench/);
    await expect(page.locator('#kindnessWall')).toBeHidden();
    await page.locator('#storyNext').focus();
    // Texts differ in length. Nothing jumps if the page keeps its scroll (wide, the text is centred)
    // or the reader's link keeps its place on the screen (phone, at the end of a page that grew or shrank).
    const view=()=>page.locator('#storyNext').evaluate(link=>[scrollY,link.getBoundingClientRect().top]);
    const before=await view();
    const jump=async()=>{ const now=await view(); return Math.min(...now.map((value,i)=>Math.abs(value-before[i]))); };
    await page.locator('#languageSelect').evaluate(select=>{
      select.value='fr';select.dispatchEvent(new Event('change',{bubbles:true}));
    });
    await expect(page).toHaveURL(/item=bench&lang=fr/);
    await expect(page.locator('#storyTitle')).toHaveText('L\u2019autre moiti\u00e9 du banc');
    await expect(page.locator('#storyNext')).toBeFocused();
    expect(await jump()).toBeLessThanOrEqual(1);
    await page.locator('#profileTheme [value=dark]').evaluate(input => {
      input.checked = true;
      input.dispatchEvent(new Event('change', {bubbles:true}));
    });
    await expect(page.locator('body')).toHaveClass(/dark/);
    await expect(page.locator('#storyNext')).toBeFocused();
    expect(await jump()).toBeLessThanOrEqual(1);
    await page.locator('#languageSelect').evaluate(select=>{
      select.value='en';select.dispatchEvent(new Event('change',{bubbles:true}));
    });
    await page.locator('#storyBack').click();
    await expect(page).toHaveURL(/view=community&page=stories(?:&lang=en)?$/);
    await expect(page.locator('#storyPage')).toBeHidden();
    await expect(title).toBeFocused();
    await page.locator('#storyGreeting').click();
    await expect(page.locator('#cardCaption')).toHaveValue('');
    await page.keyboard.press('Escape');
    await expect(page.locator('#storyGreeting')).toBeFocused();
    await page.locator('#topNav [data-target=profile]').click();
    await expect(page.locator('#albumTitle')).toBeInViewport();
    await page.locator('#sub a[href*="page=settings"]').click();
    await expect(page.locator('#readingSize')).toBeInViewport();
    await page.locator('#readingSize [value=large]').check();
    await expect(page.locator('#readingSize [value=large]')).toBeChecked();
    await page.locator('#profileTheme [value=dark]').check();
    await expect(page.locator('body')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('body')).toHaveClass(/dark/);
    await expect(page.locator('#screen-profile')).toBeVisible();
  });
});

test('a private reflection keeps its place across language and theme changes only',async ({page})=>{
  await withStaticServer(async base=>{
    await page.goto(base+'/app/?view=wishes&lang=en');
    const note=page.locator('#privateWish'), reply=page.locator('#wishReply');
    await note.fill('test-only reflection');
    await page.locator('#reflect').click();
    await expect(reply).toContainText('Who comes to mind');
    await page.locator('#profileTheme [value=dark]').evaluate(input => {
      input.checked = true;
      input.dispatchEvent(new Event('change', {bubbles:true}));
    });
    await expect(page.locator('body')).toHaveClass(/dark/);
    await expect(reply).toContainText('Who comes to mind',{timeout:1500});
    for (const [language,prompt] of Object.entries({'zh-Hans':'想把这句话',fr:'À qui',es:'¿En quién',th:'นึกถึงใคร',ja:'誰の顔'})) {
      await page.selectOption('#languageSelect',language);
      await expect(note).toHaveValue('test-only reflection');
      await expect(reply).toContainText(prompt);
      await expect(page.locator('#wishPrivacy')).not.toContainText('Writing is optional');
    }
    await page.locator('#topNav [data-target=profile]').click();
    await page.goBack();
    await expect(note).toHaveValue('');
    await expect(reply).toBeEmpty();
    expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain('test-only reflection');
  });
});

test('all five destinations fit the six supported languages',async ({page})=>{
  await withStaticServer(async base=>{
    await page.goto(base+'/app/?view=wishes');
    for(const lang of ['zh-Hans','en','fr','es','th','ja']){
      await page.selectOption('#languageSelect',lang);
      for(const target of ['profile','community','map','today','wishes']){
        await page.locator('#topNav [data-target='+target+']').click();
        await expect(page.locator('#screen-'+target)).toBeVisible();
        expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),lang+' '+target).toBeLessThanOrEqual(1);
      }
    }
  });
});

test('story links keep native new-tab behaviour and browser Back restores the picture link',async ({page,context})=>{
  await withStaticServer(async base=>{
    await page.goto(base+'/app/?view=community&lang=en');
    const link=page.locator('[data-story=bowls]');
    for(const options of [{modifiers:['Control']},{button:'middle'}]){
      const [other]=await Promise.all([context.waitForEvent('page'),link.click(options)]);
      await expect(other).toHaveURL(/view=community&page=stories&item=bowls/);
      await expect(other.locator('#storyTitle')).toHaveText('Two bowls for the walk home');
      await other.close();
      await expect(page.locator('#talesShelf')).toBeVisible();
    }
    await link.click();
    await expect(page.locator('#storyTitle')).toBeFocused();
    await page.goBack();
    await expect(link).toBeFocused();
    await expect(page.locator('#storyPage')).toBeHidden();
  });
});

test('Community stories and the folded wall work when storage is refused',async ({page})=>{
  await page.addInitScript(()=>{
    for(const key of ['localStorage','sessionStorage']) Object.defineProperty(window,key,{get(){throw new DOMException('Storage refused','SecurityError');}});
  });
  await withStaticServer(async base=>{
    await page.goto(base+'/app/?view=community&page=stories&item=stone&lang=en');
    await expect(page.locator('#storyTitle')).toHaveText('A stone in the stream');
    await expect(page.locator('#storyTitle')).toBeFocused();
    await page.locator('#languageSelect').selectOption('fr');
    await expect(page).toHaveURL(/item=stone&lang=fr/);
    await expect(page.locator('#storyTitle')).toHaveText('Une pierre dans le ruisseau');
    await page.locator('#storyBack').click();
    await expect(page.locator('[data-story=stone]')).toBeFocused();
    await expect(page.locator('#kindnessWall')).not.toHaveAttribute('open');
    await page.locator('#kindnessWall > summary').click();
    await expect(page.locator('#blessingInput')).toBeVisible();
    await page.locator('[data-story=bench]').click();
    await expect(page.locator('#kindnessWall')).toBeHidden();
    await page.locator('#storyBack').click();
    await expect(page.locator('#kindnessWall')).toHaveAttribute('open','');
  });
});
