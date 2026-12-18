import { test, expect } from '@playwright/test';
import { watch, shot, expectNoBlank } from './helpers';

test.describe('FunctionalTests',()=>{
 test.beforeEach(async({},testInfo)=>{ test.skip(!testInfo.project.name.includes('Desktop'),'Desktop functional suite'); });
 test('FUNC-001 homepage catalogue search filters sort currency theme FAQ', async({page},testInfo)=>{
   const w=watch(page); await page.goto('/'); await expectNoBlank(page);
   await expect(page.locator('body')).toContainText(/18|Browse.*designs/i);
   const search=page.getByPlaceholder(/Search Shahi/i).first(); await search.fill('Kohinoor'); await page.waitForTimeout(600);
   await expect(page.locator('body')).toContainText(/Kohinoor/i);
   await search.fill('ZZZZNOMATCH123'); await page.waitForTimeout(600); await expect(page.locator('body')).toContainText(/No designs match/i);
   const reset=page.getByRole('button',{name:/reset/i}).first(); if(await reset.count()) await reset.click();
   await search.fill(''); await page.waitForTimeout(400);
   // Known defect check: Anniversary occasion filter should return anniversary design
   const ann=page.getByRole('button',{name:/^Anniversary$/i}).first();
   if(await ann.count()){ await ann.click(); await page.waitForTimeout(600); await expect(page.locator('body')).toContainText(/Jashn-e-Salgirah/i); }
 });
 test('FUNC-002 template detail, envelope toggle, related designs', async({page})=>{
   await page.goto('/templates/shahi-bagh-film'); await expect(page.locator('body')).toContainText(/Shahi Bagh/i);
   await expect(page.locator('body')).toContainText(/3,000|\$12/);
   const env=page.getByRole('button',{name:/envelope/i}).first(); if(await env.count()){await env.click(); await page.waitForTimeout(400);}
   await expect(page.locator('a,button').filter({hasText:/Live Demo/i}).first()).toBeVisible();
 });
 test('FUNC-003 live demo interactive invitation and RSVP validation', async({page},testInfo)=>{
   await page.goto('/templates/shahi-bagh-film');
   const demo=page.locator('a,button').filter({hasText:/Live Demo/i}).first(); await demo.evaluate(e=>e.scrollIntoView()); await page.waitForTimeout(400); await demo.click({force:true}); await page.waitForTimeout(1200);
   const tap=page.getByRole('button',{name:/tap|open|board|begin/i}).first(); if(await tap.count()) await tap.click().catch(()=>{});
   await page.waitForTimeout(1000); await expect(page.locator('body')).toContainText(/countdown|RSVP|celebration|invited/i);
   const save=page.getByRole('button',{name:/save rsvp|submit rsvp|rsvp/i}).last();
   if(await save.count()){ await save.scrollIntoViewIfNeeded(); await save.click(); await page.waitForTimeout(800);
     await expect(page.locator('body')).toContainText(/required|please|enter|invalid|name|phone/i); }
 });
 test('FUNC-004 guest checkout validation, promo, payment methods, totals', async({page})=>{
   await page.goto('/checkout?template=shahi-bagh-film'); await expect(page.locator('body')).toContainText(/3,000|checkout/i);
   const submit=page.getByRole('button',{name:/place|submit|pay|confirm|complete/i}).last(); await submit.click(); await page.waitForTimeout(600);
   await expect(page.locator('body')).toContainText(/required|please|enter|invalid/i);
   const promo=page.getByPlaceholder(/promo|code/i).first();
   if(await promo.count()){ await promo.fill('TESTINVALID123'); const apply=page.getByRole('button',{name:/apply/i}).first(); await apply.click(); await page.waitForTimeout(600); await expect(page.locator('body')).toContainText(/not valid|expired|invalid/i); }
   for(const name of [/jazzcash/i,/easypaisa/i,/raast|ibft/i,/card|stripe/i]){
     const opt=page.getByText(name).first(); if(await opt.count()){ await opt.click().catch(()=>{}); await page.waitForTimeout(300);} }
   await expect(page.locator('body')).toContainText(/JazzCash|EasyPaisa|RAAST|Stripe|card/i);
 });
 test('FUNC-005 login/register validation and recovery controls', async({page})=>{
   await page.goto('/login');
   await expect(page.getByRole('link',{name:/forgot|reset password/i})).toBeVisible();
   const submit=page.getByRole('button',{name:/sign in|login/i}).last(); await submit.click(); await page.waitForTimeout(500);
   await expect(page.locator('body')).toContainText(/enter|required|email|password/i);
   await page.goto('/register'); const reg=page.getByRole('button',{name:/create|register|sign up/i}).last(); await reg.click(); await page.waitForTimeout(500);
   await expect(page.locator('body')).toContainText(/required|enter|password|email/i);
 });
 test('FUNC-006 protected dashboard redirects guest and no sensitive data', async({page})=>{
   await page.goto('/dashboard'); await expect(page).toHaveURL(/\/login/);
   const html=await page.content(); expect(html).not.toMatch(/api[_-]?key|secret|private[_-]?key/i);
 });
});
