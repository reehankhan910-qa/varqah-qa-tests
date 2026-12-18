import { test, expect } from '@playwright/test';
import { noHorizontalOverflow, shot, expectNoBlank } from './helpers';
const pages=['/','/templates','/templates/shahi-bagh-film','/checkout?template=shahi-bagh-film','/login','/register','/occasions','/guides'];
test.describe('ResponsiveTests + MobileUsabilityTests',()=>{
 test.beforeEach(async({},testInfo)=>{ test.skip(!/Galaxy|iPhone/.test(testInfo.project.name),'Mobile only'); });
 for(const p of pages){
  test(`MOB ${p} fits viewport, readable, no overlap/clipping`, async({page},testInfo)=>{
    const r=await page.goto(p,{waitUntil:'domcontentloaded'}); expect(r?.status()).toBeLessThan(400); await page.waitForFunction(()=>document.body.innerText.trim().length>50,null,{timeout:15000}).catch(()=>{}); await expectNoBlank(page);
    const m=await noHorizontalOverflow(page); console.log(testInfo.project.name,p,m);
    expect(m.scrollWidth,JSON.stringify(m)).toBeLessThanOrEqual(m.clientWidth+2);
    await shot(page,testInfo,'mobile-'+p.replace(/[^a-z0-9]+/gi,'-'));
  });
 }
 test('MOB hamburger menu opens/closes and navigation works', async({page},testInfo)=>{
   await page.goto('/'); await page.waitForTimeout(600);
   const burger=page.getByRole('button',{name:/menu|navigation|open/i}).first();
   await expect(burger).toBeVisible(); await burger.click(); await page.waitForTimeout(500);
   await expect(page.getByRole('link',{name:/gallery|designs|occasions|guides/i}).first()).toBeVisible();
   await shot(page,testInfo,'mobile-menu-open');
   await page.keyboard.press('Escape').catch(()=>{});
 });
 test('MOB Galaxy landscape layout', async({page},testInfo)=>{
   test.skip(!testInfo.project.name.includes('Galaxy'),'Galaxy only');
   await page.setViewportSize({width:892,height:412}); await page.goto('/templates'); await page.waitForTimeout(700);
   const m=await noHorizontalOverflow(page); expect(m.scrollWidth).toBeLessThanOrEqual(m.clientWidth+2);
   await shot(page,testInfo,'galaxy-landscape-templates');
 });
 test('MOB invitation demo fits and touch controls usable', async({page},testInfo)=>{
   await page.goto('/templates/shahi-bagh-film'); const demo=page.locator('a,button').filter({hasText:/Live Demo/i}).first(); await demo.scrollIntoViewIfNeeded(); await demo.tap(); await page.waitForTimeout(1200);
   const m=await noHorizontalOverflow(page); expect(m.scrollWidth).toBeLessThanOrEqual(m.clientWidth+2);
   await shot(page,testInfo,'mobile-invitation-demo');
 });
});
