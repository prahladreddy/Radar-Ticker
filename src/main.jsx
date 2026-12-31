import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Activity, Clock3, Gauge, Maximize2, Settings2, Wifi, X } from 'lucide-react'
import './style.css'

const initialMarkets = [
  { name: 'NIFTY 50', symbol: 'NIFTY', price: '26,184.30', change: '+0.62%', up: true, points: [8,10,9,13,12,17,15,19,18,23,21,27,25,29,31] },
  { name: 'SENSEX', symbol: 'SENSEX', price: '85,612.40', change: '+0.48%', up: true, points: [7,9,8,11,10,14,13,16,15,19,18,22,21,24,26] },
  { name: 'SILVER ETF', symbol: 'SILVER', price: '₹ 212.35', change: '+1.84%', up: true, points: [5,7,6,9,8,12,11,15,14,18,17,22,21,25,30] },
  { name: 'ORAVEL STAYS (OYO)', symbol: 'PRISMOYO', price: '₹ 16.40', change: '30 DEC CLOSE', up: true, points: [8,10,9,12,11,14,13,16,15,18,17,20,19,22,24] },
  { name: 'RELIANCE', symbol: 'RELIANCE', price: '1,548.20', change: '-0.21%', up: false, points: [25,23,24,21,22,18,20,16,17,14,15,12,13,10,11] },
]
const modes = [{id:'markets',label:'Markets',icon:Activity},{id:'clock',label:'Clock & weather',icon:Clock3},{id:'cricket',label:'Cricket',icon:Gauge},{id:'custom',label:'Custom ticker',icon:Settings2}]
function Sparkline({points,down=false}) {
  const coords = points.map((p,i)=>`${i*100/(points.length-1)},${38-p}`).join(' ')
  return <svg className="spark" viewBox="0 0 100 40" preserveAspectRatio="none"><polyline points={coords} fill="none" stroke={down?'#ff5d63':'#37ef91'} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>{points.map((p,i)=><circle key={i} cx={i*100/(points.length-1)} cy={38-p} r="1.5" fill={down?'#ff5d63':'#37ef91'}/>)}</svg>
}
function App(){
 const [mode,setMode]=useState('markets'),[now,setNow]=useState(new Date()),[brightness,setBrightness]=useState(78),[night,setNight]=useState(false),[settings,setSettings]=useState(false),[fullscreen,setFullscreen]=useState(false),[message,setMessage]=useState('WELCOME TO RADAR TICKER'),[speed,setSpeed]=useState(24)
 const [watch,setWatch]=useState(initialMarkets),[apiUrl,setApiUrl]=useState(localStorage.getItem('radarQuotesApi')||''),[feedState,setFeedState]=useState('NOT CONNECTED'),[lastUpdated,setLastUpdated]=useState('')
 useEffect(()=>{const t=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(t)},[])
 useEffect(()=>{
  if(!apiUrl.trim()){setFeedState('NOT CONNECTED');return}
  let active=true;
  const load=async()=>{
   try{
    const base=apiUrl.trim().replace(/\/$/,'');
    const res=await fetch(base+'/api/quotes',{headers:{Accept:'application/json'}});
    const body=await res.json();
    if(!res.ok)throw new Error(body.error||'Quote service error');
    if(!active)return;
    setWatch(prev=>prev.map(item=>{
     const q=body.quotes?.[item.symbol];
     if(!q||!Number.isFinite(Number(q.price)))return item;
     const p=Number(q.price),ch=Number(q.change||0),up=ch>=0;
     return {...item,price:(item.symbol==='SILVER'||item.symbol==='PRISMOYO'?'₹ ':'')+p.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2}),change:(up?'+':'')+ch.toFixed(2),up,live:true};
    }));
    setFeedState('UPSTOX LIVE');setLastUpdated(new Date(body.fetchedAt||Date.now()).toLocaleTimeString('en-IN'));
   }catch(e){if(active)setFeedState('FEED ERROR: '+e.message)}
  };
  load();const timer=setInterval(load,5000);return()=>{active=false;clearInterval(timer)}
 },[apiUrl])
 useEffect(()=>{document.documentElement.style.setProperty('--glow',brightness/100);},[brightness])
 const time=now.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false}), date=now.toLocaleDateString('en-IN',{weekday:'short',day:'2-digit',month:'short'}).toUpperCase()
 const toggleFullscreen=()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.();setFullscreen(!fullscreen)}
 const ticker=mode==='markets'?'NIFTY 50  +0.62%     SENSEX  +0.48%     SILVER ETF  +1.84%     ORAVEL STAYS (PRISMOYO)  ₹16.40*     RELIANCE  -0.21%     ':mode==='custom'?message+'     ':'RADAR TICKER     LIVE-STYLE INFORMATION DISPLAY     '
 return <div className="app">
  <header className="topbar"><a className="brand" href="#home"><span className="brand-dot"/> radar<span className="brand-green">.</span></a><div className="top-actions"><span className="status"><i/> DISPLAY ONLINE</span><button className="icon-btn" onClick={()=>setSettings(true)} aria-label="Settings"><Settings2 size={19}/></button></div></header>
  <main id="home">
   <section className="intro"><div><div className="eyebrow">YOUR DESK. YOUR WORLD.</div><h1>Everything you follow.<br/><em>One display.</em></h1><p className="sub">A pixel-perfect ticker for markets, match days and everyday moments.</p></div><div className="intro-actions"><button className="outline-btn" onClick={toggleFullscreen}><Maximize2 size={16}/> {fullscreen?'Exit fullscreen':'Fullscreen'}</button><span className="demo-pill">{feedState}</span></div></section>
   <section className="device-wrap">
    <div className="device-top"><span><span className="live-dot"/> RADAR / DESK DISPLAY</span><span>WI-FI <Wifi size={13}/></span></div>
    <div className="device" style={{filter:night?'brightness(.55)':'brightness(1)'}}>
     <div className="led-noise"/>
     <div className="screen-content">
      <div className="screen-head"><span className="blue">{mode==='markets'?'MARKET WATCH':mode==='clock'?'LOCAL TIME':mode==='cricket'?'MATCH CENTRE':'PERSONAL FEED'}</span><span className="green">{mode==='clock'?'WEATHER DEMO':'● DEMO'}</span></div>
      {mode==='markets'&&<><div className="hero-quote"><span className="hero-label">SILVER ETF</span><strong>212.35</strong><span className="green">▲ 1.84%</span></div><div className="screen-chart"><Sparkline points={[4,6,5,8,7,11,10,13,12,17,15,20,18,24,27,25,31,34,33,38]}/></div><div className="screen-bottom"><span>NIFTY <b className="green">+0.62%</b></span><span>SENSEX <b className="green">+0.48%</b></span></div></>}
      {mode==='clock'&&<div className="clock-face"><strong>{time}</strong><span>{date}</span><div className="weather-line">☀  29°  CLEAR <small>WEATHER DEMO</small></div></div>}
      {mode==='cricket'&&<div className="score-face"><span className="blue">INDIA VS AUSTRALIA</span><strong>186/4</strong><span>18.2 OVERS</span><div className="green">IND NEED 32 OFF 10</div><small>DEMO SCORE • NOT LIVE</small></div>}
      {mode==='custom'&&<div className="custom-face"><span className="blue">YOUR MESSAGE</span><strong>{message}</strong><span className="green">● PERSONAL TICKER</span></div>}
     </div>
    </div>
    <div className="ticker-track"><div className="ticker-text" style={{animationDuration:speed+'s'}}>{ticker.repeat(4)}</div></div>
    <div className="device-foot"><span>RADAR TICKER <b>v1.0</b></span><span>{time} IST</span></div>
   </section>
   <section className="mode-section"><div className="section-heading"><div><div className="eyebrow">MAKE IT YOURS</div><h2>Choose your display</h2></div><span className="hint">SELECT A MODE</span></div>
    <div className="mode-grid">{modes.map(({id,label,icon:Icon})=><button key={id} className={'mode-card '+(mode===id?'selected':'')} onClick={()=>setMode(id)}><span className="mode-icon"><Icon size={19}/></span><span>{label}</span><span className="mode-arrow">↗</span></button>)}</div>
    {mode==='markets'&&<div className="market-grid">{watch.map(item=><div className="market-card" key={item.symbol}><div className="market-card-head"><span>{item.name}</span><span className={item.symbol==='PRISMOYO'?'quote-date':item.up?'green':'red'}>{item.change}</span></div><strong>{item.price}</strong>{item.symbol==='PRISMOYO'&&<div className="quote-note">LAST CLOSE • 30 DEC 2026</div>}<Sparkline points={item.points} down={!item.up}/></div>)}</div>}
    {mode==='custom'&&<div className="custom-input"><label htmlFor="ticker-message">SCROLLING MESSAGE</label><input id="ticker-message" value={message} maxLength={42} onChange={e=>setMessage(e.target.value.toUpperCase())}/></div>}
   </section>
   <section className="features"><div><span className="eyebrow">BUILT FOR YOUR ROUTINE</span><h2>Quietly useful.<br/>Always in view.</h2></div><div className="feature-list"><div><span>01</span><b>Pixel-perfect aesthetic</b><p>Dot-matrix texture, restrained glow and high-contrast colour.</p></div><div><span>02</span><b>One-tap display modes</b><p>Switch between markets, clock, cricket and custom messages.</p></div><div><span>03</span><b>Made for every screen</b><p>Responsive layout with a distraction-free fullscreen view.</p></div></div></section>
  </main>
  <footer><a className="brand" href="#home">radar<span className="brand-green">.</span></a><span>YOUR WORLD, ON ONE DISPLAY.</span><span>PERSONAL USE • UPSTOX QUOTES WHEN CONNECTED</span></footer>
  {settings&&<div className="scrim" onClick={()=>setSettings(false)}><aside className="settings" onClick={e=>e.stopPropagation()}><div className="settings-head"><div><span className="eyebrow">PREFERENCES</span><h2>Display settings</h2></div><button className="icon-btn" onClick={()=>setSettings(false)}><X size={19}/></button></div><label>BRIGHTNESS <b>{brightness}%</b></label><input type="range" min="20" max="100" value={brightness} onChange={e=>setBrightness(+e.target.value)}/><div className="setting-row"><div><b>Night dimming</b><small>Dim the display for a softer evening look.</small></div><button className={'toggle '+(night?'on':'')} onClick={()=>setNight(!night)}><span/></button></div><label>SCROLL SPEED</label><input type="range" min="10" max="50" value={speed} onChange={e=>setSpeed(+e.target.value)}/><label>UPSTOX QUOTE WORKER URL</label><input type="url" placeholder="https://your-worker.your-subdomain.workers.dev" value={apiUrl} onChange={e=>setApiUrl(e.target.value)} /><button className="outline-btn" onClick={()=>{localStorage.setItem("radarQuotesApi",apiUrl.trim());setFeedState(apiUrl.trim()?"CONNECTING":"NOT CONNECTED")}}>Save quote connection</button><p className="settings-note">Feed: {feedState}{lastUpdated?" • Updated "+lastUpdated:""}. Follow the Cloudflare Worker setup guide in the repository. Keep your Upstox token only in Cloudflare Worker Secrets — never paste it here.</p></aside></div>}
 </div>
}
createRoot(document.getElementById('root')).render(<App/>)
