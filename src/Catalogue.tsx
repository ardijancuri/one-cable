import { ArrowUpRight, ChevronDown, Search, X, Copy, Check, Mail, ArrowLeft, FileText, Link2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { type Product, type Selection, categories, email, products, productLink, representativeSize, selectionLabel } from './catalog'
import { Kicker, useText } from './shared'

export type Filter = {category:number,query:string}
export const clearFilter:Filter={category:-1,query:''}
const normalize=(s:string)=>s.toLowerCase().replace(/мм|mm|²/g,'').replace(/[,]/g,'.').replace(/[×х*]/g,'x').replace(/[\s()/-]+/g,'')
export function Catalogue({filter,change,open}:{filter:Filter,change:(value:Filter)=>void,open:(s:Selection)=>void}){
  const {lang,t}=useText()
  const {query,category}=filter
  const search=normalize(query)
  function matches(p:Product){
    if(category!==-1&&p.category!==category)return []
    const title=[p.code,p.local,p.name[lang],categories[p.category][lang]].map(normalize)
    if(!search||title.some(x=>x.includes(search))||(title[1]+title[0]).includes(search))
      return p.sizes.length?p.sizes:['']
    return p.sizes.filter(size=>{
      const full=normalize(size)
      return [...title,title[1]+title[0],''].some(term=>{
        const tail=search.slice(term.length)
        return search.startsWith(term)&&(full===tail||full.endsWith('x'+tail)||full.startsWith(tail+'x')||full.startsWith(tail)&&tail.includes('x'))
      })
    })
  }
  const visible=products.map(p=>({p,sizes:matches(p)})).filter(item=>item.sizes.length)
  const all=t('All products','Сите производи','Të gjitha')
  const filters=[all,...categories.map(c=>c[lang])]
  const categoryLabel=t('Product category','Категорија на производи','Kategoria e produktit')
  return <section className="section catalogue" id="catalogue">
    <div className="section-top">
      <div><Kicker>{t('Cable & PVC range','Кабли и ПВЦ','Kabllo dhe PVC')}</Kicker>
        <h2>{t('Product catalogue','Каталог на производи','Katalogu i produkteve')}<em>.</em></h2>
      </div>
      <div className="search"><Search size={19}/>
        <input value={query} type="search" onChange={e=>change({...filter,query:e.target.value})}
          aria-label={t('Search products','Пребарај производи','Kërko produkte')}
          placeholder={t('Search by name, code or size','Име, ознака или димензија','Emri, kodi ose përmasa')}/>
        {query&&<button aria-label={t('Clear','Исчисти','Pastro')} onClick={()=>change({...filter,query:''})}><X size={16}/></button>}
      </div>
    </div>
    <div className="filters" role="group" aria-label={categoryLabel}>
      {filters.map((label,i)=><button key={i} aria-pressed={category===i-1}
        onClick={()=>change({category:i-1,query})}>{label}</button>)}
    </div>
    <label className="mobile-filter">
      <select value={category} aria-label={categoryLabel} onChange={e=>change({category:Number(e.target.value),query})}>
        {filters.map((label,i)=><option key={i} value={i-1}>{label}</option>)}
      </select>
      <ChevronDown size={19}/>
    </label>
    <div className="product-grid" aria-live="polite">
      {visible.map(({p,sizes})=>
        <button className="product" key={p.id} onClick={()=>open({product:p,size:representativeSize(p,sizes)})}>
          <span className="product-code">{p.code}
            {p.id==='pellets'?<svg viewBox="0 0 30 30" aria-hidden="true">
              {[6,15,24].flatMap(x=>[6,15,24].map(y=><circle key={x+'-'+y} cx={x} cy={y} r="3.2" fill={x===y?'var(--orange)':'currentColor'}/>))}
            </svg>:<CrossSection count={p.illustratedCores??1}/>}
          </span>
          <span className="product-art"><img loading="lazy" src={'/products/'+p.id+'.webp'} alt=""/></span>
          <span className="product-caption">
            <span><strong>{p.name[lang]}</strong>
              <small>{p.local&&p.local+'  /  '}{!p.sizes.length?t('Compound','Суровина','Lëndë e parë'):sizes.length===1?
              sizes[0]+' mm²':sizes.length+' '+t('sizes','димензии','përmasa')}</small>
            </span>
            <span className="round"><ArrowUpRight/></span>
          </span>
        </button>)}
      {!visible.length&&<div className="empty">
        <h3>{t('No matching products','Нема соодветни производи','Nuk u gjet asnjë produkt')}</h3>
        <button className="pill black" onClick={()=>change(clearFilter)}>{t('Reset filters','Ресетирај филтри','Pastro filtrat')}<X size={16}/></button>
      </div>}
    </div>
  </section>
}

function CrossSection({count}:{count:number}){
  const radius=[0,32,14,13,12,10][count]
  const offset=[0,0,16,17,18,19][count]
  return <svg aria-hidden="true" viewBox="-40 -40 80 80" width="42" height="42" stroke="currentColor" strokeWidth="2" fill="none">
    <circle r="38"/><circle r="33" opacity=".5" />
    {Array.from({length:count},(_,i)=><g key={i} transform={'rotate('+(360*i/count+(count===2?90:count===4?45:0))+') translate(0 -'+offset+')'}>
      <circle r={radius}/><circle r={radius*.61} stroke="none" fill="var(--orange)"/>
    </g>)}
  </svg>
}

function ShareProduct({selection}:{selection:Selection}){
  const [state,change]=useState<'idle'|'copied'|'manual'>('idle')
  const {t}=useText()
  const link=productLink(selection)
  if(state==='manual')return <input aria-label={t('Link','Линк','Lidhja')} readOnly autoFocus onFocus={e=>e.target.select()} value={link}/>
  return <button className="share-product" onClick={async()=>{
    try {await navigator.clipboard.writeText(link); change('copied')}
    catch {change('manual')}
  }}>
    {state==='copied'?<Check size={16}/>:<Link2 size={16}/>}
    {state==='copied'?t('Copied','Копирано','U kopjua'):t('Copy link','Копирај линк','Kopjo lidhjen')}
  </button>
}

export function ProductDetail({selection,select,quote}:{selection:Selection,select:(s:Selection)=>void,quote:()=>void}){
  const {lang,t}=useText()
  const {product:p,size}=selection
  const material=p.id==='pellets'
  const coreCount=p.category===3?1:Number(size.split(' × ')[0])
  const area=size.split(' × ').pop()
  const subject=t('Technical sheet for ','Технички лист за ','Fleta teknike për ')+selectionLabel(selection,lang)
  return <div className="product-detail">
    <div className={'detail-image '+(material?'sample':'')}>
      <img alt={p.name[lang]} src={'/products/'+(material?'granulate':p.id)+'.webp'}/>
      <ShareProduct key={size} selection={selection}/>
      {!material&&<div className="diagram"><CrossSection count={coreCount}/>
        <div><strong>{size} mm²</strong><small>{p.illustratedCores && coreCount!==p.illustratedCores ? t('Image shows '+p.illustratedCores+' cores','На сликата има '+p.illustratedCores+' жили','Figura tregon '+p.illustratedCores+' përçues') : t('Product illustration','Илустрација на производот','Ilustrim i produktit')}</small></div>
      </div>}
    </div>
    <div className="detail-body">
      <Kicker>{p.name[lang]}</Kicker>
      <h2 id="modal-title">{p.code} <small>{p.local}</small></h2>
      <p>{p.text[lang]}</p>
      {!material&&<>
        <h4>{t('Select size','Изберете димензија','Zgjidhni përmasën')} (mm²)</h4>
        <div className="sizes">{p.sizes.map(s=><button key={s} aria-pressed={size===s} onClick={()=>select({product:p,size:s})}>{s}</button>)}</div>
        <dl className="specs">
          <div><dt>{t('Conductor','Проводник','Përçuesi')}</dt><dd>{t('Pure copper','Чист бакар','Bakër i pastër')}</dd></div>
          <div><dt>{t('Cores','Жили','Përçues')}</dt><dd>{coreCount}</dd></div>
          <div><dt>{t('Cross-section per core','Пресек на жила','Seksioni për përçues')}</dt><dd>{area} mm²</dd></div>
          <div><dt>{t('Insulation','Изолација','Izolimi')}</dt><dd>PVC</dd></div>
        </dl>
      </>}
      <div className="detail-actions">
        <button className="pill orange" onClick={quote}>{t('Request a quote','Побарај понуда','Kërko ofertë')}<ArrowUpRight size={20}/></button>
        <a className="sheet" href={'mailto:'+email+'?subject='+encodeURIComponent(subject)}><FileText size={17}/>{t('Request data sheet','Побарај технички лист','Kërko fletën teknike')}</a>
      </div>
    </div>
  </div>
}

export function Inquiry({selection,back}:{selection:Selection|null,back:()=>void}){
  const {lang,t}=useText()
  const [copied,setCopied]=useState(false)
  const [fallback,setFallback]=useState('')
  const [launched,setLaunched]=useState(false)
  const title=t('Request a quote','Побарај понуда','Kërko ofertë')
  const item=selection?selectionLabel(selection,lang):''
  const subject=title+(item?' — '+item:'')
  function draft(form:HTMLFormElement){
    const data=new FormData(form)
    return [t('Hello One Cable,','Здраво One Cable,','Përshëndetje One Cable,'),'',
      item&&t('Please send me a quote for ','Ве молам испратете ми понуда за ','Ju lutem më dërgoni një ofertë për ')+item+'.',
      data.get('quantity')?t('Quantity','Количина','Sasia')+' — '+data.get('quantity'):'',
      data.get('message'),'',data.get('name'),data.get('email')].join('\n').replace(/\n{3,}/g,'\n\n')
  }
  function send(e:FormEvent<HTMLFormElement>){
    e.preventDefault()
    const msg=draft(e.currentTarget)
    window.location.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(msg)
    setLaunched(true)
  }
  async function copy(form: HTMLFormElement){
    const msg=email+'\n'+subject+'\n\n'+draft(form)
    try{await navigator.clipboard.writeText(msg);setCopied(true)}
    catch{setFallback(msg)}
  }
  return <form className="inquiry" onSubmit={send} onChange={()=>{setCopied(false);setLaunched(false);setFallback('')}}>
    {selection?<button type="button" className="back" onClick={back}><ArrowLeft size={16}/>{item}</button>:<Kicker>One Cable FJ</Kicker>}
    <h2 id="modal-title">{title}<em>.</em></h2>
    <label>{t('Name','Име','Emri')}<input name="name" autoComplete="name" required maxLength={100}/></label>
    <label>{t('Email','Е-пошта','Email')}<input name="email" type="email" autoComplete="email" required maxLength={160}/></label>
    {item&&<label>{t('Quantity','Количина','Sasia')}<input name="quantity" maxLength={50} placeholder={selection?.size?'100 m':'100 kg'} required/></label>}
    <label>{t('Message','Порака','Mesazhi')}<textarea name="message" rows={3} maxLength={800} required={!item}
      placeholder={t('Products, delivery location or questions','Производи, место на испорака или прашања','Produkte, vendi i dorëzimit ose pyetje')}/></label>
    <p>{launched?t('Send the draft in your mail app. If it didn’t open, copy your request and email it to ','Испратете го нацртот во вашата апликација за е-пошта. Ако не се отвори, копирајте го барањето и испратете го до ','Dërgoni draftin nga aplikacioni i postës. Nëse nuk u hap, kopjoni kërkesën dhe dërgojeni te '):
      t('Your email app will open with a draft addressed to ','Ќе се отвори нацрт во вашата апликација за е-пошта до ','Aplikacioni juaj i postës do të hapë një draft për ')}<a href={'mailto:'+email}>{email}</a>.</p>
    <div className="detail-actions">
      <button type="submit" className="pill orange">{t('Create email','Креирај е-пошта','Krijo email')}<Mail size={18}/></button>
      <button type="button" className="sheet" onClick={e=>copy(e.currentTarget.form!)}>{copied?<Check size={18}/>:<Copy size={17}/>}
        {copied?t('Copied','Копирано','U kopjua'):t('Copy request','Копирај барање','Kopjo kërkesën')}</button>
    </div>
    {fallback&&<textarea readOnly autoFocus value={fallback} onFocus={e=>e.currentTarget.select()} aria-label={title}/>}
  </form>
}
