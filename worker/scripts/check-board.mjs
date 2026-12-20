import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch();
try {
 for(const width of [390,1440]){
  const p=await browser.newPage({viewport:{width,height:844}});
  p.on("pageerror",e=>console.error(e.message.slice(0,160)));
  p.setDefaultTimeout(18000);
  await p.goto("https://agrodeo.github.io/aplica-career-path/?build="+Date.now());
  const board=p.locator("#vacantes");
  await board.locator("article").first().waitFor();
  await board.locator("input").fill("Argentina");
  const row=board.locator("article").first();
  await row.waitFor();
  const url=await row.locator("a").first().getAttribute("href");
  assert.match(url,/^https:\/\/(job-boards\.greenhouse\.io|boards\.greenhouse\.io|jobs\.ashbyhq\.com)\//);
  console.log(width,await row.innerText(),url);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await row.locator("a").last().click();
  await p.waitForURL("**/onboarding*");
  await p.locator(".sheet-step").first().waitFor();
  console.log("Onboarding",width,(await p.locator("body").innerText()).slice(0,200));
  await p.getByRole("button",{name:"Continuar",exact:true}).click();
  await p.getByRole("button",{name:"Completar a mano"}).click();
  await p.getByPlaceholder("Un resultado concreto").fill("Ejemplo de prueba para la vista previa");
  await p.getByRole("button",{name:"Ver mi CV"}).click();
  await p.getByText("Ejemplo de prueba para la vista previa",{exact:true}).waitFor();
  assert.equal(await p.getByRole("link",{name:/Abrir formulario de/}).getAttribute("href"),url);
  console.log("Preview matched original application URL",width);
  const suggestions=p.getByRole("region",{name:"Vacantes sugeridas"});
  await suggestions.getByRole("button",{name:/Elegir/}).first().click();
  const changed=await p.getByRole("link",{name:/Abrir formulario de/}).getAttribute("href");
  assert(changed&&changed!==url);
  await p.getByText("Ejemplo de prueba para la vista previa",{exact:true}).waitFor();
  console.log("Switched job and kept profile",width,changed);
  await p.close();
 }
}finally{await browser.close()}
