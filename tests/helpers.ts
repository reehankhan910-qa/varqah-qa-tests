import { Page, TestInfo, expect } from '@playwright/test';
import fs from 'fs'; import path from 'path';
export const BASE='https://varqah.ink';
export function watch(page:Page){
  const consoleErrors:string[]=[]; const failed:string[]=[];
  page.on('console',m=>{ if(m.type()==='error') consoleErrors.push(m.text().slice(0,500)); });
  page.on('pageerror',e=>consoleErrors.push(String(e).slice(0,500)));
  page.on('requestfailed',r=>failed.push(`${r.method()} ${r.url()} ${r.failure()?.errorText||''}`.slice(0,500)));
  page.on('response',r=>{ if(r.status()>=400) failed.push(`${r.status()} ${r.url()}`.slice(0,500)); });
  return {consoleErrors,failed};
}
export async function shot(page:Page,testInfo:TestInfo,name:string){
  const file=path.join('screenshots',`${testInfo.project.name}-${name}.png`.replace(/[^a-z0-9_.-]+/gi,'-'));
  await page.screenshot({path:file,fullPage:true}).catch(()=>{});
  await testInfo.attach(name,{path:file,contentType:'image/png'}).catch(()=>{});
  return file;
}
export async function noHorizontalOverflow(page:Page){
  return await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,bodyScrollWidth:document.body?.scrollWidth||0}));
}
export function saveJson(name:string,data:any){ fs.mkdirSync('results',{recursive:true}); fs.writeFileSync(path.join('results',name),JSON.stringify(data,null,2)); }
export async function expectNoBlank(page:Page){ const text=(await page.locator('body').innerText()).trim(); expect(text.length).toBeGreaterThan(50); return text; }
