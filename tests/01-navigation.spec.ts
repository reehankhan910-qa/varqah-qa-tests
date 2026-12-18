import { test, expect } from '@playwright/test';
import { BASE, watch, saveJson, expectNoBlank, shot } from './helpers';

test.describe('NavigationTests + LinkValidationTests',()=>{
 test('NAV-001 dynamic crawl discovers and loads accessible internal URLs', async({request},testInfo)=>{
   test.skip(!['Chrome-Desktop'].includes(testInfo.project.name),'Crawl once on Chrome desktop'); test.setTimeout(300_000);
   const seeds=['/','/templates','/occasions','/guides']; const found=new Set<string>(seeds);
   for(const seed of seeds){ const r=await request.get(seed); const html=await r.text();
     for(const m of html.matchAll(/href="([^"]+)"/g)){ const h=m[1].replace(/&amp;/g,'&'); try{ const u=new URL(h,BASE); if(u.origin===BASE && !u.pathname.startsWith('/_next') && !/\.(png|jpg|jpeg|webp|svg|ico|woff2|css|js|webmanifest)$/i.test(u.pathname)) found.add(u.pathname+u.search); }catch{} } }
   const urls=[...found].slice(0,160); const inventory:any[]=[];
   for(let i=0;i<urls.length;i+=8){ await Promise.all(urls.slice(i,i+8).map(async path=>{ let status=0,title='',error='';
     try{ const r=await request.get(path,{timeout:30000}); status=r.status(); const html=await r.text(); title=(html.match(/<title>([^<]+)<\/title>/i)||[])[1]||''; if(html.length<500) error='Near-blank HTML'; }
     catch(e:any){ error=String(e.message||e).slice(0,250); }
     inventory.push({url:BASE+path,status,title,error}); })); }
   saveJson('url-inventory.json',inventory);
   const broken=inventory.filter(x=>x.status>=400||x.error);
   console.log(`CRAWL total=${inventory.length} broken=${broken.length}`); console.log(JSON.stringify(broken,null,2));
   expect(inventory.length).toBeGreaterThan(40);
   expect(broken,JSON.stringify(broken,null,2)).toEqual([]);
 });
 test('NAV-002 logo, header, footer and back/forward navigation', async({page},testInfo)=>{
   await page.goto('/templates'); await expectNoBlank(page);
   const logo=page.locator('header a[href="/"], a[href="/"]').filter({visible:true}).first(); await expect(logo).toBeVisible(); await logo.click({force:true}); await page.waitForTimeout(1000); await expect(page).toHaveURL(/varqah\.ink\/?(#.*)?$/);
   await page.goBack(); await expect(page).toHaveURL(/\/templates/); await page.goForward(); await expect(page).toHaveURL(/varqah\.ink\/?(#.*)?$/);
   for(const path of ['/occasions','/guides','/privacy','/terms','/refunds','/login','/register']){
     const r=await page.goto(path); expect(r?.status(),path).toBeLessThan(400); await expectNoBlank(page);
   }
 });
 test('LINK-001 homepage external/share links have valid destinations', async({page,request},testInfo)=>{
   test.skip(testInfo.project.name!=='Chrome-Desktop','Once');
   await page.goto('/'); const hrefs=await page.locator('a[href]').evaluateAll(as=>[...new Set(as.map(a=>(a as HTMLAnchorElement).href))]);
   const external=hrefs.filter(h=>{try{return new URL(h).origin!==BASE}catch{return false}});
   const results:any[]=[];
   for(const h of external){ if(h.startsWith('mailto:')||h.includes('wa.me')){results.push({url:h,status:'href-only'});continue;}
     try{ const r=await request.get(h,{timeout:15000,maxRedirects:5}); results.push({url:h,status:r.status()}); }catch(e:any){results.push({url:h,status:'error',error:String(e.message).slice(0,200)});} }
   saveJson('external-links.json',results); console.log(JSON.stringify(results,null,2));
   expect(results.filter(r=>typeof r.status==='number'&&r.status>=400)).toEqual([]);
 });
 test('NAV-003 invalid routes show friendly not-found', async({page})=>{
   for(const p of ['/this-page-does-not-exist-qa','/templates/does-not-exist-qa','/i/does-not-exist-qa']){
     await page.goto(p); await expect(page.locator('body')).toContainText(/not found|not recognised/i);
   }
 });
});
