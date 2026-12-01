import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Exercise the real middleware with in-memory released/unreleased responses.
// Analytics and race metadata are outside this test; no contribution is sent.
const source=(await readFile(new URL('../src/middleware.ts',import.meta.url),'utf8'))
  .replace(/^import .*;\r?$/gm,'')
  .replace('base: string, canonicalUrl: string','base, canonicalUrl')
  .replaceAll('import.meta.env','env')
  .replace('export const onRequest','const onRequest');
const handler=new Function('defineMiddleware','addAnalytics','completeRaceMetadata','env',source+'\nreturn onRequest;')(
  value=>value,value=>value,value=>value,{BASE_URL:'/'});
const slug='balsamo-vos-vm-leuven-2021';
for(const[lang,prefix]of[['da','historier'],['en','en/stories'],['de','de/geschichten']]) {
  const url=new URL('https://teob.dk/'+prefix+'/'+slug+'/');
  const body='<html lang="'+lang+'"><body data-inline-story><main'+(lang==='de'?' data-german-story':'')+'><h1>Balsamo</h1></main></body></html>';
  const next=html=>async()=>new Response(html,{headers:{'content-type':'text/html'}});
  const pending=await(await handler({url},next(body.replace('<body ','<body data-unpublished-story ')))).text();
  assert(!pending.includes('data-story-comments'));
  const released=await(await handler({url},next(body))).text();
  assert(released.includes('data-story-comments data-language="'+lang+'"'));
  assert(released.includes('data-canonical-url="https://teob.dk/historier/'+slug+'/"'));
  assert(released.includes('required minlength="20" maxlength="4000"'));
  assert(released.includes('name="privacy_consent"'));
  assert(released.includes(lang==='en'?'Would you like to add something?':lang==='de'?'Möchtest du etwas ergänzen?':'Har du noget at tilføje?'));
  if(lang==='en'){assert(released.includes('href="/en/privacy/"'));assert(released.includes('My email address will never be displayed.'));}
  if(lang==='de')assert(released.includes('href="/de/datenschutz/"'));
}
console.log('DA/EN/DE moderated comments share the Danish identity; pending previews accept no comments. No requests or contributions sent.');
