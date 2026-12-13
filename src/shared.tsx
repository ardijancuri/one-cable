import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { type Lang, words } from './catalog'

export const Language = createContext<Lang>('en')
export const useText = () => {
  const lang = useContext(Language)
  const t = (en: string, mk: string, sq: string) => words(en, mk, sq)[lang]
  return {lang, t}
}
export const padded = (n: number) => String(n).padStart(2,'0')
export function Logo() {
  return <a className="logo" href="#home" aria-label="One Cable">
    <img src="/brand/copper.svg" alt="" />
    <span className="wordmark"><img src="/brand/one-cable.jpeg" alt="One Cable — Cable Factory" /></span>
  </a>
}
export function Kicker({children}: {children: ReactNode}) {
  return <div className="kicker"><i aria-hidden="true"/>{children}</div>
}
export function Steps({current,total,onChange,children}: {current: number,total: number,onChange: (n:number) => void,children?:ReactNode}) {
  const {t} = useText()
  return <div className="steps">
    <div className="progress" aria-live="polite" aria-atomic="true">
      {padded(current+1)}
      <span><i style={{transform: 'scaleX('+(current+1)/total+')'}} /></span>
      <b>{padded(total)}</b>
    </div>
    <button className="round" aria-label={t('Previous','Претходно','Më parë')} onClick={()=>onChange((current+total-1)%total)}><ArrowLeft/></button>
    {children}
    <button className="round" aria-label={t('Next','Следно','Vazhdo')} onClick={()=>onChange((current+1)%total)}><ArrowRight/></button>
  </div>
}
export function Modal({children, style, close}: {children: ReactNode, style:string,close:()=>void}) {
  const ref = useRef<HTMLDialogElement>(null)
  const {t} = useText()
  useEffect(()=>{
    const node = ref.current!
    node.showModal()
    document.body.classList.add('locked')
    return ()=>{node.close();document.body.classList.remove('locked')}
  },[])
  return <dialog ref={ref} aria-labelledby="modal-title" className={style} onCancel={close}
    onClick={e=>{if(e.target===e.currentTarget) close()}}>
    <div className="modal-inner">
      <button className="round close" aria-label={t('Close','Затвори','Mbyll')} onClick={close}><X size={20}/></button>
      {children}
    </div>
  </dialog>
}
