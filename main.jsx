import {CinematicHero} from '@/components/ui/cinematic-landing-hero'
import {ThreeDPreviewCarousel} from '@/components/ui/3d-carousel'
import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowRight,Globe2,CalendarDays,Menu,X,Landmark,Smartphone,Flower2,HandCoins,Users,ShieldCheck,MessagesSquare,ChartPie,Ticket,KeyRound,Lock,Check,ChevronDown,ChevronRight,Flame,Boxes,MonitorPlay,ClipboardList,Mail,Phone,MapPin,Mic,Headphones,Radio} from 'lucide-react'
import '@fontsource-variable/playfair-display'
import '@fontsource-variable/playfair-display/wght-italic.css'
import '@fontsource-variable/inter'
import '@fontsource-variable/noto-sans-tamil'
import './style.css'
const Lamp=React.lazy(()=>import('./Lamp.jsx'))
const Journey=React.lazy(()=>import('./Journey.jsx'))
function Visit(props){
 const ref=React.useRef(null)
 const [ready,show]=React.useState(false)
 React.useEffect(()=>{
 const io=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){show(true);io.disconnect()}},{rootMargin:"700px"})
 io.observe(ref.current)
 return ()=>io.disconnect()
 },[])
 return <div id="devotees" ref={ref} style={{minHeight:700}}>{ready&&<React.Suspense fallback={null}><Journey {...props}/></React.Suspense>}</div>
}
const branding=import.meta.glob('./branding/{templeos-gold-logo.png,favicon.ico}',{eager:true,query:'?url',import:'default'})
const goldLogo=branding['./branding/templeos-gold-logo.png']
function Brand(){return <a href="#home" className="brand"><img src="/logo.png" alt="Atriowings Temple Software" className="brand-logo"/><span className="brand-text"><span className="brand-name">Atriowings</span><span className="brand-sub">Temple Software</span></span></a>}
const sectionPhotos=import.meta.glob('./client/public/images/{temple-hero,deity-sanctum,festival-deepam,annadhanam-prasad}.png',{eager:true,query:'?url',import:'default'})
const photoUrl=name=>sectionPhotos['./client/public/images/'+name+'.png']
function TempleBackdrop(){
 return <img src={photoUrl('temple-hero') || import.meta.env.VITE_TEMPLE_HERO || '/temple.png'} alt="" fetchPriority="high"/>
}
function SectionPhoto({name}){
 const src=photoUrl(name)
 return src?<figure className="temple-photo" aria-hidden="true"><img src={src} loading="lazy" alt=""/></figure>:null
}
function HeroDevices({t,zoom}){
 return (<div className="hero-preview">
{[['dashboard','/previews/tablet/overview.png',t('Zoom dashboard','நிர்வாகத் திரையைப் பெரிதாக்கு')],['handset','/previews/mobile/mobile.png',t('Zoom mobile app','கைபேசித் திரையைப் பெரிதாக்கு')]].map(([name,src,label])=><button key={name} type="button" className={name} aria-label={label} onClick={()=>zoom(src,label)}/>)}
</div>)
}
function App(){
const tour=React.useRef(null),[slide,L]=useState(0)
const [ta,T]=useState(false),[activeRoleId,setActiveRoleId]=useState('overview'),[openFaq,setOpenFaq]=useState(-1),[year,Y]=useState(false),[menu,M]=useState(false),[draft,D]=useState(''),[step,S]=useState(0),[enquiry,setEnquiry]=useState({status:'idle',message:''})
const t=(a,b)=>ta?b:a,nav={why:t('Features','வசதிகள்'),portals:t('Portals','தளங்கள்'),pricing:t('Pricing','கட்டணம்'),security:t('Security','பாதுகாப்பு'),faq:t('FAQ','கேள்விகள்')}
const portal=import.meta.env.VITE_PORTAL_URL || 'https://tms.atriowings.in/website'
const preview=React.useRef(null)
function zoom(src,alt){
 const dialog=preview.current
 const image=dialog.querySelector('img')
 image.src=src
 image.alt=alt
 dialog.showModal()
}
const link=(url,label,cls='')=><a className={cls} href={url||undefined} aria-disabled={!url}>{label}</a>
const demo=t('Book Live Demo','நேரடி செயல்விளக்கம்'),roles=[
[t('Temple Admin & Trustee','நிர்வாகி மற்றும் அறங்காவலர்'),t('Morning Briefing · Action Queue · Festival Command Mode','காலைச் சுருக்கம் · செயல் வரிசை · விழா கட்டுப்பாட்டு முறை'),Landmark,'overview','tablet'],
[t('Counter Staff','கவுன்டர் ஊழியர்'),t('3-Step Turbo POS · Thermal 80mm Receipts · Day-Close','3 படி டர்போ POS · 80 மிமீ வெப்ப அச்சு ரசீதுகள் · நாள் முடிவு'),Ticket,'counter-home','tablet'],
[t('Archaka/Priest','அர்ச்சகர்'),t('Sanctum Timeline · Gotra/Nakshatra · Prep Checklist','சன்னதி கால அட்டவணை · கோத்திரம்/நட்சத்திரம் · தயாரிப்பு பட்டியல்'),Flame,'priest-home','tablet'],
[t('Trust Accountant','அறக்கட்டளை கணக்காளர்'),t('Bank Reconciliation · Period Locks · 80G & Trustee Pack','வங்கி ஒப்பீடு · கணக்குக் காலப் பூட்டு · 80G மற்றும் அறங்காவலர் தொகுப்பு'),ChartPie,'accountant-home','tablet'],
[t('Devotee','பக்தர்'),t('Live Darshan · Virtual Queue · Offline QR Pass','நேரலை தரிசனம் · மெய்நிகர் வரிசை · இணையமில்லா QR சீட்டு'),Smartphone,'mobile','mobile'],
].map(([title,description,Icon,id,device])=>({title,description,Icon,id,device}))
const R=index=>setActiveRoleId(roles[index].id)
const roleTrack=React.useRef(null)
const roleIds=React.useMemo(()=>roles.map(r=>r.id),[])
const chooseRole=id=>{
 setActiveRoleId(id)
 const track=roleTrack.current, section=track.firstElementChild
 const distance=track.offsetHeight-section.offsetHeight
 if(distance>1 && getComputedStyle(section).position==='sticky'){
  const start=track.getBoundingClientRect().top+window.scrollY-parseFloat(getComputedStyle(section).top)
  window.scrollTo({top:start+distance*roleIds.indexOf(id)/(roleIds.length-1),behavior:'instant'})
 }
}
React.useLayoutEffect(()=>{
 const track=roleTrack.current, section=track.firstElementChild
 let raf=0
 function sync(){
  raf=0
  const top=parseFloat(getComputedStyle(section).top)
  const distance=track.offsetHeight-section.offsetHeight
  if(!Number.isFinite(top)||distance<1)return
  const pos=top-track.getBoundingClientRect().top
  const i=Math.max(0,Math.min(roleIds.length-1,Math.round(pos/distance*(roleIds.length-1))))
  setActiveRoleId(roleIds[i])
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(sync)}
 const observer=new ResizeObserver(schedule)
 observer.observe(track)
 window.addEventListener('scroll',schedule,{passive:true})
 window.addEventListener('resize',schedule)
 sync()
 return ()=>{observer.disconnect();cancelAnimationFrame(raf);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)}
},[roleIds])
React.useLayoutEffect(()=>{
 const row=roleTrack.current.querySelector('.option[aria-pressed=true]')
 const list=row.parentElement
 if(list.scrollHeight<=list.clientHeight)return
 const top=row.offsetTop,bottom=top+row.offsetHeight
 if(top<list.scrollTop||bottom>list.scrollTop+list.clientHeight)
  list.scrollTo({top:top-(list.clientHeight-row.offsetHeight)/2,behavior:'smooth'})
},[activeRoleId,ta])
const cards=[
[CalendarDays,t('Pooja bookings','பூஜை முன்பதிவு'),t('Keep online and counter reservations on the same calendar.','ஆன்லைன் மற்றும் நேரடி பதிவுகளை ஒரே நாள்காட்டியில் காணலாம்.')],
[HandCoins,t('Donations & Hundi','நன்கொடை மற்றும் உண்டியல்'),t('Record offerings, accept Digital Hundi donations and issue 80G receipts where applicable.','மின்னணு உண்டியல் நன்கொடைகளைப் பதிவு செய்து பொருந்தும் இடங்களில் 80G ரசீது வழங்கலாம்.')],
[ChartPie,t('Temple accounts','கோயில் கணக்குகள்'),t('Track income and expenses and prepare reports for trustees.','வரவு செலவுகளைக் கண்காணித்து அறங்காவலர்களுக்கு அறிக்கை தயாரிக்கலாம்.')],
[Users,t('Priests & staff','அர்ச்சகர்கள் மற்றும் ஊழியர்கள்'),t('Coordinate priest schedules and staff duties for each service.','அர்ச்சகர் நேரங்களையும் ஊழியர் பணிகளையும் ஒருங்கிணைக்கலாம்.')],
[Flower2,t('Festivals & Annadhanam','திருவிழா மற்றும் அன்னதானம்'),t('Organise festival services, meal sponsorships and volunteer duties.','விழா சேவைகள், உணவு நன்கொடை மற்றும் தன்னார்வப் பணிகளை நிர்வகிக்கலாம்.')],
[Boxes,t('Inventory & assets','இருப்பு மற்றும் சொத்துகள்'),t('Keep a record of pooja supplies, vessels and temple assets.','பூஜைப் பொருட்கள், பாத்திரங்கள் மற்றும் கோயில் சொத்துகளைப் பதிவு செய்யலாம்.')]]
const [activeNav,setActiveNav]=useState('why')
const plans=['Starter','Standard','Professional','Enterprise']
return <div lang={ta?'ta':'en'} id="home">
<header><div className="wrap row"><Brand/><nav className={menu?'open':''}>{Object.entries(nav).map(([k,v])=><a key={k} href={'#'+k} aria-current={activeNav===k?'true':undefined} onClick={()=>{setActiveNav(k);M(false)}}>{v}</a>)}{link(portal,t('Explore Live Portal','நேரடி தளத்தை ஆராயுங்கள்'))}<a className="mobile-demo btn" href="#demo" onClick={()=>M(false)}>{demo}</a></nav><div className="row actions"><button className="lang" onClick={()=>{T(!ta);M(false);D('')}}><span>{ta?'English':'தமிழ்'}</span></button><a className="btn" href="#demo">{demo}<ArrowRight/></a><button className="burger" aria-label="Menu" aria-expanded={menu} onClick={()=>M(!menu)}>{menu?<X/>:<Menu/>}</button></div></div></header>
<main><CinematicHero ta={ta}><div className="hero"><TempleBackdrop/><div className="embers" aria-hidden="true">{Array.from({length:32},(_,i)=><i key={i} style={{left:(i*37%100)+'%',animationDelay:-(i*1.9%12)+'s',animationDuration:8+i%6+'s'}}/>)}</div><div className="wrap"><div className="copy">
<div className="tag"><Flower2 size={21}/>{t('Temple management software','கோயில் நிர்வாக மென்பொருள்')}</div>
<h1>{t('The Operating System for','இயக்க முறைமை')} <em>{t('Modern Temples & Sacred Trusts','நவீன கோயில்கள் மற்றும் புனித அறக்கட்டளைகளுக்கு')}</em></h1>
<p>{t('Counter bookings, 80G donations, trust accounting, live darshan queues and devotee mobile apps on one platform in English and Tamil.','கவுன்டர் முன்பதிவு, 80G நன்கொடை, அறக்கட்டளை கணக்குகள், நேரடி தரிசன வரிசை மற்றும் பக்தர் கைபேசி செயலிகள் ஒரே தளத்தில், தமிழ் மற்றும் ஆங்கிலத்தில்.')}</p>
<div className="buttons"><a href="#demo" className="btn"><CalendarDays/>{t('Request a Demo','செயல்விளக்கம் கோருக')}</a>{link(portal,t('View Live Temple Portal','நேரடி கோயில் தளம்'),'btn outline')}</div>
<div className="note summary"><span><MonitorPlay size={18}/>{t('Live Darshan · 15m wait','நேரடி தரிசனம் · 15 நிமிடக் காத்திருப்பு')}</span><span><ChartPie size={18}/>{t("Today's Collections","இன்றைய வசூல்")} <b>₹18,500</b> {t('(Sample)','(மாதிரி)')}</span></div>
<HeroDevices t={t} zoom={zoom}/>
</div></div></div>
</CinematicHero>
<dialog className="preview-zoom" ref={preview} aria-label={t('Screen preview','திரை முன்னோட்டம்')} onClick={()=>preview.current.close()}><img alt=""/><button type="button" aria-label={t('Close','மூடு')}><X/></button></dialog><div id="portals" className="portals"><div className="wrap">{[[Landmark,t('Temple Admin','கோயில் நிர்வாகம்'),t('Daily operations','தினசரி பணிகள்'),'roles',0],[Globe2,t('Public Website','இணையதளம்'),t('Timings & bookings','நேரம் மற்றும் பதிவு'),'devotees',0],[Smartphone,t('Devotee App','பக்தர் செயலி'),t('Darshan & QR passes','தரிசனம் மற்றும் QR'),'devotees',1]].map(([I,a,b,k,j])=><a key={a} href={'#'+k} onClick={()=>k==='roles'?R(j):S(j)}><I/><div><b>{a}</b><small>{b}</small></div><ChevronRight className="go"/></a>)}</div></div>
<div className="ritual"><div className="wrap split"><div className="lamp"><React.Suspense fallback={<Flower2/>}><Lamp ta={ta}/></React.Suspense></div><div><SectionPhoto name="deity-sanctum"/><div className="tag">{t('A day with Atriowings Temple Software','ஏட்ரியோவிங்ஸ் கோயில் மென்பொருளுடன் ஒரு நாள்')}</div><h2>{t('From the first lamp to the last','முதல் தீபம் முதல் இறுதி பூஜை')} <em>{t('pooja','வரை')}</em></h2>{[t('Open the morning pooja schedule','காலை பூஜை அட்டவணையைப் பார்க்கவும்'),t('Track offerings throughout the day','நாள் முழுவதும் காணிக்கைகளைக் கண்காணிக்கவும்'),t('Review the day’s collections','தினசரி வசூலைச் சரிபார்க்கவும்')].map((v,i)=><button key={i} className="ritem" onClick={()=>{L(i);tour.current.showModal()}}><span>0{i+1}</span>{v}<ArrowRight/></button>)}</div></div></div>
<section id="why" className="wrap"><div className="tag">{t('Why Atriowings Temple Software','ஏன் ஏட்ரியோவிங்ஸ் கோயில் மென்பொருள்')}</div><h2>{t('One place for daily temple','தினசரி கோயில் பணிகள் ஒரே')} <em>{t('work','இடத்தில்')}</em></h2><div className="grid md:grid-cols-3 gap-5">{[[Ticket,t('Zero Counter Chaos','குழப்பமில்லா கவுன்டர் சேவை')],[ChartPie,t('100% Audit-Ready Trust Ledger','தணிக்கைக்கு 100% தயாரான அறக்கட்டளை பேரேடு')],[Users,t('Connected Devotees Everywhere','எங்கும் இணைந்த பக்தர்கள்')]].map(([I,a],i)=><article key={a}><I/><h3>{a}</h3><p>{[t('Book poojas and print receipts.','பூஜைகளைப் பதிவு செய்து ரசீது அச்சிடுங்கள்.'),t('Reconcile donations and expenses.','நன்கொடைகளையும் செலவுகளையும் சரிபாருங்கள்.'),t('Share live darshan and queue updates.','நேரலை தரிசனத்தையும் வரிசை நிலவரத்தையும் பகிருங்கள்.')][i]}</p></article>)}</div>
</section>
<div className="module-strip">
<style>{`
.module-strip{width:100%;overflow:hidden;background:#7A1F2B;padding-block:17px}
.module-strip .module-list li{color:#FFF9F0}
.module-strip .module-list svg{color:#C9A227;flex:none}
.module-strip .module-track{display:flex;width:max-content;animation:sevaLoop 56s linear infinite}
.module-strip .module-list{display:flex;list-style:none;padding:0;flex:none;flex-wrap:nowrap;min-width:100vw;justify-content:space-around;gap:0;margin:0;white-space:nowrap}
.module-strip li::after{content:"✦";color:var(--tertiary);margin-inline:clamp(18px,2.5vw,44px);font:normal 20px serif}
.module-strip:hover .module-track{animation-play-state:paused}
@media(prefers-reduced-motion:reduce){
 .module-strip .module-track{animation:none;width:100%}
 .module-strip .module-list{min-width:0;width:100%;flex-wrap:wrap;row-gap:12px}
 .module-strip .module-list[aria-hidden=true]{display:none}
}
`}</style>
<div className="module-track">{[0,1].map(copy=><ul className="module-list" key={copy} aria-hidden={copy===1}>{[[Boxes,t('Inventory','சரக்கு இருப்பு')],[Users,t('Devotee CRM','பக்தர் தொடர்பு மேலாண்மை')],[CalendarDays,t('Booking Calendar','முன்பதிவு நாட்காட்டி')],[Globe2,t('Website Manager','இணையதள நிர்வாகம்')],[ChartPie,t('Reports','அறிக்கைகள்')]].map(([Icon,label])=><li key={label}><Icon size={17} aria-hidden="true"/>{label}</li>)}</ul>)}</div>
</div>
<div className="tint role-track" ref={roleTrack}><section id="roles" className="wrap"><div className="tag">{t('User Roles','பயனர் பணிகள்')}</div><h2>{t('How each person uses','ஒவ்வொருவருக்கும் ஏற்ற')} <em>{t('Atriowings Temple Software','வசதிகள்')}</em></h2><div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(250px,0.7fr)_minmax(0,1.45fr)] lg:gap-12"><div>{roles.map(({title:a,description:b,Icon:I,id})=><button key={id} aria-pressed={activeRoleId===id} onClick={()=>chooseRole(id)} className="option"><I/><span data-title={a}><span>{a}</span><small>{b}</small></span></button>)}</div><ThreeDPreviewCarousel ta={ta} roles={roles} activeRoleId={activeRoleId} onRoleChange={chooseRole} embedded/></div></section></div>
<div className="wrap devotee-list">
<div className="tag">{t('Devotee Experience','பக்தர் அனுபவம்')}</div>
<h2>{t('Devotee Experience','பக்தர் அனுபவம்')} <em>{t('Website + Mobile App','இணையதளம் மற்றும் கைபேசி செயலி')}</em></h2></div>
<div className="seva-marquee"><div className="seva-track">{[0,1].map(copy=><div key={copy} aria-hidden={copy===1}>
{t('Live Darshan Theatre · Deterministic Panchangam · Remote Virtual Queue · Offline QR Darshan Pass · 1-Tap Repeat Seva · Opt-In Donor Wall','நேரலை தரிசன அரங்கம் · நிர்ணயிக்கப்பட்ட பஞ்சாங்கம் · தொலைநிலை மெய்நிகர் வரிசை · இணையமில்லா QR தரிசனச் சீட்டு · ஒரே தொடுதலில் மீண்டும் சேவை · விருப்பத்தின் பேரில் நன்கொடையாளர் பட்டியல்').split(' · ').map(item=><span key={item}>{item}<i aria-hidden="true">✦</i></span>)}
</div>)}</div></div>
<Visit {...{ta,t,step,S}}><SectionPhoto name="festival-deepam"/></Visit>
<div className="wine communication"><section className="wrap split"><div><div className="tag">{t('Communication Hub','தகவல் தொடர்பு')}</div><h2>{t('One Live','ஒரே நேரடி')} <em>{t('Truth','தகவல்')}</em></h2><div className="hub-sync">
{[[Landmark,t('Admin','நிர்வாகம்')],[Globe2,t('Public Site','பொது இணையதளம்')],[Smartphone,t('Mobile App','கைபேசி செயலி')]].map(([Icon,label],i)=><React.Fragment key={label}>{i>0&&<i aria-hidden="true"><ArrowRight size={14}/></i>}<span><Icon size={24}/>{label}</span></React.Fragment>)}
</div><SectionPhoto name="annadhanam-prasad"/><p className="meal-caption">{t('Annadhanam · Coordinate meal sponsorships and volunteer duties.','அன்னதானம் · உணவு நன்கொடைகளையும் தன்னார்வப் பணிகளையும் ஒருங்கிணையுங்கள்.')}</p></div>
<article className="hub-card">
<div><Radio/><div><h3>{t('Multi-lingual Broadcasts','பன்மொழி அறிவிப்புகள்')}</h3>
<div className="hub-languages">{['EN','தமிழ்','हिन्दी','తెలుగు'].map(lang=><span key={lang}>{lang}</span>)}</div></div></div>
<div><Headphones/><div><h3>{t('Voice-to-Text Priest Helpdesk','குரலை எழுத்தாக்கும் அர்ச்சகர் உதவி மையம்')} <small>AI</small></h3>
<div className="hub-demo"><Mic size={17}/><span aria-hidden="true">{[1,2,3,4,5].map(n=><i key={n} style={{animationDelay:n*.09+'s'}}/>)}</span><p>{t('When is the next pooja?','அடுத்த பூஜை எப்போது?')}</p></div>
</div></div></article></section></div>
<section id="pricing" className="wrap">
<style>{`
#pricing .tiers{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px;padding:42px 0 24px;isolation:isolate}
#pricing .tier{--edge:#F7EDE0;display:flex;flex-direction:column;position:relative;padding:32px clamp(16px,1.6vw,26px) 24px;border:1px solid var(--edge);border-radius:24px;background:linear-gradient(145deg,#FFFFFF,#FFF9F0);box-shadow:inset 0 2px 1px rgba(255,255,255,.33),0 6px var(--edge),0 19px 32px -12px rgba(122,31,43,.26);transition:transform .28s,box-shadow .28s;overflow-wrap:anywhere}
#pricing .featured{--edge:#1F1A17;color:#FFFFFF;background:radial-gradient(ellipse at top left,rgba(201,162,39,.18),transparent 70%),linear-gradient(145deg,#7A1F2B,#1F1A17);transform:translateY(-10px) scale(1.025);z-index:1}
#pricing .tier h3{color:inherit;margin:0;font-size:1.4rem}
#pricing .ribbon{position:absolute;top:0;left:50%;transform:translate(-50%,-50%);background:#C9A227;color:#1F1A17;padding:6px 16px;border-radius:30px;box-shadow:0 4px 10px rgba(31,26,23,.2);font-size:13px;font-weight:700;white-space:nowrap}
#pricing .rate{margin:16px 0 10px;font-family:var(--mono);font-variant-numeric:tabular-nums;font-size:clamp(21px,1.9vw,34px);font-weight:750;line-height:1.2;white-space:nowrap}
#pricing .rate span{font-family:var(--sans);font-size:13px;font-weight:500;white-space:nowrap}
#home:lang(ta) #pricing .rate{font-size:clamp(18px,1.55vw,28px)}
#pricing .tier ul{list-style:none;margin:18px 0 26px;padding:16px 0 0;border-top:1px solid rgba(201,162,39,.4)}
#pricing .tier li{display:flex;gap:9px;margin:0 0 10px}
#pricing .tier li:before{content:'✓';color:#C9A227;font-weight:bold}
#pricing .featured li:before{color:#C9A227}
#pricing .tier{font-size:15px;line-height:1.5;text-align:left}
#pricing .tier .btn{margin-top:auto;justify-content:center;white-space:normal;text-align:center;padding-inline:10px}
#pricing .featured .btn{background:#FFF9F0;color:#7A1F2B;border-color:#FFF9F0}
@media(max-width:1100px){#pricing .tiers{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:52px}}
@media(max-width:660px){#pricing .tiers{grid-template-columns:1fr;padding-inline:6px;row-gap:40px}#pricing .featured{transform:none;padding-block:38px 30px}}
@media(hover:hover) and (prefers-reduced-motion:no-preference){
#pricing .tier:hover{transform:perspective(950px) translateY(-8px) rotateX(3deg) rotateY(-2deg);box-shadow:0 8px var(--edge),0 30px 42px -14px rgba(122,31,43,.33)}
#pricing .featured:hover{transform:perspective(950px) translateY(-18px) scale(1.025) rotateX(3deg) rotateY(-2deg)}
}
`}</style>
<div className="tag">{t(nav.pricing,'கட்டணத் திட்டங்கள்')}</div><h2>{t('Choose a plan for your','கோயிலுக்கான திட்டத்தைத்')} <em>{t('temple','தேர்ந்தெடுங்கள்')}</em></h2>
<div className="tabs">{[t('Monthly','மாதம்'),t('Yearly','ஆண்டு')].map((a,i)=><button type="button" key={a} aria-pressed={year===!!i} onClick={()=>Y(!!i)}>{a}</button>)}</div>
<div className="tiers">
{[
  [1499,t('For neighborhood shrines & daily poojas','உள்ளூர் கோயில்கள் மற்றும் தினசரி பூஜைகளுக்கு'),[
    t('Up to 5 staff','5 பணியாளர்கள் வரை'),t('500 bookings/month','மாதம் 500 முன்பதிவுகள்'),t('Basic receipt printing','அடிப்படை ரசீது அச்சிடல்'),t('Email support','மின்னஞ்சல் உதவி')]],
  [3999,t('For growing temples with festival crowds','திருவிழாக்களில் கூட்டம் கூடும் வளரும் கோயில்களுக்கு'),[
    t('Up to 15 staff','15 பணியாளர்கள் வரை'),t('2,500 bookings/month','மாதம் 2,500 முன்பதிவுகள்'),t('80G donation receipts','80G நன்கொடை ரசீதுகள்'),t('SMS & WhatsApp templates','SMS மற்றும் WhatsApp மாதிரிகள்'),t('Multi-language portal','பன்மொழி இணையதளம்')]],
  [7999,t('Complete trust ledger, communications & mobile app','முழுமையான அறக்கட்டளைப் பேரேடு, தகவல் தொடர்பு மற்றும் செயலி'),[
    t('Up to 40 staff','40 பணியாளர்கள் வரை'),t('Unlimited bookings (50,000 cap)','வரம்பற்ற முன்பதிவுகள் (உச்சவரம்பு 50,000)'),t('Trust Finance & Reconciliation','அறக்கட்டளை நிதி மற்றும் கணக்கு ஒப்பீடு'),t('Devotee Mobile App + Live Darshan','பக்தர் செயலி + நேரலை தரிசனம்'),t('Two-Way Seva Helpdesk','இருவழி சேவை உதவி மையம்')]],
  [18999,t('For multi-temple trusts & heritage networks','பல கோயில் அறக்கட்டளைகள் மற்றும் பாரம்பரிய அமைப்புகளுக்கு'),[
    t('Unlimited staff and bookings','வரம்பற்ற பணியாளர்கள் மற்றும் முன்பதிவுகள்'),t('Multi-branch management','பல கிளை நிர்வாகம்'),t('Custom domain','தனிப்பயன் டொமைன்'),t('Audit trail & RBAC matrix','தணிக்கைப் பதிவு மற்றும் RBAC அட்டவணை'),t('Priority 24/7 support','24/7 முன்னுரிமை உதவி'),t('API/webhook integrations','API/webhook இணைப்புகள்')]]
].map(([monthly,description,features],i)=>(
  <div className={i===2?'tier featured':'tier'} key={plans[i]}>
    {i===2&&<span className="ribbon">{t('Most Popular','மிகவும் பிரபலமானது')}</span>}
    <h3>{t(plans[i],['தொடக்கத் திட்டம்','நிலையான திட்டம்','தொழில்முறைத் திட்டம்','நிறுவனத் திட்டம்'][i])}</h3>
    <div className="rate">₹{(monthly*(year?10:1)).toLocaleString('en-IN')} <span>/{year?t('yr','ஆண்டு'):t('mo','மாதம்')}</span></div>
    <div>{description}</div>
    <ul>{features.map(feature=><li key={feature}>{feature}</li>)}</ul>
    <a className="btn outline" href="#demo" onClick={()=>{D('')}}>{demo}<ArrowRight/></a>
  </div>
))}
</div>
</section>
<div className="tint"><section className="wrap" id="security"><div className="tag">{nav.security}</div><h2>{t("Security, Trust &","பாதுகாப்பு, நம்பிக்கை மற்றும்")} <em>{t("Compliance","இணக்கம்")}</em></h2><div className="grid md:grid-cols-3 gap-5">{[[ShieldCheck,t('80G / GST / FCRA settings','80G / GST / FCRA அமைப்புகள்'),t('HRCE/Endowment verification','அறநிலையத்துறை சரிபார்ப்பு')],[KeyRound,'RBAC + 2FA',t('Immutable audit logs','மாற்ற முடியாத தணிக்கைப் பதிவுகள்')],[Lock,t('PostgreSQL data isolation','PostgreSQL தரவுப் பிரித்தல்'),t('Each temple’s records stay separate','ஒவ்வொரு கோயிலின் பதிவுகளும் தனித்தனியாக இருக்கும்')]].map(([I,a,b])=><article key={a}><I/><h3>{a}</h3>{b&&<p>{b}</p>}{I===KeyRound&&<p>{t('JWT authentication','JWT அடையாளச் சரிபார்ப்பு')}</p>}</article>)}</div></section></div>
<section className="wrap" id="faq"><h2>{ta ? <>கேள்வி<span style={{color:'#E8751A',fontStyle:'normal'}}>கள்</span></> : <>FA<span style={{color:'#E8751A',fontStyle:'normal'}}>Q</span></>}</h2>{[
[t('Which languages are supported?','எந்த மொழிகள் ஆதரிக்கப்படுகின்றன?'),t('English and Tamil','ஆங்கிலம் மற்றும் தமிழ்')],
[t('Which billing periods are available?','எந்தக் கட்டணக் காலங்கள் உள்ளன?'),t('Monthly and yearly','மாதாந்திரம் மற்றும் ஆண்டுதோறும்')],
[t('How does the live darshan queue and QR pass work?','நேரலை தரிசன வரிசையும் QR சீட்டும் எவ்வாறு செயல்படுகின்றன?'),t('Devotees can track their queue position and estimated wait time in real time. Upcoming bookings include an offline-ready QR darshan pass.','பக்தர்கள் வரிசையில் தங்கள் இடத்தையும் மதிப்பிடப்பட்ட காத்திருப்பு நேரத்தையும் உடனுக்குடன் பார்க்கலாம். வரவிருக்கும் முன்பதிவுகளில் இணையமின்றிப் பயன்படுத்தக்கூடிய QR தரிசனச் சீட்டு அடங்கும்.')],
[t('How is temple data kept secure?','கோயில் தரவுகள் எவ்வாறு பாதுகாக்கப்படுகின்றன?'),t("Atriowings Temple Software uses role-based access control (RBAC), optional two-factor authentication (2FA) and immutable audit logs. Data isolation keeps each temple's information separate.",'Atriowings Temple Software பணி சார்ந்த அணுகல் கட்டுப்பாடு (RBAC), விருப்ப இரு காரணி அங்கீகாரம் (2FA) மற்றும் மாற்ற முடியாத தணிக்கைப் பதிவுகளைப் பயன்படுத்துகிறது. ஒவ்வொரு கோயிலின் தகவல்களும் தனித்தனியாக வைக்கப்படுகின்றன.')]
].map(([question,answer],i)=><div key={i}>
<button aria-expanded={openFaq===i} aria-controls={'faq-answer-'+i} onClick={()=>setOpenFaq(openFaq===i?-1:i)}><span>{question}</span><span aria-hidden="true">{openFaq===i?'−':'+'}</span></button>
<div id={'faq-answer-'+i} aria-hidden={openFaq!==i}><p>{answer}</p></div>
</div>)}</section></main>
<div className="wine" id="demo"><section className="wrap split"><div className="demo-intro">{goldLogo&&<Brand/>}
<div className="tag">{demo}</div>
<h2>{t('Book Your Demo','செயல்விளக்கத்தைப் பதிவு செய்யுங்கள்')} <em>{t('Now','இப்போதே')}</em></h2>
<p>{t('See counter bookings and 80G donations.','கவுன்டர் முன்பதிவுகளையும் 80G நன்கொடைகளையும் பாருங்கள்.')}<br/>{t('Explore trust accounting and live darshan queues.','அறக்கட்டளை கணக்குகளையும் நேரடி தரிசன வரிசைகளையும் பாருங்கள்.')}</p>
<div className="demo-contacts">
<a className="flex items-center gap-3 break-all" href="mailto:sales@atriowings.in"><Mail size={19} color="#E8751A" className="shrink-0"/>sales@atriowings.in</a>
<a className="flex items-center gap-3" href="tel:+918825948859"><Phone size={19} color="#E8751A" className="shrink-0"/>+91 88259 48859</a>
</div><div className="temple-chime" aria-hidden="true">
<svg viewBox="0 0 160 174" width="100%">
<defs>
 <linearGradient id="bellMetal">
 {['#1F1A17','#C9A227','#FFF9F0','#C9A227','#E8751A','#4A433E','#1F1A17','#C9A227','#FFF9F0'].map((color,i)=><stop key={i} offset={i/8} stopColor={color}/>)}
 </linearGradient>
 <radialGradient id="bellBead" cx=".32" cy=".22" r=".82"><stop stopColor="#FFF9F0"/><stop offset=".46" stopColor="#C9A227"/><stop offset="1" stopColor="#1F1A17"/></radialGradient>
 <radialGradient id="bellAura"><stop stopColor="#C9A227" stopOpacity=".42"/><stop offset="1" stopColor="#C9A227" stopOpacity="0"/></radialGradient>
</defs>
<ellipse cx="80" cy="101" rx="79" ry="73" fill="url(#bellAura)"/>
<path d="M9 155V83Q9 34 80 3Q151 34 151 83V155" fill="none" stroke="#C9A227" opacity=".67"/>
<g className="bell-swing" fill="url(#bellMetal)" stroke="#1F1A17" strokeWidth=".8">
{[10,22,34,46].map((y,i)=><ellipse key={y} cx="80" cy={y} rx={i%2?2:5} ry="8" fill="none" stroke="url(#bellMetal)" strokeWidth="3"/>)}
<circle cx="80" cy="58" r="9" fill="url(#bellBead)"/>
<path d="M61 72L73 61H87L99 72Z"/>
<rect x="59" y="67" width="42" height="6" rx="3"/>
<path d="M26 131C51 115 34 80 64 72H96C126 80 109 115 134 131Q80 147 26 131Z"/>
{[83,86,111,114,121].map((y,i)=><path key={y} d={'M'+[49,47,43,42,38][i]+' '+y+' Q80 '+(y+10)+' '+[111,113,117,118,122][i]+' '+y} fill="none" stroke={i%2?'#FFF9F0':'#4A433E'} strokeWidth="1.6"/>)}
{Array.from({length:9},(_,i)=><g key={i} transform={'translate('+(49+i*7.75)+' '+(102-(i-4)**2*.26)+')'}><path d="M0 -7Q7 0 0 6Q-7 0 0 -7Z" fill="url(#bellBead)"/></g>)}
<path d="M27 127Q80 141 133 127Q141 129 140 138Q80 155 20 138Q19 129 27 127Z"/>
<ellipse cx="80" cy="139" rx="59" ry="8" fill="#1F1A17" stroke="#C9A227" strokeWidth="2"/>
<g className="pendulum"><rect x="77" y="133" width="6" height="19"/><circle cx="80" cy="153" r="10" fill="url(#bellBead)"/></g>
</g>
</svg>
</div></div><style>{`
#demo .temple-chime{width:144px;margin:14px auto 0;background:radial-gradient(ellipse at 50% 62%,rgba(201,162,39,.25),transparent 68%);transform-origin:50% 0}
#demo .temple-chime .bell-swing{display:block;overflow:visible;transform-origin:50% 0;filter:drop-shadow(0 7px 5px rgba(31,26,23,.44)) drop-shadow(0 0 5px rgba(201,162,39,.25))}
@keyframes templeSwing{from{transform:rotate(calc(-1 * var(--arc)))}to{transform:rotate(var(--arc))}}
@media(prefers-reduced-motion:no-preference){
#demo .temple-chime .bell-swing{--arc:5deg;animation:templeSwing 2.6s ease-in-out infinite alternate}
#demo .pendulum{--arc:8deg;transform-origin:80px 133px;animation:templeSwing 2.6s -.35s ease-in-out infinite alternate-reverse}
@media(hover:hover) and (min-width:768px){#demo .temple-chime:hover .bell-swing{--arc:10deg}}
@media(max-width:767px){#demo .temple-chime .bell-swing,#demo .pendulum{--arc:3deg}}
}
@media(max-width:767px){#demo .temple-chime{width:104px;margin-top:10px}}
#demo form{background:linear-gradient(145deg,#FFF9F0,#F7EDE0 70%,#F7EDE0);border:1px solid #C9A227;border-radius:clamp(24px,2.5vw,34px);box-shadow:inset 0 2px 2px rgba(255,255,255,.6),inset 0 -2px 4px rgba(201,162,39,.08),0 3px 0 #C9A227,0 12px 24px rgba(122,31,43,.22),0 28px 50px rgba(31,26,23,.26);transition:transform .32s ease}
#demo form{padding:clamp(16px,2vw,24px);display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:18px;row-gap:12px}
#demo form>label:not(:has([name="cityState"],[name="phone"])){grid-column:1/-1}
#demo form>label{display:grid;grid-row:span 2;grid-template-rows:subgrid;row-gap:4px;min-width:0}
#demo form>button[type=submit]{grid-column:1/-1;justify-self:start;margin-top:6px}
#demo form>.enquiry-msg{grid-column:1/-1;margin-top:0}
@media(max-width:767px){#demo form{grid-template-columns:minmax(0,1fr)}}
#demo form label{color:var(--primary)}
#demo form>label>span{display:flex;align-items:center;gap:8px}
#demo form>label>span svg{flex:none;color:#C9A227}
#demo form>label :is(input,select,textarea){padding:8px 12px;margin:0;width:100%;min-width:0;height:46px}
#demo form>label textarea{height:46px;min-height:46px}
#demo form :is(input,select,textarea){min-width:0;max-width:100%;background-color:#FFF9F0;color:#1F1A17;border-color:#C9A227;border-radius:12px;box-shadow:inset 0 2px 5px rgba(31,26,23,.12),0 1px 1px rgba(255,255,255,.8);transition:transform .2s,border-color .2s,box-shadow .2s}
#demo form :is(input,select,textarea):focus{outline:2px solid rgba(201,162,39,.5);outline-offset:2px;border-color:#7A1F2B;box-shadow:inset 0 1px 3px rgba(31,26,23,.09),0 0 12px rgba(201,162,39,.33),0 4px 10px rgba(122,31,43,.14)}
#demo form button[type=submit]{background:linear-gradient(155deg,#C9A227,#E8751A 65%,#E8751A);color:#1F1A17;border-color:#C9A227;box-shadow:inset 0 2px rgba(255,255,255,.4),0 5px #7A1F2B,0 10px 18px rgba(31,26,23,.2);transition:transform .14s,box-shadow .14s;white-space:normal;max-width:100%}
#demo form button[type=submit]:enabled:active{transform:translateY(4px);box-shadow:inset 0 2px 4px rgba(31,26,23,.19),0 1px #7A1F2B}
@media(min-width:900px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){
#demo form:hover:not(:focus-within){transform:perspective(1200px) translateY(-5px) rotateX(1.5deg) rotateY(-1deg)}
}
@media(prefers-reduced-motion:no-preference){
#demo form :is(input,select,textarea):focus{transform:translateY(-2px)}
}
#demo .demo-form-col{display:grid;gap:12px;align-self:end;min-width:0}
#demo .demo-notice{margin:0;text-align:center;font-size:13px;color:var(--surface);border:1px solid rgba(201,162,39,.45);background:rgba(255,249,240,.06);padding:8px 14px;border-radius:24px}
`}</style><div className="demo-form-col"><form noValidate onChange={()=>{if(enquiry.status!=='idle'&&enquiry.status!=='loading')setEnquiry({status:'idle',message:''})}} onSubmit={async e=>{
 e.preventDefault()
 const form=e.currentTarget
 const fd=new FormData(form)
 const payload={
  templeName:String(fd.get('templeName')||''),
  cityState:String(fd.get('cityState')||''),
  contactPerson:String(fd.get('contactPerson')||''),
  phone:String(fd.get('phone')||''),
  monthlyDevoteeVolume:String(fd.get('monthlyDevoteeVolume')||''),
  website:String(fd.get('website')||'').trim(),
 }
 const phoneDigits=payload.phone.replace(/\D/g,'')
 if(payload.templeName.trim().length<2){
  setEnquiry({status:'error',message:t('Please enter the temple name (at least 2 characters).','கோயில் பெயரை உள்ளிடவும் (குறைந்தது 2 எழுத்துகள்).')})
  return
 }
 if(payload.cityState.trim().length<2){
  setEnquiry({status:'error',message:t('Please enter the city and state.','நகரம் மற்றும் மாநிலத்தை உள்ளிடவும்.')})
  return
 }
 if(payload.contactPerson.trim().length<2){
  setEnquiry({status:'error',message:t('Please enter the contact person name.','தொடர்பு நபர் பெயரை உள்ளிடவும்.')})
  return
 }
 if(phoneDigits.length<7||phoneDigits.length>15){
  setEnquiry({status:'error',message:t('Please enter a valid phone/WhatsApp number.','சரியான தொலைபேசி/WhatsApp எண்ணை உள்ளிடவும்.')})
  return
 }
 if(!payload.monthlyDevoteeVolume.trim()){
  setEnquiry({status:'error',message:t('Please select the monthly devotee volume.','மாதாந்திர பக்தர்கள் எண்ணிக்கையைத் தேர்ந்தெடுக்கவும்.')})
  return
 }
 setEnquiry({status:'loading',message:''})
 try{
  const res=await fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
  const data=await res.json().catch(()=>({}))
  if(!res.ok||!data.ok){
   setEnquiry({status:'error',message:data.error||t('Could not submit your enquiry. Please try again.','விண்ணப்பத்தை அனுப்ப முடியவில்லை. மீண்டும் முயற்சிக்கவும்.')})
   return
  }
  form.reset()
  setEnquiry({status:'success',message:t('Thank you, our team will contact you','நன்றி, எங்கள் குழு உங்களைத் தொடர்பு கொள்ளும்')})
 }catch{
  setEnquiry({status:'error',message:t('Network error. Please try again or email sales@atriowings.in.','இணையப் பிழை. மீண்டும் முயற்சிக்கவும் அல்லது sales@atriowings.in க்கு மின்னஞ்சல் அனுப்பவும்.')})
 }
}}>
<div className="hp-field" aria-hidden="true"><label>Website<input name="website" type="text" tabIndex={-1} autoComplete="off"/></label></div>
<label><span><Landmark size={16} strokeWidth={2} aria-hidden="true"/>{t('Temple Name','கோயில் பெயர்')}</span><input required name="templeName" type="text" maxLength={160}/></label>
<label><span><MapPin size={16} strokeWidth={2} aria-hidden="true"/>{t('City/State','நகரம்/மாநிலம்')}</span><input required name="cityState" type="text" maxLength={120}/></label>
<label><span><Phone size={16} strokeWidth={2} aria-hidden="true"/>{t('Phone/WhatsApp','தொலைபேசி/WhatsApp')}</span><input required name="phone" type="tel" maxLength={30}/></label>
<label><span><Users size={16} strokeWidth={2} aria-hidden="true"/>{t('Contact Person','தொடர்பு நபர்')}</span><input required name="contactPerson" type="text" maxLength={120}/></label>
<label><span><ChartPie size={16} strokeWidth={2} aria-hidden="true"/>{t('Monthly Devotee Volume','மாதாந்திர பக்தர்கள் எண்ணிக்கை')}</span><select required name="monthlyDevoteeVolume" defaultValue="">
<option value="" disabled>{t('Select monthly devotee volume','மாதாந்திர பக்தர்கள் எண்ணிக்கையைத் தேர்ந்தெடுக்கவும்')}</option>
<option value={t('Up to 500','500 வரை')}>{t('Up to 500','500 வரை')}</option>
<option value="501-2,500">501-2,500</option>
<option value="2,501-10,000">2,501-10,000</option>
<option value="10,000+">10,000+</option>
</select></label>
<button className="btn" type="submit" disabled={enquiry.status==='loading'}>{enquiry.status==='loading'?t('Sending...','அனுப்புகிறது...'):t('Submit Demo Enquiry','செயல்விளக்க விண்ணப்பம் அனுப்பு')}<ArrowRight/></button>
{enquiry.message&&<small role={enquiry.status==='error'?'alert':'status'} className={'enquiry-msg '+enquiry.status}>{enquiry.message}</small>}
</form><p className="demo-notice">{t('Evaluators: Use demo credentials.','மதிப்பீட்டாளர்கள்: செயல்விளக்க உள்நுழைவு விவரங்களைப் பயன்படுத்தவும்.')}</p></div></section></div>
<footer className="temple-footer">
 <div className="wrap footer-grid">
  <div><Brand/><p>{t('Temple management software in English and Tamil.','தமிழ் மற்றும் ஆங்கிலத்தில் கோயில் நிர்வாக மென்பொருள்.')}</p><a className="btn" href="#demo">{demo}<ArrowRight/></a></div>
  <div><h3>{t('Quick Links','விரைவு இணைப்புகள்')}</h3>{Object.entries(nav).map(([key,name])=><a key={key} href={'#'+key}>{name}</a>)}</div>
  <div><h3>{t('Product','தயாரிப்பு')}</h3><a href={portal||'https://tms.atriowings.in/website'}>{t('Explore Live Portal','நேரடி தளத்தை ஆராயுங்கள்')}</a><a href="#pricing">{nav.pricing}</a><a href="#demo">{demo}</a></div>
  <div><h3>{t('Contact','தொடர்பு')}</h3>
   <a href="mailto:sales@atriowings.in"><Mail/>sales@atriowings.in</a>
   <a href="tel:+918825948859"><Phone/>+91 88259 48859</a>
   <address><MapPin/>{t('No. 1, Gurudev Complex, 57th St, Venkatraman Nagar, Korattur, Chennai, Tamil Nadu 600 080','எண் 1, குருதேவ் வளாகம், 57வது தெரு, வெங்கட்ராமன் நகர், கொரட்டூர், சென்னை, தமிழ்நாடு 600 080')}</address>
  </div>
 </div>
 <div className="wrap footer-bottom">© 2026 Atriowings Temple Software</div>
</footer>
<style>{`
#home .tag{color:var(--tertiary);letter-spacing:.16em}
#home .brand{display:inline-flex;align-items:center;gap:10px;flex-shrink:0;min-width:0;max-width:none;overflow:visible;white-space:nowrap;line-height:1}
#home header .brand{max-width:none;overflow:visible;text-overflow:clip}
#home .brand .brand-logo{height:40px;width:auto;object-fit:contain;flex-shrink:0}
#home .brand .brand-text{display:flex;flex-direction:column;line-height:1.08;gap:2px}
#home .brand .brand-name{font-family:var(--ser);font-weight:700;font-size:26px;letter-spacing:-.02em;color:var(--primary);white-space:nowrap}
#home .brand .brand-sub{font-family:var(--sans);font-weight:600;font-size:15px;letter-spacing:.02em;color:var(--secondary);white-space:nowrap}
#home :is(.demo-intro,.temple-footer) .brand .brand-name{color:var(--surface-card)}
#home :is(.demo-intro,.temple-footer) .brand .brand-logo{height:38px;filter:drop-shadow(0 0 1.5px rgba(255,249,240,.92)) drop-shadow(0 0 4px rgba(255,249,240,.35))}
@media(max-width:800px){#home header .brand .brand-logo{height:32px}#home header .brand .brand-name{font-size:20px}#home header .brand .brand-sub{font-size:12px}}
#home :is(.hero,.ritual,.wine) .tag{color:var(--tertiary)}
#home .tag::before,#home .tag::after{height:2px;background:var(--tertiary)}
#home .tag::after{width:52px;flex:none}
#home main h2,#home #faq h2{color:var(--primary)}
#home h2 em{color:var(--secondary);font-style:italic}
#home :is(.ritual,.wine,.hero) :is(h1,h2){color:var(--surface)}
#home :is(.ritual,.wine,.hero) :is(h1,h2) em{color:var(--secondary)}
.seva-marquee{background:var(--primary);color:var(--surface);overflow:hidden}
.seva-track,.seva-track>div,.seva-track span{display:flex;align-items:center;width:max-content;flex:none}
.seva-track{animation:sevaLoop 56s linear infinite}
.seva-track>div{min-width:100vw;justify-content:space-around}
.seva-track span{padding:17px 0;font-size:clamp(11px,1vw,14px);font-weight:600;letter-spacing:.095em;text-transform:uppercase;white-space:nowrap}
.seva-track i{margin-inline:clamp(18px,2.5vw,44px);color:var(--tertiary);font:normal 20px serif}
@keyframes sevaLoop{to{transform:translateX(-50%)}}
@media(hover:hover){.seva-marquee:hover .seva-track{animation-play-state:paused}}
@media(prefers-reduced-motion:reduce){
 .seva-track{animation:none;width:100%}
 .seva-track>div{width:100%;min-width:0;flex-wrap:wrap;justify-content:center}
 .seva-track>div[aria-hidden=true]{display:none}
 .seva-track span{white-space:normal;max-width:100%;padding:9px 12px}
}
#demo .demo-intro{position:relative;isolation:isolate;min-width:0;padding:clamp(18px,2.5vw,44px);border-radius:24px;background:var(--primary);color:var(--surface)}
.demo-intro:before{content:"";position:absolute;inset:6% 5% 0 55%;border:1px solid rgba(201,162,39,.31);border-bottom:0;border-radius:100% 100% 0 0/35% 35% 0 0;transform:skewY(-8deg);z-index:-1;mask-image:linear-gradient(var(--on-surface),transparent)}
.demo-contacts{display:grid;gap:12px;margin:24px 0}
.demo-contacts a{padding:14px;border-radius:13px;background:rgba(255,249,240,.06);border:1px solid rgba(201,162,39,.35);box-shadow:inset 0 1px rgba(255,249,240,.08);overflow-wrap:anywhere}
.demo-contacts a:hover{background:rgba(255,249,240,.12)}
.demo-intro .demo-badge{display:inline-block;font-size:13px;border:1px solid var(--tertiary);background:rgba(201,162,39,.08);padding:6px 14px;border-radius:24px}
#demo textarea{display:block;width:100%;padding:12px;border:1px solid var(--sandstone);border-radius:8px;margin:6px 0 16px;resize:vertical;font:inherit;color:var(--on-surface);background:var(--surface-card)}
#demo .hp-field{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
#demo form button:disabled{opacity:.7;cursor:wait}
#demo .enquiry-msg{margin-top:12px;font-size:13px;font-weight:600;padding:10px 12px;border-radius:8px}
#demo .enquiry-msg.success{background:var(--sandstone);color:var(--primary);border:1px solid var(--tertiary)}
#demo .enquiry-msg.error{background:var(--sandstone);color:var(--primary);border:1px solid var(--secondary)}
#faq.wrap{width:100%;max-width:860px;margin-inline:auto;padding-inline:clamp(16px,4vw,36px)}
#faq.wrap>div{border-bottom:1px solid var(--sandstone);padding-block:6px}
#faq.wrap button{display:grid;grid-template-columns:minmax(0,1fr) 22px;gap:10px;align-items:center;text-align:left;padding:16px 0;color:var(--primary);font:700 clamp(18px,2vw,23px)/1.4 var(--ser);overflow-wrap:anywhere;transition:color .2s}
#faq.wrap button:before{display:none}
#faq.wrap button:hover,#faq.wrap button span:last-child{color:var(--secondary)}

#faq.wrap button span:last-child{text-align:center;font:400 25px/1 sans-serif}
#faq.wrap p{margin-inline:0;text-align:left;font:inherit;font-size:16px;font-weight:400;line-height:1.65;color:var(--muted);background:var(--surface);border-left:3px solid var(--secondary);overflow-wrap:anywhere}
#faq.wrap p:before,#faq.wrap p:after{content:'';display:block;height:12px}
#faq.wrap p{padding-inline:15px}

header .lang{display:flex;flex-direction:column;justify-content:center;gap:3px;width:62px;height:62px;border-radius:32px 32px 7px 7px;background:linear-gradient(var(--surface-card),var(--sandstone));border:1px solid var(--tertiary);color:var(--primary);box-shadow:inset 0 0 0 2px var(--surface),inset 0 0 0 3px var(--sandstone),0 2px 2px rgba(122,31,43,.07),0 5px 10px rgba(122,31,43,.08);transition:transform .25s,box-shadow .25s}
header .lang svg{background:var(--primary);color:var(--surface);border-radius:50%;padding:4px;box-shadow:0 0 0 1.5px var(--tertiary),inset 0 2px 2px rgba(255,249,240,.2)}
header .lang span{font:bold 12px/1.5 "Noto Sans Tamil Variable",sans-serif;color:var(--primary)}
@media(hover:hover) and (min-width:801px){header .lang:hover{transform:translateY(-2px);box-shadow:inset 0 0 0 2px var(--surface),inset 0 0 0 3px var(--sandstone),0 0 10px rgba(122,31,43,.16),0 7px 14px rgba(122,31,43,.13)}}
@media(max-width:800px){header .lang{width:56px;height:58px}}
.devotee-list.wrap{text-align:center;padding-top:28px}
#home .devotee-list .tag{justify-content:center;color:var(--tertiary)}
.devotee-list .tag:before{content:"";width:52px}
.devotee-list h2{margin:12px 0 20px;text-wrap:balance}
@media(max-width:800px){.visit .journey h2{grid-row:1}.devotee-list h2{font-size:clamp(25px,7.5vw,34px)}}
.hub-sync{display:flex;align-items:flex-start;max-width:460px}
.hub-sync span{display:grid;justify-items:center;gap:8px;width:26%;font-size:14px;text-align:center}
.hub-sync svg,.hub-card svg{color:var(--tertiary);flex-shrink:0}
.hub-sync i{position:relative;flex:1;margin-top:12px;height:1px;background:var(--tertiary)}
.hub-sync i svg{position:absolute;top:-7px;right:-3px}
.hub-sync i:before{content:"";position:absolute;top:-3px;width:7px;height:7px;background:var(--tertiary);border-radius:50%;animation:hubFlow 3s infinite}
.hub-sync i:nth-of-type(2):before{animation-delay:1.5s}
@keyframes hubFlow{0%,50%,100%{opacity:0;left:0}10%,40%{opacity:1}49%{left:95%;opacity:0}}
.hub-card{align-self:center;padding:clamp(18px,2.5vw,32px)}
.hub-card>div{display:flex;gap:14px;align-items:flex-start}
.hub-card>div+div{border-top:1px solid var(--sandstone);padding-top:20px;margin-top:20px}
.hub-card h3{margin:0 0 8px;font-size:clamp(19px,2vw,24px)}
.hub-card small,.hub-languages span{display:inline-block;font:600 12px/1.6 "Inter Variable","Noto Sans Tamil Variable",sans-serif;padding:3px 10px;color:var(--primary);background:var(--surface);border:1px solid var(--tertiary);border-radius:24px}
.hub-card small{background:var(--sandstone);vertical-align:middle;margin:0;padding:1px 7px}
.hub-languages,.hub-demo,.hub-demo span{display:flex;align-items:center;gap:8px}
.hub-languages{flex-wrap:wrap}
.hub-demo span{gap:3px}
.hub-demo i{height:16px;width:2px;background:var(--secondary);animation:hubVoice .65s ease-in-out infinite alternate}
.hub-demo p{font-size:14px;margin:0;min-width:0;white-space:normal;overflow-wrap:anywhere;line-height:1.65}
@keyframes hubVoice{from{transform:scaleY(.2)}to{transform:scaleY(1.15)}}
@media(max-width:480px){.hub-sync span{font-size:12px}.hub-card>div{gap:8px}.hub-card>div>svg{width:18px}.hub-demo{gap:5px}}
@media(prefers-reduced-motion:reduce){.hub-sync i:before{animation:none}}

.temple-footer{background:var(--primary);color:var(--surface);border-top:3px solid var(--secondary);font-size:15px}
.footer-grid{display:grid;grid-template-columns:1.2fr .85fr 1fr 1.45fr;gap:3vw;padding-block:48px}
.footer-grid>div{display:flex;flex-direction:column;align-items:flex-start;gap:12px;min-width:0;overflow-wrap:anywhere}
.footer-grid h3,.footer-grid p,.footer-grid .brand{color:inherit;margin:0}
.footer-grid h3{font-size:22px;margin-bottom:8px}
.footer-grid a,.footer-grid address{display:flex;gap:10px;max-width:100%;line-height:1.6;font-style:normal}
.footer-grid .brand{gap:0}
.footer-grid a:hover,.footer-grid address svg,.footer-grid a[href^=tel] svg,.footer-grid a[href^=mailto] svg{color:var(--secondary)}
.footer-grid svg{flex-shrink:0}
.footer-grid :is(address,a:not(.brand)) svg{width:18px}
.footer-grid .btn{background:var(--secondary);color:var(--surface-card);padding:12px 18px;font-weight:700}
.footer-grid .btn:hover{background:var(--surface);color:var(--primary)}
.footer-bottom{border-top:1px solid rgba(255,249,240,.3);text-align:center;padding-block:18px;font-size:13px}
@media(max-width:1000px){.footer-grid{grid-template-columns:1fr 1fr;gap:32px}}
@media(max-width:640px){.footer-grid{grid-template-columns:1fr;padding-block:30px}#faq.wrap p{font-size:15px}}
`}</style><dialog ref={tour} onClick={e=>{if(e.target===tour.current)tour.current.close()}}><div className="tour"><button aria-label="Close" className="close" onClick={()=>tour.current.close()}><X/></button><div className="tag">{t("Atriowings Temple Software","ஏட்ரியோவிங்ஸ் கோயில் மென்பொருள்")} · 0{slide+1} / 03</div><h2>{cards[slide][1]}</h2><p>{cards[slide][2]}</p><article key={slide}><small>{t('Sample data','மாதிரி தகவல்')}</small>{[[[t('Archana','அர்ச்சனை'),'07:00 AM'],[t('Abhishekam','அபிஷேகம்'),'08:30 AM'],[t('Deepa aradhana','தீப ஆராதனை'),'06:00 PM']],[[t('Digital Hundi','மின்னணு உண்டியல்'),'₹8,500'],[t('Annadhanam','அன்னதானம்'),'₹5,000'],[t('Total','மொத்தம்'),'₹13,500']],[[t('Collections','வசூல்'),'₹18,500'],[t('Expenses','செலவு'),'₹4,000'],[t('Balance','இருப்பு'),'₹14,500']]][slide].map(([a,b])=><div className="row" key={a}>{a}<b>{b}</b></div>)}</article><div className="row"><button disabled={!slide} onClick={()=>L(slide-1)}>{t('Previous','முந்தையது')}</button>{slide===2?<a href="#demo" className="btn" onClick={()=>tour.current.close()}>{demo}</a>:<button className="btn" onClick={()=>L(slide+1)}>{t('Next','அடுத்து')}<ArrowRight/></button>}</div></div></dialog></div>}
createRoot(document.getElementById('root')).render(<App/>)









