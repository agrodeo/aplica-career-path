import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch();
try {
 const fallback=await browser.newPage();
 await fallback.route("**/bolsa.json",r=>r.fulfill({status:200,contentType:"text/html",body:"<html></html>"}));
 await fallback.goto("https://agrodeo.github.io/aplica-career-path/?fallback="+Date.now());
 await fallback.getByRole("link",{name:"Ver vacantes",exact:true}).click();
 await fallback.locator("#vacantes article").first().waitFor({timeout:20000});
 console.log("Verified live inventory fallback");
 await fallback.close();
 for(const width of [390,1440]){
  const p=await browser.newPage({viewport:{width,height:844}});
  p.on("pageerror",e=>console.error(e.message.slice(0,160)));
  p.setDefaultTimeout(18000);
  await p.goto("https://agrodeo.github.io/aplica-career-path/?build="+Date.now());
  const board=p.locator("#vacantes");
  assert.equal(await board.count(),0);
  await p.getByRole('heading',{name:/Buscar trabajo no debería ser otro trabajo/}).waitFor();
  const company=p.getByRole('link',{name:/Ver vacantes de /}).first();
  await company.waitFor();
  await p.getByRole('button',{name:'Pausar carrusel'}).click();
  const companyName=(await company.getAttribute('aria-label')).replace('Ver vacantes de ','');
  await company.click();
  await board.locator("article").first().waitFor();
  assert.equal(await board.getByLabel("Filtrar puestos").inputValue(),companyName);
  await board.getByText("Limpiar filtros").click();
  await board.locator("article").first().waitFor();
  await board.getByLabel("Filtrar puestos").fill("Argentina");
  const filter=board.getByLabel("Solo formularios verificados");
  await filter.check();
  console.log("Verified board",width,await board.locator("article").count());
  await filter.uncheck();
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
  await p.getByText("Indicá una ciudad, un país o una región.",{exact:true}).waitFor();
  await p.getByPlaceholder("Buenos Aires",{exact:true}).fill("Argentina");
  await p.getByRole("button",{name:"Continuar",exact:true}).click();
  await p.getByRole("heading",{name:"Subí tu CV",exact:true}).waitFor();
  const fixture=["Ana Perez","ana@example.invalid","Data Analyst","Demo Company","Mar 2023 - Nov 2025","SQL Excel","English Intermediate"];
  if(width===390){
    const doc=await browser.newPage();
    await doc.setContent(fixture.map(line=>"<p>"+line+"</p>").join(""));
    const buffer=await doc.pdf();
    await doc.close();
    await p.locator('input[type=file]').setInputFiles({name:"perfil.pdf",mimeType:"application/pdf",buffer});
  }else{
    await p.getByText("Pegar el texto de mi CV").click();
    await p.locator("#paste-cv").fill(fixture.join("\n"));
    await p.getByRole("button",{name:"Leer texto"}).click();
  }
  assert.equal(await p.getByPlaceholder("Empresa",{exact:true}).inputValue(),"Demo Company");
  assert.equal(await p.getByPlaceholder("2023-03-01").inputValue(),"2023-03");
  assert.equal(await p.getByPlaceholder("Actualidad",{exact:true}).inputValue(),"2025-11");
  console.log("CV verified",width);

  await p.getByPlaceholder("Un resultado concreto").fill("Ejemplo de prueba para la vista previa");
  for (let step=4;step<=7;step++) {
    await p.getByRole("button",{name:"Continuar",exact:true}).click();
    await p.getByText("Paso "+step+" de 10").waitFor();
  }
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
