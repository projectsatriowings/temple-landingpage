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
const favicon=branding['./branding/favicon.ico']
if(favicon){
 const icon=document.createElement('link')
 icon.rel='icon'
 icon.href=favicon
 document.head.append(icon)
}
function Brand(){return <a href="#home" className="brand">{goldLogo?<img src={goldLogo} alt="" style={{height:"1em",width:"auto",objectFit:"contain",marginRight:8}}/>:<svg viewBox="0 0 50 54" width="45" fill="currentColor" aria-hidden="true"><path d="M23 3l2-3 2 3-2 5zM17 10h16l3 5H14zm-2 7h20l3 5H12zm-3 7h26l3 5H9zm-3 7h32l4 5H5zM7 38h36v11H30v-6q-5-8-10 0v6H7zM2 51h46v3H2z"/><path fill="#e8751a" d="M14 4h3v5h-3zm19 0h3v5h-3zM23 12h4v3h-4zm0 7h4v3h-4zm0 7h4v3h-4zm0 7h4v3h-4z"/></svg>}Temple<span>OS</span></a>}
function App(){
const tour=React.useRef(null),[slide,L]=useState(0)
const [ta,T]=useState(false),[activeRoleId,setActiveRoleId]=useState('overview'),[openFaq,setOpenFaq]=useState(-1),[year,Y]=useState(false),[menu,M]=useState(false),[draft,D]=useState(''),[step,S]=useState(0)
const t=(a,b)=>ta?b:a,nav={why:t('Features','வசதிகள்'),portals:t('Portals','தளங்கள்'),pricing:t('Pricing','கட்டணம்'),security:t('Security','பாதுகாப்பு'),faq:t('FAQ','கேள்விகள்')}
const portal=import.meta.env.VITE_PORTAL_URL
const link=(url,label,cls='')=><a className={cls} href={url||undefined} aria-disabled={!url}>{label}</a>
const demo=t('Book Live Demo','நேரடி செயல்விளக்கம்'),roles=[
[t('Temple Admin & Trustee','நிர்வாகி மற்றும் அறங்காவலர்'),t('Morning Briefing · Action Queue · Festival Command Mode','காலைச் சுருக்கம் · செயல் வரிசை · விழா கட்டுப்பாட்டு முறை'),Landmark,'overview','tablet'],
[t('Counter Staff','கவுன்டர் ஊழியர்'),t('3-Step Turbo POS · Thermal 80mm Receipts · Day-Close','3 படி டர்போ POS · 80 மிமீ வெப்ப அச்சு ரசீதுகள் · நாள் முடிவு'),Ticket,'counter-home','tablet'],
[t('Archaka/Priest','அர்ச்சகர்'),t('Sanctum Timeline · Gotra/Nakshatra · Prep Checklist','சன்னதி கால அட்டவணை · கோத்திரம்/நட்சத்திரம் · தயாரிப்பு பட்டியல்'),Flame,'priest-home','tablet'],
[t('Trust Accountant','அறக்கட்டளை கணக்காளர்'),t('Bank Reconciliation · Period Locks · 80G & Trustee Pack','வங்கி ஒப்பீடு · கணக்குக் காலப் பூட்டு · 80G மற்றும் அறங்காவலர் தொகுப்பு'),ChartPie,'accountant-home','tablet'],
[t('Devotee','பக்தர்'),t('Live Darshan · Virtual Queue · Offline QR Pass','நேரலை தரிசனம் · மெய்நிகர் வரிசை · இணையமில்லா QR சீட்டு'),Smartphone,'mobile','tablet'],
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
const plans=['Starter','Standard','Professional','Enterprise']
return <div lang={ta?'ta':'en'} id="home">
<header><div className="wrap row"><Brand/><nav className={menu?'open':''}>{Object.entries(nav).map(([k,v])=><a key={k} href={'#'+k} onClick={()=>M(false)}>{v}</a>)}{link(portal,t('Explore Live Portal','நேரடி தளத்தை ஆராயுங்கள்'))}<a className="mobile-demo btn" href="#demo" onClick={()=>M(false)}>{demo}</a></nav><div className="row actions"><button className="lang" onClick={()=>{T(!ta);M(false);D('')}}><Globe2 size={24} aria-hidden="true"/><span>{ta?'English':'தமிழ்'}</span></button><a className="btn" href="#demo">{demo}<ArrowRight/></a><button className="burger" aria-label="Menu" aria-expanded={menu} onClick={()=>M(!menu)}>{menu?<X/>:<Menu/>}</button></div></div></header>
<main><CinematicHero ta={ta}><div className="hero"><img src={import.meta.env.VITE_TEMPLE_HERO || '/temple.png'} alt="" fetchPriority="high"/><div className="embers" aria-hidden="true">{Array.from({length:32},(_,i)=><i key={i} style={{left:(i*37%100)+'%',animationDelay:-(i*1.9%12)+'s',animationDuration:8+i%6+'s'}}/>)}</div><div className="wrap"><div className="copy">
<div className="tag"><Flower2 size={21}/>{t('Temple management software','கோயில் நிர்வாக மென்பொருள்')}</div>
<h1>{t('The Operating System for','இயக்க முறைமை')} <em>{t('Modern Temples & Sacred Trusts','நவீன கோயில்கள் மற்றும் புனித அறக்கட்டளைகளுக்கு')}</em></h1>
<p>{t('Counter bookings, 80G donations, trust accounting, live darshan queues and devotee mobile apps on one platform in English and Tamil.','கவுன்டர் முன்பதிவு, 80G நன்கொடை, அறக்கட்டளை கணக்குகள், நேரடி தரிசன வரிசை மற்றும் பக்தர் கைபேசி செயலிகள் ஒரே தளத்தில், தமிழ் மற்றும் ஆங்கிலத்தில்.')}</p>
<div className="buttons"><a href="#demo" className="btn"><CalendarDays/>{t('Request a Demo','செயல்விளக்கம் கோருக')}</a>{link(portal,t('View Live Temple Portal','நேரடி கோயில் தளம்'),'btn outline')}</div>
<div className="note summary"><MonitorPlay size={18}/>{t('Live Darshan · 15m wait','நேரடி தரிசனம் · 15 நிமிடக் காத்திருப்பு')} <ChartPie size={18}/>{t("Today's Collections","இன்றைய வசூல்")}</div>
</div></div></div>
</CinematicHero><div id="portals" className="portals"><div className="wrap">{[[Landmark,t('Temple Admin','கோயில் நிர்வாகம்'),t('Daily operations','தினசரி பணிகள்'),'roles',0],[Globe2,t('Public Website','இணையதளம்'),t('Timings & bookings','நேரம் மற்றும் பதிவு'),'devotees',0],[Smartphone,t('Devotee App','பக்தர் செயலி'),t('Darshan & QR passes','தரிசனம் மற்றும் QR'),'devotees',1]].map(([I,a,b,k,j])=><a key={a} href={'#'+k} onClick={()=>k==='roles'?R(j):S(j)}><I/><div><b>{a}</b><small>{b}</small></div><ChevronRight className="go"/></a>)}</div></div>
<div className="ritual"><div className="wrap split"><div className="lamp"><React.Suspense fallback={<Flower2/>}><Lamp ta={ta}/></React.Suspense></div><div><div className="tag">{t('A day with TempleOS','TempleOS உடன் ஒரு நாள்')}</div><h2>{t('From the first lamp to the last','முதல் தீபம் முதல் இறுதி பூஜை')} <em>{t('pooja','வரை')}</em></h2>{[t('Open the morning pooja schedule','காலை பூஜை அட்டவணையைப் பார்க்கவும்'),t('Track offerings throughout the day','நாள் முழுவதும் காணிக்கைகளைக் கண்காணிக்கவும்'),t('Review the day’s collections','தினசரி வசூலைச் சரிபார்க்கவும்')].map((v,i)=><button key={i} className="ritem" onClick={()=>{L(i);tour.current.showModal()}}><span>0{i+1}</span>{v}<ArrowRight/></button>)}</div></div></div>
<section id="why" className="wrap"><div className="tag">{t('Why TempleOS','ஏன் TempleOS')}</div><h2>{t('One place for daily temple','தினசரி கோயில் பணிகள் ஒரே')} <em>{t('work','இடத்தில்')}</em></h2><div className="grid md:grid-cols-3 gap-5">{[[Ticket,t('Zero Counter Chaos','குழப்பமில்லா கவுன்டர் சேவை')],[ChartPie,t('100% Audit-Ready Trust Ledger','தணிக்கைக்கு 100% தயாரான அறக்கட்டளை பேரேடு')],[Users,t('Connected Devotees Everywhere','எங்கும் இணைந்த பக்தர்கள்')]].map(([I,a])=><article key={a}><I/><h3>{a}</h3></article>)}</div></section>
<div className="tint role-track" ref={roleTrack}><section id="roles" className="wrap"><div className="tag">{t('User Roles','பயனர் பணிகள்')}</div><h2>{t('How each person uses','ஒவ்வொருவருக்கும் ஏற்ற')} <em>{t('TempleOS','வசதிகள்')}</em></h2><div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(250px,0.7fr)_minmax(0,1.45fr)] lg:gap-12"><div>{roles.map(({title:a,description:b,Icon:I,id})=><button key={id} aria-pressed={activeRoleId===id} onClick={()=>chooseRole(id)} className="option"><I/><span>{a}{activeRoleId===id&&<small>{b}</small>}</span></button>)}</div><ThreeDPreviewCarousel ta={ta} roles={roles} activeRoleId={activeRoleId} onRoleChange={chooseRole} embedded/></div></section></div>
<div className="wrap devotee-list">
<div className="tag">{t('Devotee Experience','பக்தர் அனுபவம்')}</div>
<h2>{t('Devotee Experience','பக்தர் அனுபவம்')} <em>{t('Website + Mobile App','இணையதளம் மற்றும் கைபேசி செயலி')}</em></h2></div>
<div className="seva-marquee"><div className="seva-track">{[0,1].map(copy=><div key={copy} aria-hidden={copy===1}>
{t('Live Darshan Theatre · Deterministic Panchangam · Remote Virtual Queue · Offline QR Darshan Pass · 1-Tap Repeat Seva · Opt-In Donor Wall','நேரலை தரிசன அரங்கம் · நிர்ணயிக்கப்பட்ட பஞ்சாங்கம் · தொலைநிலை மெய்நிகர் வரிசை · இணையமில்லா QR தரிசனச் சீட்டு · ஒரே தொடுதலில் மீண்டும் சேவை · விருப்பத்தின் பேரில் நன்கொடையாளர் பட்டியல்').split(' · ').map(item=><span key={item}>{item}<i aria-hidden="true">✦</i></span>)}
</div>)}</div></div>
<Visit {...{ta,t,step,S}}/>
<div className="wine communication"><section className="wrap split"><div><div className="tag">{t('Communication Hub','தகவல் தொடர்பு')}</div><h2>{t('One Live','ஒரே நேரடி')} <em>{t('Truth','தகவல்')}</em></h2><div className="hub-sync">
{[[Landmark,t('Admin','நிர்வாகம்')],[Globe2,t('Public Site','பொது இணையதளம்')],[Smartphone,t('Mobile App','கைபேசி செயலி')]].map(([Icon,label],i)=><React.Fragment key={label}>{i>0&&<i aria-hidden="true"><ArrowRight size={14}/></i>}<span><Icon size={24}/>{label}</span></React.Fragment>)}
</div></div>
<article className="hub-card">
<div><Radio/><div><h3>{t('Multi-lingual Broadcasts','பன்மொழி அறிவிப்புகள்')}</h3>
<div className="hub-languages">{['EN','தமிழ்','हिन्दी','తెలుగు'].map(lang=><span key={lang}>{lang}</span>)}</div></div></div>
<div><Headphones/><div><h3>{t('Voice-to-Text Priest Helpdesk','குரலை எழுத்தாக்கும் அர்ச்சகர் உதவி மையம்')} <small>AI</small></h3>
<div className="hub-demo"><Mic size={17}/><span aria-hidden="true">{[1,2,3,4,5].map(n=><i key={n} style={{animationDelay:n*.09+'s'}}/>)}</span><p>{t('When is the next pooja?','அடுத்த பூஜை எப்போது?')}</p></div>
</div></div></article></section></div>
<section id="pricing" className="wrap"><div className="tag">{nav.pricing}</div><h2>{t('Choose a plan for your','கோயிலுக்கான திட்டத்தைத்')} <em>{t('temple','தேர்ந்தெடுங்கள்')}</em></h2><div className="tabs">{[t('Monthly','மாதம்'),t('Yearly','ஆண்டு')].map((a,i)=><button key={a} aria-pressed={year===!!i} onClick={()=>Y(!!i)}>{a}</button>)}</div><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{plans.map((a,i)=><article key={a}><h3>{a}</h3>{i===2&&<small>{t('Popular','பிரபலமானது')}</small>}<strong>₹{([1499,3999,7999,18999][i]*(year?10:1)).toLocaleString('en-IN')}</strong><small>{year?t('per year','ஆண்டுக்கு'):t('per month','மாதத்திற்கு')}</small><a className="btn outline" href="#demo" onClick={()=>{D('')}}>{demo}<ArrowRight/></a></article>)}</div></section>
<div className="tint"><section className="wrap" id="security"><div className="tag">{nav.security}</div><h2>{t("Security, Trust &","பாதுகாப்பு, நம்பிக்கை மற்றும்")} <em>{t("Compliance","இணக்கம்")}</em></h2><div className="grid md:grid-cols-3 gap-5">{[[ShieldCheck,t('80G / GST / FCRA settings','80G / GST / FCRA அமைப்புகள்'),t('HRCE/Endowment verification','அறநிலையத்துறை சரிபார்ப்பு')],[KeyRound,'RBAC + 2FA',t('Immutable audit logs','மாற்ற முடியாத தணிக்கைப் பதிவுகள்')],[Lock,t('PostgreSQL data isolation','PostgreSQL தரவுப் பிரித்தல்')]].map(([I,a,b])=><article key={a}><I/><h3>{a}</h3>{b&&<p>{b}</p>}</article>)}</div></section></div>
<section className="wrap" id="faq"><h2>{ta ? nav.faq : <>FA<em>Q</em></>}</h2>{[
[t('Which languages are supported?','எந்த மொழிகள் ஆதரிக்கப்படுகின்றன?'),t('English and Tamil','ஆங்கிலம் மற்றும் தமிழ்')],
[t('Which billing periods are available?','எந்தக் கட்டணக் காலங்கள் உள்ளன?'),t('Monthly and yearly','மாதாந்திரம் மற்றும் ஆண்டுதோறும்')],
[t('How does the live darshan queue and QR pass work?','நேரலை தரிசன வரிசையும் QR சீட்டும் எவ்வாறு செயல்படுகின்றன?'),t('Devotees can track their queue position and estimated wait time in real time. Upcoming bookings include an offline-ready QR darshan pass.','பக்தர்கள் வரிசையில் தங்கள் இடத்தையும் மதிப்பிடப்பட்ட காத்திருப்பு நேரத்தையும் உடனுக்குடன் பார்க்கலாம். வரவிருக்கும் முன்பதிவுகளில் இணையமின்றிப் பயன்படுத்தக்கூடிய QR தரிசனச் சீட்டு அடங்கும்.')],
[t('How is temple data kept secure?','கோயில் தரவுகள் எவ்வாறு பாதுகாக்கப்படுகின்றன?'),t("TempleOS uses role-based access control (RBAC), optional two-factor authentication (2FA) and immutable audit logs. Data isolation keeps each temple's information separate.",'TempleOS பணி சார்ந்த அணுகல் கட்டுப்பாடு (RBAC), விருப்ப இரு காரணி அங்கீகாரம் (2FA) மற்றும் மாற்ற முடியாத தணிக்கைப் பதிவுகளைப் பயன்படுத்துகிறது. ஒவ்வொரு கோயிலின் தகவல்களும் தனித்தனியாக வைக்கப்படுகின்றன.')]
].map(([question,answer],i)=><div key={i}>
<button aria-expanded={openFaq===i} aria-controls={'faq-answer-'+i} onClick={()=>setOpenFaq(openFaq===i?-1:i)}><span aria-hidden="true">Q</span><span>{question}</span><span aria-hidden="true">{openFaq===i?'−':'+'}</span></button>
<div id={'faq-answer-'+i} aria-hidden={openFaq!==i}><p>{answer}</p></div>
</div>)}</section></main>
<div className="wine" id="demo"><section className="wrap split"><div className="demo-intro">{goldLogo&&<Brand/>}
<div className="tag">{demo}</div>
<h2>{t('Book Your Demo','செயல்விளக்கத்தைப் பதிவு செய்யுங்கள்')} <em>{t('Now','இப்போதே')}</em></h2>
<p>{t('See counter bookings and 80G donations.','கவுன்டர் முன்பதிவுகளையும் 80G நன்கொடைகளையும் பாருங்கள்.')}<br/>{t('Explore trust accounting and live darshan queues.','அறக்கட்டளை கணக்குகளையும் நேரடி தரிசன வரிசைகளையும் பாருங்கள்.')}</p>
<div className="demo-contacts">
<a className="flex items-center gap-3 break-all" href="mailto:sales@atriowings.in"><Mail size={19} color="#E8751A" className="shrink-0"/>sales@atriowings.in</a>
<a className="flex items-center gap-3" href="tel:+918825948859"><Phone size={19} color="#E8751A" className="shrink-0"/>+91 88259 48859</a>
</div><p className="demo-badge">{t('Evaluators: Use demo credentials.','மதிப்பீட்டாளர்கள் செயல்விளக்க உள்நுழைவு விவரங்களைப் பயன்படுத்தவும்.')}</p></div><form onChange={()=>D('')} onSubmit={e=>{e.preventDefault();D(Array.from(new FormData(e.currentTarget).values()).filter(Boolean).join(' · '))}}>
{[t('Temple Name','கோயில் பெயர்'),t('City/State','நகரம்/மாநிலம்'),t('Contact Person','தொடர்பு நபர்'),t('Phone/WhatsApp','தொலைபேசி/WhatsApp'),t('Monthly Devotee Volume','மாதாந்திர பக்தர்கள் எண்ணிக்கை')].map((a,i)=><label key={i}>{a}<input required name={'field'+i} type={i===3?'tel':i===4?'number':'text'} min={i===4?0:undefined}/></label>)}

<button className="btn">{t('Review demo request','விண்ணப்பத்தைப் பார்க்க')}<ArrowRight/></button><small role="status">{draft} {t('Preview only. No information is sent.','முன்னோட்டம் மட்டும். தகவல் அனுப்பப்படாது.')}</small></form></section></div>
<footer className="temple-footer">
 <div className="wrap footer-grid">
  <div><Brand/><p>{t('Temple management software in English and Tamil.','தமிழ் மற்றும் ஆங்கிலத்தில் கோயில் நிர்வாக மென்பொருள்.')}</p><a className="btn" href="#demo">{demo}<ArrowRight/></a></div>
  <div><h3>{t('Quick Links','விரைவு இணைப்புகள்')}</h3>{Object.entries(nav).map(([key,name])=><a key={key} href={'#'+key}>{name}</a>)}</div>
  <div><h3>{t('Product','தயாரிப்பு')}</h3><a href={portal||'https://tms.atriowings.in/website'}>{t('Explore Live Portal','நேரடி தளத்தை ஆராயுங்கள்')}</a><a href="#pricing">{nav.pricing}</a><a href="#demo">{demo}</a></div>
  <div><h3>{t('Contact','தொடர்பு')}</h3>
   <a href="mailto:sales@atriowings.in"><Mail/>sales@atriowings.in</a>
   <a href="tel:+918825948859"><Phone/>+91 88259 48859</a>
   <address><MapPin/>No. 1, Gurudev Complex, 57th St, Venkatraman Nagar, Korattur, Chennai, Tamil Nadu 600 080</address>
  </div>
 </div>
 <div className="wrap footer-bottom">© {new Date().getFullYear()} TempleOS</div>
</footer>
<style>{`
#home .tag{color:#a57a12;letter-spacing:.16em}
#home :is(.hero,.ritual,.wine) .tag{color:#ffca78}
#home .tag::before,#home .tag::after{height:2px;background:#C9A227}
#home .tag::after{width:52px;flex:none}
#home main h2,#home #faq h2{color:#7A1F2B}
#home h2 em{color:#df7015;font-style:italic}
#home :is(.ritual,.wine,.hero) :is(h1,h2){color:#FFF9F0}
#home :is(.ritual,.wine,.hero) :is(h1,h2) em{color:#ffbf68}
.seva-marquee{background:#7A1F2B;color:#FFF9F0;overflow:hidden}
.seva-track,.seva-track>div,.seva-track span{display:flex;align-items:center;width:max-content;flex:none}
.seva-track{animation:sevaLoop 56s linear infinite}
.seva-track>div{min-width:100vw;justify-content:space-around}
.seva-track span{padding:17px 0;font-size:clamp(11px,1vw,14px);font-weight:600;letter-spacing:.095em;text-transform:uppercase;white-space:nowrap}
.seva-track i{margin-inline:clamp(18px,2.5vw,44px);color:#ffca78;font:normal 20px serif}
@keyframes sevaLoop{to{transform:translateX(-50%)}}
@media(hover:hover){.seva-marquee:hover .seva-track{animation-play-state:paused}}
@media(prefers-reduced-motion:reduce){
 .seva-track{animation:none;width:100%}
 .seva-track>div{width:100%;min-width:0;flex-wrap:wrap;justify-content:center}
 .seva-track>div[aria-hidden=true]{display:none}
 .seva-track span{white-space:normal;max-width:100%;padding:9px 12px}
}
#demo .demo-intro{position:relative;isolation:isolate;min-width:0;padding:clamp(18px,2.5vw,44px);border-radius:24px;background:radial-gradient(ellipse at 100% 35%,#c9a22724,transparent 60%),linear-gradient(135deg,#7A1F2B,#420b19);color:#fff9f0}
.demo-intro:before{content:"";position:absolute;inset:6% 5% 0 55%;border:1px solid #ffcf7750;border-bottom:0;border-radius:100% 100% 0 0/35% 35% 0 0;transform:skewY(-8deg);z-index:-1;mask-image:linear-gradient(black,transparent)}
.demo-contacts{display:grid;gap:12px;margin:24px 0}
.demo-contacts a{padding:14px;border-radius:13px;background:#ffffff0e;border:1px solid #fff9f02e;box-shadow:inset 0 1px #ffffff14;overflow-wrap:anywhere}
.demo-contacts a:hover{background:#ffffff1e}
.demo-intro .demo-badge{display:inline-block;font-size:13px;border:1px solid #ffca7866;background:#ffca7812;padding:6px 14px;border-radius:24px}
#faq.wrap{width:100%;max-width:860px;margin-inline:auto;padding-inline:clamp(16px,4vw,36px)}
#faq.wrap>div{border-bottom:1px solid var(--line);padding-block:6px}
#faq.wrap button{display:grid;grid-template-columns:22px minmax(0,1fr) 22px;gap:10px;align-items:center;text-align:left;padding:16px 0;color:#7A1F2B;font:700 clamp(18px,2vw,23px)/1.4 var(--ser);overflow-wrap:anywhere;transition:color .2s}
#faq.wrap button:before{display:none}
#faq.wrap button:hover,#faq.wrap button span:first-child,#faq.wrap button span:last-child{color:#E8751A}
#faq.wrap button span:first-child{font-size:16px}
#faq.wrap button span:last-child{text-align:center;font:400 25px/1 sans-serif}
#faq.wrap p{margin-inline:32px 0;text-align:left;font:inherit;font-size:16px;font-weight:400;line-height:1.65;color:#434343;background:var(--i);border-left:3px solid #E8751A;overflow-wrap:anywhere}
#faq.wrap p:before,#faq.wrap p:after{content:'';display:block;height:12px}
#faq.wrap p{padding-inline:15px}

header .lang{display:flex;flex-direction:column;justify-content:center;gap:3px;width:62px;height:62px;border-radius:32px 32px 7px 7px;background:linear-gradient(#fffef9,#fff3dc);border:1px solid #C9A227;color:#7A1F2B;box-shadow:inset 0 0 0 2px #fff9f0,inset 0 0 0 3px #efd594,0 2px 2px #7a1f2b12,0 5px 10px #7a1f2b15;transition:transform .25s,box-shadow .25s}
header .lang svg{background:#7A1F2B;color:#fff9f0;border-radius:50%;padding:4px;box-shadow:0 0 0 1.5px #C9A227,inset 0 2px 2px #fff3}
header .lang span{font:bold 12px/1.5 "Noto Sans Tamil Variable",sans-serif;color:#7A1F2B}
@media(hover:hover) and (min-width:801px){header .lang:hover{transform:translateY(-2px);box-shadow:inset 0 0 0 2px #fff9f0,inset 0 0 0 3px #efd594,0 0 10px #c9a22744,0 7px 14px #7a1f2b21}}
@media(max-width:800px){header .lang{width:56px;height:58px}}
.devotee-list.wrap{text-align:center;padding-top:28px}
#home .devotee-list .tag{justify-content:center;color:#C9A227}
.devotee-list .tag:before{content:"";width:52px}
.devotee-list h2{margin:12px 0 20px;text-wrap:balance}
@media(max-width:800px){.visit .journey h2{grid-row:1}.devotee-list h2{font-size:clamp(25px,7.5vw,34px)}}
.hub-sync{display:flex;align-items:flex-start;max-width:460px}
.hub-sync span{display:grid;justify-items:center;gap:8px;width:26%;font-size:14px;text-align:center}
.hub-sync svg,.hub-card svg{color:#C9A227;flex-shrink:0}
.hub-sync i{position:relative;flex:1;margin-top:12px;height:1px;background:#C9A227}
.hub-sync i svg{position:absolute;top:-7px;right:-3px}
.hub-sync i:before{content:"";position:absolute;top:-3px;width:7px;height:7px;background:#ffca78;border-radius:50%;animation:hubFlow 3s infinite}
.hub-sync i:nth-of-type(2):before{animation-delay:1.5s}
@keyframes hubFlow{0%,50%,100%{opacity:0;left:0}10%,40%{opacity:1}49%{left:95%;opacity:0}}
.hub-card{align-self:center;padding:clamp(18px,2.5vw,32px)}
.hub-card>div{display:flex;gap:14px;align-items:flex-start}
.hub-card>div+div{border-top:1px solid var(--line);padding-top:20px;margin-top:20px}
.hub-card h3{margin:0 0 12px;font-size:clamp(19px,2vw,24px)}
.hub-card small,.hub-languages span{display:inline-block;font:600 12px/1.6 "Inter Variable","Noto Sans Tamil Variable",sans-serif;padding:3px 10px;color:#7A1F2B;background:#fff9f0;border:1px solid #C9A227;border-radius:24px}
.hub-card small{background:#f6d98e;vertical-align:middle;margin:0;padding:1px 7px}
.hub-languages,.hub-demo,.hub-demo span{display:flex;align-items:center;gap:8px}
.hub-languages{flex-wrap:wrap}
.hub-demo span{gap:3px}
.hub-demo i{height:16px;width:2px;background:#E8751A;animation:hubVoice .65s ease-in-out infinite alternate}
.hub-demo p{font-size:14px;animation:hubText 6s steps(22) infinite}
@keyframes hubVoice{from{transform:scaleY(.2)}to{transform:scaleY(1.15)}}
@keyframes hubText{0%,12%{clip-path:inset(0 100% 0 0)}55%,100%{clip-path:inset(0)}}
@media(max-width:480px){.hub-sync span{font-size:12px}.hub-card>div{gap:8px}.hub-card>div>svg{width:18px}.hub-demo{gap:5px}}
@media(prefers-reduced-motion:reduce){.hub-sync i:before{animation:none}}

.temple-footer{background:#7A1F2B;color:var(--i);border-top:3px solid #E8751A;font-size:15px}
.footer-grid{display:grid;grid-template-columns:1.2fr .85fr 1fr 1.45fr;gap:3vw;padding-block:48px}
.footer-grid>div{display:flex;flex-direction:column;align-items:flex-start;gap:12px;min-width:0;overflow-wrap:anywhere}
.footer-grid h3,.footer-grid p,.footer-grid .brand{color:inherit;margin:0}
.footer-grid h3{font-size:22px;margin-bottom:8px}
.footer-grid a,.footer-grid address{display:flex;gap:10px;max-width:100%;line-height:1.6;font-style:normal}
.footer-grid .brand{gap:0}
.footer-grid a:hover,.footer-grid address svg,.footer-grid a[href^=tel] svg,.footer-grid a[href^=mailto] svg{color:#E8751A}
.footer-grid svg{flex-shrink:0}
.footer-grid :is(address,a:not(.brand)) svg{width:18px}
.footer-grid .btn{background:#E8751A;color:#270614;padding:12px 18px;font-weight:700}
.footer-grid .btn:hover{background:var(--i);color:#7A1F2B}
.footer-bottom{border-top:1px solid #fff9f04d;text-align:center;padding-block:18px;font-size:13px}
@media(max-width:1000px){.footer-grid{grid-template-columns:1fr 1fr;gap:32px}}
@media(max-width:640px){.footer-grid{grid-template-columns:1fr;padding-block:30px}#faq.wrap p{font-size:15px}}
`}</style><dialog ref={tour} onClick={e=>{if(e.target===tour.current)tour.current.close()}}><div className="tour"><button aria-label="Close" className="close" onClick={()=>tour.current.close()}><X/></button><div className="tag">TempleOS · 0{slide+1} / 03</div><h2>{cards[slide][1]}</h2><p>{cards[slide][2]}</p><article key={slide}><small>{t('Sample data','மாதிரி தகவல்')}</small>{[[[t('Archana','அர்ச்சனை'),'07:00 AM'],[t('Abhishekam','அபிஷேகம்'),'08:30 AM'],[t('Deepa aradhana','தீப ஆராதனை'),'06:00 PM']],[[t('Digital Hundi','மின்னணு உண்டியல்'),'₹8,500'],[t('Annadhanam','அன்னதானம்'),'₹5,000'],[t('Total','மொத்தம்'),'₹13,500']],[[t('Collections','வசூல்'),'₹18,500'],[t('Expenses','செலவு'),'₹4,000'],[t('Balance','இருப்பு'),'₹14,500']]][slide].map(([a,b])=><div className="row" key={a}>{a}<b>{b}</b></div>)}</article><div className="row"><button disabled={!slide} onClick={()=>L(slide-1)}>{t('Previous','முந்தையது')}</button>{slide===2?<a href="#demo" className="btn" onClick={()=>tour.current.close()}>{demo}</a>:<button className="btn" onClick={()=>L(slide+1)}>{t('Next','அடுத்து')}<ArrowRight/></button>}</div></div></dialog></div>}
createRoot(document.getElementById('root')).render(<App/>)









