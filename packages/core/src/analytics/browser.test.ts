import { afterEach, expect, it, vi } from 'vitest';
import { campaignFromUrl, initBrowserAnalytics } from './browser.js';
import type { AnalyticsEvent } from './events.js';

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
it('hands consented events and trusted-form integrations the same opaque reference, then clears it on refusal', async () => {
  const saved = new Map<string, string>();
  const storage = { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => saved.set(key, value), removeItem: (key: string) => saved.delete(key) };
  const windowFixture = Object.assign(new EventTarget(), { localStorage: storage, sessionStorage: storage, setInterval: () => 1 });
  const documentFixture = Object.assign(new EventTarget(), { referrer: '', title: 'Test', documentElement: { lang: 'ja' }, querySelectorAll: () => [] });
  vi.stubGlobal('window', windowFixture); vi.stubGlobal('document', documentFixture);
  vi.stubGlobal('location', new URL('https://site.example/?utm_source=meta&utm_campaign=autumn'));
  vi.stubGlobal('navigator', { doNotTrack: '0' });
  const events: AnalyticsEvent[] = [];
  const analytics = initBrowserAnalytics({ siteId: 'example', consentMode: 'opt-out', onEvent: event => events.push(event) })!;
  try {
    const reference = analytics.attributionReference();
    expect(reference).toMatch(/^[a-f0-9-]{36}$/);
    expect(events[0]?.attributionId).toBe(reference);
    await analytics.track({ event: 'booking_start' });
    expect(events[1]?.attributionId).toBe(reference);
    analytics.setConsent('denied');
    expect(analytics.attributionReference()).toBeUndefined();
    expect([...saved.keys()].some(key => key.endsWith(':attribution'))).toBe(false);
    analytics.setConsent('analytics');
    expect(analytics.attributionReference()).not.toBe(reference);
  } finally { analytics.dispose(); }
});

it('rotates an expired reference before a long-lived tab emits or hands it to a booking integration', async () => {
  let time = Date.now();
  vi.spyOn(Date, 'now').mockImplementation(() => time);
  const initial = 'b51e17ab-67f6-42ae-a63c-55e97ed7af92';
  const saved = new Map([['eaos:analytics:example:attribution', JSON.stringify({ id: initial, expires: time + 1000 })]]);
  const storage = { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => saved.set(key, value), removeItem: (key: string) => saved.delete(key) };
  vi.stubGlobal('window', Object.assign(new EventTarget(), { localStorage: storage, sessionStorage: storage, setInterval: () => 1 }));
  vi.stubGlobal('document', Object.assign(new EventTarget(), { referrer: '', title: 'Test', documentElement: { lang: 'ja' }, querySelectorAll: () => [] }));
  vi.stubGlobal('location', new URL('https://site.example/')); vi.stubGlobal('navigator', { doNotTrack: '0' });
  const events: AnalyticsEvent[] = [];
  const analytics = initBrowserAnalytics({ siteId: 'example', consentMode: 'opt-out', onEvent: event => events.push(event) })!;
  try {
    expect(analytics.attributionReference()).toBe(initial);
    time += 1001;
    await analytics.track({ event: 'booking_start' });
    expect(events[1]?.attributionId).not.toBe(initial);
    expect(analytics.attributionReference()).toBe(events[1]?.attributionId);
    time += 30 * 86400000 + 1;
    expect(analytics.attributionReference()).not.toBe(events[1]?.attributionId);
  } finally { analytics.dispose(); }
});

it('does not initialize tracking for individual booking pages', () => {
  vi.stubGlobal('window', {});
  for (const path of ['/en/booking/confirm', '/reserve/contactinfo/estimate-1', '/?estimate=private']) {
    vi.stubGlobal('location', new URL(path, 'https://site.example'));
    expect(initBrowserAnalytics({siteId:'example', consentMode:'opt-out'})).toBeNull();
  }
});

it('omits email and phone values from campaign parameters', () => {
  expect(campaignFromUrl(new URL('https://site.example/?utm_source=trusted&utm_content=private%40example.test&utm_term=09012345678'))).toEqual({source:'trusted'});
});
it('blocks encoded guest routes and personal query variants before initializing providers',()=>{
 vi.stubGlobal('window',{})
 for(const path of ['/en/%67uest/private','/plans?guest_name=private','/plans?reservation_id=private','/plans?access_token=private','/plans?emailAddress=private']){
  vi.stubGlobal('location',new URL(path,'https://site.example'))
  expect(initBrowserAnalytics({siteId:'example',consentMode:'opt-out'})).toBeNull()
 }
})

it('does not load the GA bridge for private routes even when called directly',async()=>{
 const {createGa4ConsentBridge}=await import('./ga4.js')
 const gtag=vi.fn()
 vi.stubGlobal('window',{gtag})
 vi.stubGlobal('location',new URL('https://site.example/guest/private'))
 createGa4ConsentBridge('G-TEST').onConsentChange('analytics')
 expect(gtag).not.toHaveBeenCalled()
})

it('projects custom events before calling hooks and isolates queued copies',async()=>{
 const seen:string[]=[]
 vi.stubGlobal('window',Object.assign(new EventTarget(),{setInterval:()=>1}))
 vi.stubGlobal('document',Object.assign(new EventTarget(),{documentElement:{lang:'ja'},querySelectorAll:()=>[]}))
 vi.stubGlobal('navigator',{doNotTrack:'0'})
 vi.stubGlobal('location',new URL('https://hotel.example/rooms?utm_source=secret&utm_campaign=secret'))
 vi.stubGlobal('fetch',async(_url:unknown,init:RequestInit)=>{seen.push(String(init.body));return Response.json({accepted:2,rejected:0,duplicateEventIds:[]})})
 const api=initBrowserAnalytics({siteId:'hotel',consentMode:'opt-out',onEvent:e=>{seen.push(JSON.stringify(e));e.metadata.raw='secret'}})!
 try {
  await api.track({event:'page_view',metadata:{note:'secret'},campaign:{source:'secret'},contentId:'secret',eventId:'secret',referrer:'secret'})
  await api.flush()
  expect(seen).toHaveLength(3)
  expect(seen.join('')).not.toContain('secret')
 }finally{api.dispose()}
})

it('uses the complete registered tuple, validates session carryover and forgets rejected or revoked attribution', async()=>{
 const saved=new Map<string,string>()
 const storage={getItem:(k:string)=>saved.get(k)??null,setItem:(k:string,v:string)=>saved.set(k,v),removeItem:(k:string)=>saved.delete(k)}
 vi.stubGlobal('window',Object.assign(new EventTarget(),{localStorage:storage,sessionStorage:storage,setInterval:()=>1}))
 vi.stubGlobal('document',Object.assign(new EventTarget(),{referrer:'',documentElement:{lang:'ja'},querySelectorAll:()=>[]}))
 vi.stubGlobal('navigator',{doNotTrack:'0'})
 const id='d6240fc2-62bd-4a22-89dc-ba2438ab0406'
 const campaign={source:'instagram',medium:'paid_social',campaign:id,content:id}
 const query='?utm_source=instagram&utm_medium=paid_social&utm_campaign='+id+'&utm_content='+id
 let active=true
 const open=async(q:string)=>{
  vi.stubGlobal('location',new URL('https://hotel.test/'+q))
  const seen:AnalyticsEvent[]=[]
  const api=initBrowserAnalytics({siteId:'hotel',consentMode:'opt-out',loadCampaigns:async()=>active?[campaign]:[],onEvent:e=>seen.push(e)})!
  await api.track({event:'cta_click'})
  api.dispose()
  return seen[0]?.campaign
 }
 expect(await open(query+'&utm_term=private')).toEqual(campaign)
 expect([...saved.values()].join('')).not.toContain('private')
 expect(await open('')).toEqual(campaign)
 expect(await open(query+'&utm_source=instagram')).toBeUndefined()
 expect(await open(query.replace('instagram','facebook'))).toBeUndefined()
 expect(await open(query.replace('&utm_content='+id,''))).toBeUndefined()
 expect(await open(query)).toEqual(campaign)
 active=false
 expect(await open('')).toBeUndefined()
})

it('does not revive a pending campaign after consent is withdrawn',async()=>{
 const id='d6240fc2-62bd-4a22-89dc-ba2438ab0406'
 const seen:AnalyticsEvent[]=[]
 const saved=new Map<string,string>()
 const storage={getItem:(k:string)=>saved.get(k)??null,setItem:(k:string,v:string)=>saved.set(k,v),removeItem:(k:string)=>saved.delete(k)}
 vi.stubGlobal('window',Object.assign(new EventTarget(),{localStorage:storage,sessionStorage:storage,setInterval:()=>1}))
 vi.stubGlobal('document',Object.assign(new EventTarget(),{referrer:'',documentElement:{lang:'ja'},querySelectorAll:()=>[]}))
 vi.stubGlobal('navigator',{doNotTrack:'0'})
 vi.stubGlobal('location',new URL('https://hotel.test/?utm_source=google&utm_medium=cpc&utm_campaign='+id))
 let finish!:(value:unknown)=>void
 const catalog=new Promise(resolve=>{finish=resolve})
 const api=initBrowserAnalytics({siteId:'hotel',consentMode:'opt-out',loadCampaigns:()=>catalog,onEvent:e=>seen.push(e)})!
 try{
  const event=api.track({event:'cta_click'})
  api.setConsent('denied')
  finish([{campaign:id,source:'google',medium:'cpc'}])
  await event
  expect(seen).toEqual([])
  expect([...saved.values()].join('')).not.toContain(id)
 }finally{api.dispose()}
})

it('projects only approved identifiers into the GA bridge',async()=>{
 const {createGa4ConsentBridge}=await import('./ga4.js')
 const gtag=vi.fn()
 vi.stubGlobal('window',Object.assign(new EventTarget(),{setInterval:()=>1,gtag}))
 vi.stubGlobal('document',Object.assign(new EventTarget(),{referrer:'',documentElement:{lang:'ja'},scripts:[{src:'https://www.googletagmanager.com/gtag/js?id=G-TEST'}],querySelectorAll:()=>[]}))
 vi.stubGlobal('navigator',{doNotTrack:'0'})
 const id='d6240fc2-62bd-4a22-89dc-ba2438ab0406'
 vi.stubGlobal('location',new URL('https://hotel.test/?utm_source=google&utm_medium=cpc&utm_campaign='+id+'&utm_term=private'))
 const bridge=createGa4ConsentBridge('G-TEST')
 const api=initBrowserAnalytics({siteId:'hotel',consentMode:'opt-out',loadCampaigns:async()=>[{campaign:id,source:'google',medium:'cpc'}],...bridge})!
 try{
  await api.track({event:'cta_click',campaign:{source:'private'}})
  expect(gtag).toHaveBeenCalledWith('event','page_view',expect.objectContaining({campaign_source:'google',campaign_medium:'cpc',campaign_id:id,page_location:'https://hotel.test/'}))
  expect(JSON.stringify(gtag.mock.calls)).not.toContain('private')
 }finally{api.dispose()}
})

it('isolates permanent conflicts and retries transient errors without blocking later events',async()=>{
 vi.stubGlobal('window',Object.assign(new EventTarget(),{setInterval:()=>1}))
 vi.stubGlobal('document',Object.assign(new EventTarget(),{documentElement:{lang:'ja'},querySelectorAll:()=>[]}))
 vi.stubGlobal('navigator',{doNotTrack:'0'})
 vi.stubGlobal('location',new URL('https://hotel.example/rooms'))
 let time=Date.now(),offline=true
 vi.spyOn(Date,'now').mockImplementation(()=>time)
 const batches:string[][]=[]
 vi.stubGlobal('fetch',async(_url:unknown,init:RequestInit)=>{
  const events=JSON.parse(String(init.body)).events.map((e:AnalyticsEvent)=>e.event)
  batches.push(events)
  if(offline)return new Response(null,{status:503})
  if(events.includes('page_view'))return Response.json({error:'identity_conflict'},{status:409})
  return Response.json({accepted:events.length,rejected:0,duplicateEventIds:[]})
 })
 const api=initBrowserAnalytics({siteId:'hotel',consentMode:'opt-out'})!
 try{
  await api.flush();offline=false;time+=65000
  await api.track({event:'cta_click'});await api.flush()
  await api.track({event:'share_click'});time+=65000;await api.flush()
  expect(batches).toEqual([['page_view'],['page_view','cta_click'],['page_view'],['cta_click'],['share_click']])
 }finally{api.dispose()}
})
