const {chromium}=require('C:/Users/youss/AppData/Local/Temp/pharmacy-qa/node_modules/playwright-core')
const {spawn}=require('node:child_process')
const assert=require('node:assert/strict')
const coast=process.argv[2]==='coast'
async function run(){
 const server=spawn(process.execPath,['scripts/preview.mjs'],{cwd:__dirname+'/storefront',env:{...process.env,PORT:'4197'},stdio:['ignore','pipe','inherit'],windowsHide:true})
 let browser
 try{
 await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('error',reject);server.once('exit',code=>reject(Error('Server exit '+code)))})
 browser=await chromium.launch({channel:'chrome',headless:true})
 const phone=!!process.argv[3],width=phone?Number(process.argv[3]):1440
 const page=await browser.newPage({viewport:{width,height:phone?740:940},isMobile:phone,hasTouch:phone}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 const origin='http://127.0.0.1:4197'
 await page.goto(origin,{waitUntil:'networkidle'})
 assert(await page.title().then(s=>s.includes(coast?'Coast':'Amina')))
 const links=await page.locator('a[href^="/"]').evaluateAll(els=>[...new Set(els.map(a=>a.href))])
 for(const url of links)assert.equal((await page.request.get(url)).status(),200,url)
 assert.equal(await page.locator('.chatlaunch').count(),coast?0:1)
 if(!coast){await page.locator(phone?'.mobileassistant':'.chatlaunch').click();await page.getByRole('button',{name:'CeraVe',exact:true}).click();await page.locator('.chatproduct').waitFor();await page.getByRole('button',{name:'Close',exact:true}).click()}
 await page.locator('.topinside button').click()
 assert.equal(await page.locator('html').getAttribute('dir'),'rtl')
 await page.setViewportSize({width:phone?width:390,height:844})
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.getByRole('button',{name:'القائمة',exact:true}).click()
 await page.locator('.mobilenav a').first().click()
 await page.locator('.product').first().waitFor()
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.locator('.topinside button').click()
 await page.goto(origin+'/search/?q=CeraVe')
 await page.locator('.product').first().waitFor()
 assert.equal(await page.locator('.product').count(),1)
 await page.locator('.heart').click()
 await page.locator('.pimage a').first().click()
 await page.getByRole('button',{name:'Add to bag',exact:true}).click()
 await page.goto(origin+'/cart/')
 await page.locator('.bagline').waitFor()
 if(!coast){await page.getByPlaceholder('CARE10').fill('CARE10');await page.getByRole('button',{name:'Apply',exact:true}).click();await page.getByText('Code applied').waitFor()}
 await page.getByRole('link',{name:'Continue to checkout'}).click()
 await page.getByLabel('Customer name').fill('Demo Customer')
 await page.getByLabel('Phone',{exact:true}).fill('01000000000')
 await page.getByLabel('Delivery address').fill('Demo street')
 await page.getByRole('button',{name:'Place demo order'}).click()
 await page.getByRole('heading',{name:'Order confirmation'}).waitFor()
 await page.getByText('Demo order received').waitFor()
 if(!coast){await page.getByRole('link',{name:'Track order',exact:true}).click();await page.getByText(/Simulated progress/).waitFor();await page.getByRole('button',{name:'Buy again'}).click();await page.goto(origin+'/cart/');await page.locator('.bagline').waitFor()}
 await page.goto(origin+'/favorites/')
 await page.locator('.product').waitFor()
 if(phone){
 for(const lang of ['en','ar']){
 if(await page.locator('html').getAttribute('lang')!==lang)await page.locator('.topinside button').tap()
 for(const route of ['/','/shop/','/search/','/category/skincare/','/product/1/','/cart/','/checkout/','/tracking/','/confirmation/','/branches/','/branches/sarayat/','/favorites/','/offers/','/about/','/contact/']){
 await page.goto(origin+route)
 await page.waitForTimeout(50)
 const measured=await page.evaluate(()=>({w:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}))
 if(measured.scroll>width)console.log(await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>document.documentElement.clientWidth+1).map(e=>[e.tagName,e.className,e.clientWidth,e.textContent.slice(0,35)]).slice(-20)))
 assert(measured.scroll<=width && measured.w===width,lang+' '+route+' '+JSON.stringify(measured))
 }
 await page.goto(origin)
 await page.locator('.mobileassistant').tap()
 const box=await page.locator('.chatpanel').boundingBox()
 assert(box.x>=0 && box.x+box.width<=width && box.y>=0)
 await page.locator('.chathead button').tap()
 }
 console.log('Passed phone controls and page width checks in both languages at '+width+'px.')
 }
 assert.deepEqual(errors,[])
 console.log((coast?'Coast':'Amina')+' passed: homepage links, branding and feature visibility, RTL mobile navigation, overflow, search, favourites, product details, bag persistence, checkout and confirmation.')
 }finally{await browser?.close();server.kill()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
