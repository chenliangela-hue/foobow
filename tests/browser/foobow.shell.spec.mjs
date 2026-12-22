import { test, expect } from '@playwright/test';
import { withStaticServer } from '../helpers.mjs';

test.beforeEach(async ({page}) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:)/, route => route.abort());
});

test('the landscape and app share five destinations, a reachable player and private Back navigation',async ({page})=>{
  await withStaticServer(async base=>{
    await page.goto(base+'/?lang=zh-Hans');
    const labels=await page.locator('#siteNav a').allTextContents();
    await page.locator('#quietMomentsCta').click();
    await expect(page.locator('#topNav button')).toHaveText(labels);
    await expect(page.locator('#lakeSong')).toBeVisible();
    await page.locator('#lakeSong').click();
    await page.locator('[data-visit=hill]').click();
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
  await page.emulateMedia({reducedMotion:'reduce'});
  await withStaticServer(async base=>{
    await page.goto(base+'/app/?view=map&place=temple&lang=en');
    await expect(page.locator('#spotName')).toContainText('Guiyuan');
    await page.locator('#placeListMode').click();
    await expect(page.locator('.water-frame')).toBeHidden();
    await expect(page.locator('[data-visit=temple]')).toHaveAttribute('aria-pressed','true');
    await page.locator('[data-visit=lake]').press('Enter');
    await expect(page.locator('#spotName')).toContainText('East Lake');
    await page.locator('#mapModeOsmBtn').click();
    await expect(page.locator('[data-marker=lake]')).toHaveAttribute('aria-pressed','true');
    await page.locator('#spotActionBtn').click();
    await expect(page.locator('#ritualTitle')).toContainText('Kohaku');
    await page.goBack();
    await expect(page.locator('#spotActionBtn')).toBeFocused();
    await page.goForward();
    await expect(page.locator('#ritualTitle')).toContainText('Kohaku');
    await page.reload();
    await expect(page.locator('#ritualTitle')).toContainText('Kohaku');
    await page.locator('#returnMap').click();
    await expect(page.locator('[data-visit=lake]')).toHaveAttribute('aria-pressed','true');
  });
});

test('editorial reading and the browser album work without an account',async ({page})=>{
  await withStaticServer(async base=>{
    await page.goto(base+'/app/?view=community&lang=en');
    await expect(page.locator('[data-story]')).toHaveCount(3);
    const title=page.locator('[data-story]').first();
    await title.press('Enter');
    await expect(page.locator('#storyReader')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(title).toBeFocused();
    await page.locator('#storyGreeting').click();
    await expect(page.locator('#cardCaption')).toHaveValue('');
    await page.keyboard.press('Escape');
    await page.locator('#topNav [data-target=profile]').click();
    await expect(page.locator('#albumTitle')).toBeInViewport();
    await page.locator('[data-section=preferences]').click();
    await expect(page.locator('#readingSize')).toBeInViewport();
    await page.locator('#readingSize').click();
    await expect(page.locator('#seniorToggle')).toHaveAttribute('aria-pressed','true');
    await page.locator('#profileTheme').selectOption('dark');
    await expect(page.locator('body')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('body')).toHaveClass(/dark/);
    await expect(page.locator('#screen-profile')).toBeVisible();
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
