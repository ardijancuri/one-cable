import { useEffect, useRef, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Check, ChevronDown, Globe2, Menu, Pause, Play, X } from 'lucide-react'
import { languages, products, type Lang } from './catalog'
import { Logo, Kicker, useText, Steps } from './shared'
import { cableRenderer } from './cable/renderer'
import './hero-motion.css'

type Browse = () => void

export function Header({setLang, browse}:{setLang:(value:Lang)=>void,browse:Browse}) {
  const {t,lang}=useText()
  const [menu,setMenu]=useState<'language'|'mobile'|null>(null)
  const [active,setActive]=useState('home')
  const header = useRef<HTMLElement>(null)
  const nav = [
    ['home',t('Home','Почетна','Kreu')],
    ['catalogue',t('Products','Производи','Produktet')],
    ['about',t('About us','За нас','Rreth nesh')],
    ['factory',t('Our factory','Фабрика','Fabrika')],
    ['markets',t('Markets','Пазари','Tregjet')]
  ]
  useEffect(()=>{
    const dismiss=(e:Event)=>{if(!header.current?.contains(e.target as Node))setMenu(null)}
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setMenu(null)}
    const track=()=>{
      const ids=['home','catalogue','about','factory','markets','contact']
      const visible=ids.filter(id=>(document.getElementById(id)?.getBoundingClientRect().top ?? Infinity)<window.innerHeight*.36)
      setActive(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-5?'contact':visible.pop() || 'home')
    }
    track()
    document.addEventListener('pointerdown',dismiss)
    document.addEventListener('focusin',dismiss)
    document.addEventListener('keydown',escape)
    window.addEventListener('scroll',track,{passive:true})
    return ()=>{
      document.removeEventListener('pointerdown',dismiss)
      document.removeEventListener('focusin',dismiss)
      document.removeEventListener('keydown',escape)
      window.removeEventListener('scroll',track)
    }
  },[])
  const contact=t('Contact us','Контакт','Kontakt')
  return <header ref={header} onClick={e=>{if((e.target as Element).closest('a')) setMenu(null)}}>
    <Logo/>
    <nav className={'nav ' + (menu==='mobile'?'open':'')}>
      <div className="nav-links">
        {nav.map(([id,label])=>
          <a className="nav-item" key={id} href={'#'+id} aria-current={active===id?'location':undefined}
            onClick={id==='catalogue'?browse:undefined}>{label}</a>)}
        <a className="mobile-contact nav-item" href="#contact" aria-current={active==='contact'?'location':undefined}>{contact}<ArrowUpRight size={22}/></a>
      </div>
    </nav>
    <div className="tools">
      <div className="menu-wrap">
        <button className="lang" aria-expanded={menu==='language'} aria-label={t('Language','Јазик','Gjuha')}
          onClick={()=>setMenu(menu==='language'?null:'language')}>
          <Globe2 size={18} strokeWidth={1.65}/>{lang==='sq'?'AL':lang.toUpperCase()}<ChevronDown size={14}/>
        </button>
        {menu==='language'&&<div className="dropdown lang-menu">
          {(Object.keys(languages) as Lang[]).map(k=><button key={k} lang={k} onClick={()=>{setLang(k);setMenu(null)}}>
            {languages[k]}{k===lang&&<Check size={16}/>}
          </button>)}
        </div>}
      </div>
      <a href="#contact" className="pill black">{contact}<ArrowUpRight size={19}/></a>
      <button className="mobile-toggle" aria-expanded={menu==='mobile'} aria-label={t('Menu','Мени','Menyja')} onClick={()=>setMenu(menu==='mobile'?null:'mobile')}>
        {menu==='mobile'?<X/>:<Menu/>}
      </button>
    </div>
  </header>
}

function Material({index,still,lower=false}:{index:number,still:boolean,lower?:boolean}) {
  const {t} = useText()
  const copper=still?[[28,30],[17,11],[14,11]]:[[26,33],[18,14],[17,13]]
  const [x,y]=lower?(still?[52,79]:[63,75]):copper[index]
  const label=lower?(index===0?t('PVC insulation','ПВЦ изолација','Izolim PVC'):t('PVC sheath','ПВЦ обвивка','Veshje PVC')):t('Pure copper','Чист бакар','Bakër i pastër')
  return <div className={'callout '+(lower?'lower':'upper')} style={{left:x+'%',top:y+'%'}}>
    <span className="pin"/><svg viewBox="0 0 155 82" fill="none" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 82L82 1H155" stroke="currentColor" vectorEffect="non-scaling-stroke"/>
    </svg><span className="label">{label}</span>
  </div>
}

const slides = [products[3],products[1],products[2]]

function CableStudy({index}:{index:number}) {
  const {lang}=useText()
  const canvas=useRef<HTMLCanvasElement>(null)
  const renderer=useRef<ReturnType<typeof cableRenderer>>(null)
  const [fallback,setFallback]=useState(false)
  const [last,setLast]=useState(-1)
  const prior=useRef(-1)
  const slide=slides[index]

  useEffect(()=>{
    const node=canvas.current!
    function useImages(){setFallback(true)}
    node.addEventListener('webglcontextlost',useImages)
    try {
      renderer.current=cableRenderer(node)
      if(!renderer.current)useImages()
    } catch {useImages()}
    return ()=>{
      node.removeEventListener('webglcontextlost',useImages)
      renderer.current?.dispose()
      renderer.current=null
    }
  },[])

  useEffect(()=>{
    if(!fallback)renderer.current?.show(index)
    else {
      setLast(prior.current)
      prior.current=index
    }
  },[index,fallback])

  return <div className="cable">
    <div className="cable-shadow"/>
    <canvas ref={canvas} className="cable-model" hidden={fallback} role="img" aria-label={slide.code+' · '+slide.name[lang]}/>
    {fallback&&<div className="cable-photos" data-intro={last===-1}>{slides.map((p,i)=><img key={p.id} className="cable-still" draggable={false}
      data-frame={index===i?'incoming':last===i?'outgoing':'idle'}
      src={'/products/'+p.id+'.webp'} alt={i===index?p.code+' · '+p.name[lang]:''}/>)}</div>}
    <div className="cable-notes" key={index}>
      <Material index={index} still={fallback}/><Material lower index={index} still={fallback}/>
    </div>
  </div>
}

export function Hero({browse,blocked}:{browse:Browse,blocked:boolean}) {
  const {t}=useText()
  const [index,setIndex]=useState(0)
  const [playing,setPlaying]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [visible,setVisible]=useState(false)
  const art=useRef<HTMLDivElement>(null)
  const start=useRef<{x:number,y:number}|null>(null)

  useEffect(()=>{
    let inView=false
    const update=()=>setVisible(inView&&!document.hidden)
    const observer=new IntersectionObserver(([entry])=>{
      inView=entry.intersectionRatio>=.25
      update()
    },{threshold:.25})
    observer.observe(art.current!)
    document.addEventListener('visibilitychange',update)
    return ()=>{
      observer.disconnect()
      document.removeEventListener('visibilitychange',update)
    }
  },[])

  useEffect(()=>{
    if(!playing||!visible||blocked)return
    const timer=window.setInterval(()=>{
      if(!start.current)setIndex(i=>(i+1)%slides.length)
    },4000)
    return ()=>window.clearInterval(timer)
  },[index,playing,visible,blocked])
  return <section className="hero" id="home">
    <div className="hero-body">
      <div className="hero-copy">
        <Kicker>{t('Cable manufacturer','Производител на кабли','Prodhues kabllosh')}</Kicker>
        <h1>
          <span className="headline-line"><span>{t('Power in','Моќ во','Fuqi në')}</span></span>{' '}
          <span className="headline-line"><span>{t('every','секоја','çdo')} <em>{t('strand.','нишка.','fije.')}</em></span></span>
        </h1>
        <p>{t('We manufacture pure copper cables and PVC granulate in Skopje, North Macedonia.',
        'Произведуваме кабли од чист бакар и ПВЦ гранулат во Скопје, Северна Македонија.',
        'Prodhojmë kabllo prej bakri të pastër dhe granulat PVC në Shkup, Maqedonia e Veriut.')}</p>
        <a className="pill orange" href="#catalogue" onClick={browse}>{t('Explore catalogue','Каталог','Shfleto katalogun')}<ArrowDownRight size={21}/></a>
      </div>
      <div ref={art} className="hero-art" onTouchStart={e=>{
        const touch=e.touches[0]
        start.current=e.touches.length===1?{x:touch.clientX,y:touch.clientY}:null
      }} onTouchCancel={()=>{start.current=null}} onTouchEnd={e=>{
        if(!start.current)return
        const dx=e.changedTouches[0].clientX-start.current.x
        const dy=e.changedTouches[0].clientY-start.current.y
        start.current=null
        if(Math.abs(dx)>48&&Math.abs(dx)>1.35*Math.abs(dy))
          setIndex(i=>(i+(dx<0?1:-1)+slides.length)%slides.length)
      }}>
        <CableStudy index={index}/>
      </div>
    </div>
    <div className="hero-bottom">
      <Steps current={index} total={slides.length} onChange={setIndex}>
        <button className="round autoplay" onClick={()=>setPlaying(value=>!value)}
          aria-label={playing?t('Pause slideshow','Паузирај слајдови','Ndalo prezantimin'):t('Play slideshow','Пушти слајдови','Luaj prezantimin')}>
          {playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}
        </button>
      </Steps>
    </div>
  </section>
}
