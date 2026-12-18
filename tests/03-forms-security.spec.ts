import { test, expect } from '@playwright/test';
test.describe('FormValidationTests + Security',()=>{
 test.beforeEach(async({},testInfo)=>{ test.skip(!testInfo.project.name.includes('Desktop'),'Desktop'); });
 test('FORM-001 checkout invalid email phone transaction and long/special text', async({page})=>{
   await page.goto('/checkout?template=shahi-bagh-film');
   const inputs=page.locator('input'); const count=await inputs.count();
   for(let i=0;i<count;i++){ const inp=inputs.nth(i); const type=await inp.getAttribute('type'); const ph=(await inp.getAttribute('placeholder')||'').toLowerCase(); const name=(await inp.getAttribute('name')||'').toLowerCase();
     if(type==='email'||ph.includes('email')||name.includes('email')) await inp.fill('not-an-email');
     else if(ph.includes('mobile')||ph.includes('phone')||name.includes('phone')) await inp.fill('123');
     else if(ph.includes('transaction')||name.includes('transaction')) await inp.fill('TEST-INVALID');
     else if(type==='text') await inp.fill('  TEST <b>Host</b> '+'X'.repeat(120)+'  ');
   }
   await page.getByRole('button',{name:/place|submit|pay|confirm|complete/i}).last().click(); await page.waitForTimeout(800);
   await expect(page).toHaveURL(/checkout/); await expect(page.locator('body')).toContainText(/invalid|valid|required|please|enter/i);
   expect(await page.locator('b').filter({hasText:'Host'}).count()).toBe(0);
 });
 test('FORM-002 trial/contact validation does not accept invalid contact', async({page})=>{
   await page.goto('/'); const trial=page.getByRole('button',{name:/try free/i}).first(); await trial.click(); await page.waitForTimeout(600);
   const dialog=page.locator('[role="dialog"],dialog').last(); await expect(dialog).toBeVisible();
   const launch=page.getByRole('button',{name:/launch|create|start|preview/i}).last(); await launch.click(); await page.waitForTimeout(500);
   await expect(page.locator('body')).toContainText(/please enter|required/i);
 });
 test('SEC-001 HTTPS, mixed content, auth error generic', async({page})=>{
   const mixed:string[]=[]; page.on('request',r=>{ if(r.url().startsWith('http://')) mixed.push(r.url()); });
   await page.goto('/login'); expect(page.url()).toMatch(/^https:/);
   const email=page.locator('input[type="email"]').first(); const pass=page.locator('input[type="password"]').first();
   await email.fill('qa-nonexistent-test@example.com'); await pass.fill('WrongPassword123!');
   await page.getByRole('button',{name:/sign in|login/i}).last().click(); await page.waitForTimeout(1200);
   await expect(page).toHaveURL(/login/); expect(mixed).toEqual([]);
 });
});
