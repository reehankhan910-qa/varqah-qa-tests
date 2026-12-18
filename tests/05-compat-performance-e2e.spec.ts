import { test, expect } from '@playwright/test';
import { watch, saveJson, expectNoBlank } from './helpers';
test.describe('ChromeCompatibilityTests + SafariCompatibilityTests',()=>{
 test('COMPAT smoke key pages render, fonts/images/forms work', async({page},testInfo)=>{
   const w=watch(page);
   for(const p of ['/','/templates','/templates/shahi-bagh-film','/checkout?template=shahi-bagh-film','/login']){
     const r=await page.goto(p,{waitUntil:'domcontentloaded'}); expect(r?.status(),p).toBeLessThan(400); await page.waitForTimeout(800); await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight)); await page.waitForTimeout(800); await expectNoBlank(page);
     const brokenImgs=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>(i as HTMLImageElement).complete&&(i as HTMLImageElement).naturalWidth===0&&(i as HTMLImageElement).src).map(i=>(i as HTMLImageElement).src));
     expect(brokenImgs,p).toEqual([]);
   }
   console.log(testInfo.project.name,'consoleErrors',w.consoleErrors,'failed',w.failed);
   expect(w.consoleErrors).toEqual([]);
 });
});
test.describe('PerformanceTests',()=>{
 test('PERF lab timings, resources, LCP/CLS on key pages', async({page},testInfo)=>{
   test.skip(testInfo.project.name!=='Chrome-Desktop','Lab perf once Chrome');
   const out:any[]=[];
   for(const p of ['/','/templates','/templates/shahi-bagh-film','/checkout?template=shahi-bagh-film']){
     await page.addInitScript(()=>{ (window as any).__vitals={lcp:0,cls:0};
       try{ new PerformanceObserver(l=>{for(const e of l.getEntries()) (window as any).__vitals.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true}); }catch{}
       try{ new PerformanceObserver(l=>{for(const e of l.getEntries() as any[]) if(!e.hadRecentInput) (window as any).__vitals.cls+=e.value;}).observe({type:'layout-shift',buffered:true}); }catch{}
     });
     const start=Date.now(); await page.goto(p,{waitUntil:'load'}); await page.waitForTimeout(1500);
     const data=await page.evaluate(()=>{ const nav=performance.getEntriesByType('navigation')[0] as any; const res=performance.getEntriesByType('resource') as any[];
       return {ttfb:nav?.responseStart||0,domContentLoaded:nav?.domContentLoadedEventEnd||0,load:nav?.loadEventEnd||0,resources:res.length,transferKB:Math.round(res.reduce((a,r)=>a+(r.transferSize||0),0)/1024),largest:res.sort((a,b)=>(b.transferSize||0)-(a.transferSize||0)).slice(0,5).map(r=>({name:r.name.slice(-90),kb:Math.round((r.transferSize||0)/1024)})),vitals:(window as any).__vitals}; });
     out.push({page:p,wallMs:Date.now()-start,...data});
   }
   saveJson('performance.json',out); console.log(JSON.stringify(out,null,2));
   for(const x of out){ expect(x.load).toBeLessThan(15000); expect(x.vitals.cls).toBeLessThan(0.25); }
 });
});
test.describe('EndToEndTests',()=>{
 test('E2E Journey A visitor browse to demo', async({page},testInfo)=>{
   test.skip(!testInfo.project.name.includes('Desktop'),'Desktop');
   await page.goto('/'); await page.locator('a[href="/templates"]').filter({visible:true}).first().click(); await page.waitForTimeout(700);
   await expect(page.locator('body')).toContainText(/design|template/i);
   await page.goto('/templates/shahi-bagh-film'); const demo=page.locator('a,button').filter({hasText:/Live Demo/i}).first(); await demo.evaluate(e=>e.scrollIntoView()); await page.waitForTimeout(400); await demo.click({force:true}); await page.waitForTimeout(1000);
   await expect(page.locator('body')).toContainText(/invited|celebration|RSVP|countdown/i);
 });
 test('E2E Journey B registered user automation', async({},testInfo)=>{
   test.skip(true,'Blocked in Playwright: saved Secure Vault login is not available to automation; covered separately in live browser retest');
 });
 test('E2E Journey C recipient demo invitation', async({page},testInfo)=>{
   await page.goto('/templates/shahi-bagh-film'); const demo=page.locator('a,button').filter({hasText:/Live Demo/i}).first(); await demo.evaluate(e=>e.scrollIntoView()); await page.waitForTimeout(400); await demo.click({force:true}); await page.waitForTimeout(1200);
   await expect(page.locator('body')).toContainText(/invited|celebration|RSVP|countdown/i);
 });
});
