import { useEffect, useState } from 'react'
import { ArrowDownLeft, ArrowUp, ArrowUpRight, MapPin, Maximize2, Pause, Play } from 'lucide-react'
import { email, phones, tour, maps, profile } from './catalog'
import { Kicker, Logo, padded, Steps, useText } from './shared'
import { Machine } from './Machine'

function FactoryPhoto({index, expanded=false}:{index:number, expanded?:boolean}){
  const {t,lang}=useText()
  const {image,name}=tour[index]
  const warehouse=image==='warehouse'
  const credit=warehouse?t('City of Skopje','Град Скопје','Qyteti i Shkupit'):'Halis Öztütk'
  const source=warehouse?'https://skopje.gov.mk/mk/vesti/2019/16092021_otvaranje_nova_fabrika_za_kabli/':profile
  return <>
    <img key={image} src={'/factory/'+image+'.jpg'} data-shot={image} alt={name[lang]} loading={expanded?'eager':'lazy'}/>
    <span className="visual-caption">
      {expanded?<a href={source} target="_blank" rel="noreferrer">© {credit} <ArrowUpRight size={13}/></a>:'© '+credit}
    </span>
  </>
}

export function Factory({open}:{open:(i:number)=>void}){
  const {t,lang}=useText()
  const [stage,set]=useState(0)
  const item=tour[stage]
  return <section id="factory" className="section factory">
    <div className="section-top reveal">
      <div><Kicker>{t('Production process','Процес на производство','Procesi i prodhimit')}</Kicker>
        <h2>{t('Inside the factory','Во фабриката','Brenda fabrikës')}<em>.</em></h2></div>
      <button className="tour-link" onClick={()=>open(0)}><span><Play size={14} fill="currentColor"/></span>{t('Play factory tour','Започни обиколка','Nis vizitën')}</button>
    </div>
    <div className="stage">
      <button className="stage-visual" onClick={()=>open(stage)}
        aria-label={t('Open tour','Отвори обиколка','Hap vizitën')+' · '+item.name[lang]}>
        <FactoryPhoto index={stage}/>
        <span className="round"><Maximize2 size={18}/></span>
      </button>
      <div className="stage-list" role="group" aria-label={t('Production stages','Фази на производство','Fazat e prodhimit')}>
        {tour.map((s,i)=>
          <button className="stage-name" key={s.image} aria-pressed={stage===i} onClick={()=>set(i)}>
            <span className="stage-no">{padded(i+1)}</span>
            <span>{s.name[lang]}</span>
            <ArrowDownLeft aria-hidden="true" strokeWidth={1.5}/>
            {stage===i&&<span className="stage-text">{s.text[lang]}</span>}
          </button>)}
      </div>
      <div className="stage-mobile">
        <div aria-live="polite"><h3>{item.name[lang]}</h3><p>{item.text[lang]}</p></div>
        <Steps current={stage} total={tour.length} onChange={set}/>
      </div>
    </div>
  </section>
}

export function Tour({start}:{start:number}){
  const {t,lang}=useText()
  const [index,change]=useState(start)
  const [playing,play]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const item=tour[index]
  useEffect(()=>{
    if(!playing)return
    const timer=window.setTimeout(()=>{
      if(index===tour.length-1)play(false)
      else change(index+1)
    },8500)
    return ()=>clearTimeout(timer)
  },[index,playing])
  useEffect(()=>{
    function keys(e:KeyboardEvent){
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault()
        change(i=>(i+(e.key==='ArrowRight'?1:-1)+tour.length)%tour.length)
      }
    }
    window.addEventListener('keydown',keys)
    return ()=>window.removeEventListener('keydown',keys)
  },[])
  return <div className="photo-tour">
    <div className="tour-image">
      <FactoryPhoto index={index} expanded/>
    </div>
    <div className="tour-bars">{tour.map((s,i)=><button key={s.image} aria-label={s.name[lang]} onClick={()=>change(i)} className={i===index?'selected':''}/>)}</div>
    <div className="tour-body">
      <Machine index={index}/>
      <div><h3 id="modal-title">{item.name[lang]}</h3><p>{item.text[lang]}</p></div>
      <Steps current={index} total={tour.length} onChange={change}>
        <button className="round" aria-label={playing?t('Pause','Пауза','Ndalo'):t('Play','Пушти','Luaj')} onClick={()=>{if(!playing&&index===tour.length-1)change(0);play(!playing)}}>
          {playing?<Pause size={17}/>:<Play size={17}/>}
        </button>
      </Steps>
    </div>
  </div>
}

export function About(){
  const {t}=useText()
  return <section id="about" className="section about">
    <div className="about-copy reveal">
      <Kicker>{t('About us','За нас','Rreth nesh')}</Kicker>
      <h2>{t('Made in Skopje','Произведено во Скопје','Prodhuar në Shkup')}<em>.</em></h2>
      <p>{t('We founded One Cable FJ in Skopje in 2019. At our factory in the Saraj industrial zone, we make cables and wires from pure copper and produce the PVC granulate used to insulate them.',
        'Ја основавме One Cable FJ во Скопје во 2019 година. Во нашата фабрика во индустриската зона Сарај произведуваме кабли и жици од чист бакар, како и ПВЦ гранулат за нивна изолација.',
        'Themeluam One Cable FJ në Shkup në vitin 2019. Në fabrikën tonë në zonën industriale të Sarajit prodhojmë kabllo dhe tela prej bakri të pastër, si dhe granulat PVC për izolimin e tyre.')}</p>
      <div className="limits">
        <div><strong>4 × 25 <small>mm²</small></strong>{t('Multi-core capacity','Капацитет за повеќежилни кабли','Kapaciteti shumëpërçues')}</div>
        <div><strong>1 × 240 <small>mm²</small></strong>{t('Single-core capacity','Капацитет за едножилни кабли','Kapaciteti njëpërçues')}</div>
      </div>
    </div>
    <figure className="site-image reveal">
      <img src="/factory/front.jpg" width="1440" height="960" loading="lazy"
        alt={t('One Cable factory entrance in Saraj','Влезот на фабриката One Cable во Сарај','Hyrja e fabrikës One Cable në Saraj')}/>
      <figcaption>
        <MapPin size={16}/>{t('Saraj, Skopje','Сарај, Скопје','Saraj, Shkup')}
        <a href={maps} target="_blank" rel="noreferrer">{t('Get directions','Насоки','Udhëzime')} <ArrowUpRight size={15}/></a>
      </figcaption>
    </figure>
  </section>
}

function Conductors(){
  return <svg className="conductors" viewBox="0 0 900 420" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="copper-wire" x1="0" x2="1">
        <stop stopColor="#ff9d56" stopOpacity="0"/>
        <stop offset=".5" stopColor="#ef743e"/>
        <stop offset="1" stopColor="#ffa26a" stopOpacity=".1"/>
      </linearGradient>
    </defs>
    <g stroke="url(#copper-wire)" strokeWidth=".9">
      {Array.from({length:28},(_,i)=>
        <path key={i} d={`M0 ${405-4*i} C370 ${440-i*16} 485 ${-55+i*18} 910 ${2-i*8}`}/>)}
    </g>
  </svg>
}

export function Contact({request}:{request:()=>void}){
  const {t}=useText()
  return <footer id="contact">
    <div className="section footer-content">
      <Conductors/>
      <div className="section-top">
        <div><Kicker>{t('Contact us','Контакт','Kontakt')}</Kicker><h2>{t('Get in touch','Контактирајте нѐ','Na kontaktoni')}<em>.</em></h2></div>
        <button className="pill orange" onClick={request}>{t('Request a quote','Побарај понуда','Kërko ofertë')}<ArrowUpRight size={19}/></button>
      </div>
      <div className="contact-list">
        <div><h4>{t('Sales enquiries','Продажба','Shitje')}</h4><a href={'mailto:'+email}>{email}</a></div>
        <div><h4>{t('Telephone','Телефон','Telefon')}</h4>{phones.map(n=><a key={n} href={'tel:'+n.replaceAll(' ','')}>{n}</a>)}</div>
        <div><h4>{t('Factory','Фабрика','Fabrika')}</h4>
          <a href={maps} target="_blank" rel="noreferrer">{t('Saraj Industrial Zone','Индустриска зона Сарај','Zona industriale Saraj')}<br/>
            {t('1000 Skopje, North Macedonia','1000 Скопје, Северна Македонија','1000 Shkup, Maqedonia e Veriut')} <ArrowUpRight size={16}/></a>
        </div>
      </div>
    </div>
    <div className="colophon"><Logo/><span>© {new Date().getFullYear()} One Cable FJ</span>
      <a href="#home">{t('Back to top','Назад горе','Kthehu lart')}<ArrowUp size={16}/></a></div>
  </footer>
}
