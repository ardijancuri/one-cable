import { useEffect, useState } from 'react'
import { Header, Hero } from './Hero'
import { Catalogue, ProductDetail, Inquiry, clearFilter } from './Catalogue'
import { Factory, Tour, About, Contact } from './Factory'
import { Markets } from './Markets'
import { Language, Modal } from './shared'
import { productLink, selectionFromLink, type Selection, type Lang } from './catalog'

export function App() {
  const [lang,setLang]=useState<Lang>(()=>{
    const saved=localStorage.getItem('oc-language')
    return saved==='mk'||saved==='sq'?saved:'en'
  })
  const [filter,setFilter]=useState(clearFilter)
  const [selection,select]=useState<Selection|null>(null)
  const [dialog,setDialog]=useState<'tour'|'quote'|'details'|null>(null)
  const [step,setStep]=useState(0)
  function browse(){setFilter(clearFilter)}
  function openProduct(s:Selection){
    history.pushState({fromCatalogue:true}, '', productLink(s))
    select(s)
    setDialog('details')
  }
  function resizeProduct(s:Selection){
    history.replaceState(history.state, '', productLink(s))
    select(s)
  }
  function close(){
    setDialog(null)
    if(selectionFromLink()){
      if(history.state?.fromCatalogue) history.back()
      else history.replaceState(null,'','#catalogue')
    }
  }
  function tour(start=0){setStep(start);setDialog('tour')}
  function request(){select(null);setDialog('quote')}
  useEffect(()=>{
    document.documentElement.lang=lang
    localStorage.setItem('oc-language',lang)
  },[lang])
  useEffect(()=>{
    function onHistory(){
      const product=selectionFromLink()
      select(product)
      setDialog(product?'details':null)
    }
    onHistory()
    window.addEventListener('popstate',onHistory)
    const target=document.getElementById(selectionFromLink()?'catalogue':location.hash.slice(1))
    if(target)requestAnimationFrame(()=>target.scrollIntoView({behavior:'instant'}))
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting){entry.target.classList.add('shown');observer.unobserve(entry.target)}
    },{rootMargin:'0px 0px -5%'})
    document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))
    return ()=>{observer.disconnect();window.removeEventListener('popstate',onHistory)}
  },[])
  return <Language.Provider value={lang}>
    <Header setLang={setLang} browse={browse}/>
    <main>
      <Hero browse={browse} blocked={dialog!==null}/>
      <Catalogue filter={filter} change={setFilter} open={openProduct}/>
      <About/>
      <Factory open={tour}/>
      <Markets/>
    </main>
    <Contact request={request}/>
    {dialog&&<Modal key={dialog} style={dialog} close={close}>
      {dialog==='details'&&selection&&<ProductDetail selection={selection} select={resizeProduct} quote={()=>setDialog('quote')}/>}
      {dialog==='quote'&&<Inquiry selection={selection} back={()=>setDialog('details')}/>}
      {dialog==='tour'&&<Tour start={step}/>}
    </Modal>}
  </Language.Provider>
}
