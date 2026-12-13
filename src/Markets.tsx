import { useRef, useState, type PointerEvent } from 'react'
import { LocateFixed } from 'lucide-react'
import { words } from './catalog'
import { Kicker, useText } from './shared'
import { outlines } from './map/outlines'
import './markets.css'

// Markers represent countries, not specific depots or delivery addresses.
const destinations = [
  { code: 'SRB', name: words('Serbia', 'Србија', 'Serbi'), x: 349, y: 145, arc: 'C544 231 439 151 349 145', frame: '280 48 168 212' },
  { code: 'GRC', name: words('Greece', 'Грција', 'Greqi'), x: 416, y: 422, arc: 'Q351 359', frame: '312 278 342 362' },
  { code: 'HRV', name: words('Croatia', 'Хрватска', 'Kroaci'), x: 186, y: 75, arc: 'Q230 188', frame: '72 28 237 221' },
  { code: 'MNE', name: words('Montenegro', 'Црна Гора', 'Mali i Zi'), x: 302, y: 228, arc: 'Q322 271', frame: '265 185 80 93' },
  { code: 'KOS', name: words('Kosovo', 'Косово', 'Kosovë'), x: 363, y: 232, arc: 'Q380 244', frame: '327 200 73 79' }
] as const

type Code = typeof destinations[number]['code']

export function Markets() {
  const { t, lang } = useText()
  const [pinned, pin] = useState<Code | null>(null)
  const [preview, highlight] = useState<Code | null>(null)
  const dismissed = useRef<Code | null>(null)
  const active = preview ?? pinned
  const route = destinations.find(({code}) => code === active)
  const interactions = (code: Code) => ({
    onPointerMove: (e: PointerEvent) => {
      // Scrolling the map under a stationary pointer should not start a route.
      if (e.pointerType !== 'mouse' || !(e.movementX || e.movementY)) return
      if (code !== dismissed.current && preview !== code) highlight(code)
    },
    onPointerLeave: () => {
      dismissed.current = null
      highlight(null)
    },
    onClick: () => {
      // Keep an unpinned route hidden until the pointer leaves the control.
      dismissed.current = code === pinned ? code : null
      highlight(null)
      pin(current => current === code ? null : code)
    }
  })

  return <section className="section markets" id="markets" aria-labelledby="markets-title">
    <div className="market-intro">
      <Kicker>{t('Regional distribution', 'Регионална дистрибуција', 'Shpërndarja rajonale')}</Kicker>
      <h2 id="markets-title">{t('Our markets', 'Нашите пазари', 'Tregjet tona')}<em>.</em></h2>
      <p>{t('Our factory in Skopje supplies customers in five countries across the Balkans.',
        'Од нашата фабрика во Скопје снабдуваме клиенти во пет земји на Балканот.',
        'Nga fabrika jonë në Shkup furnizojmë klientë në pesë vende të Ballkanit.')}</p>
    </div>
    <div className="market-index" role="group" aria-label={t('Highlight a market', 'Истакнете пазар', 'Thekso një treg')}>
      {destinations.map(({code,name,frame}) =>
        <button key={code} className={code === active ? 'is-active' : ''} aria-pressed={code === pinned}
          aria-controls="market-map" {...interactions(code)}
          onFocus={e=>{if (e.currentTarget.matches(':focus-visible')) highlight(code)}}
          onBlur={()=>highlight(null)}>
          <svg viewBox={frame} aria-hidden="true"><path d={outlines[code]} /></svg>
          {name[lang]}
          <LocateFixed aria-hidden="true" size={18} strokeWidth={1.6}/>
        </button>)}
    </div>
    <div className="market-art reveal" id="market-map" aria-hidden="true">
      <svg viewBox="0 0 720 650" className={'market-map' + (active ? ' has-selection' : '')}>
        <defs>
          <pattern id="map-grain" width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="2.5" cy="2.5" r="1" fill="#9a684a" fillOpacity=".35" />
          </pattern>
        </defs>
        <path className="market-neighbours" d={outlines.region}/>
        {destinations.map(({code}) =>
          <g key={code} className={'market-land' + (active === code ? ' is-active' : '')} {...interactions(code)}>
            <path d={outlines[code]}/>
            <path d={outlines[code]} fill="url(#map-grain)"/>
          </g>)}
        <path className="market-home" d={outlines.MKD}/>
        {route && <path key={route.code} className="market-route" pathLength="1"
          d={`M380 268${route.arc} ${route.x} ${route.y}`}/>}
        {destinations.map(({code,name,x,y}) =>
          <g key={code} className={'market-marker' + (active === code ? ' is-active' : '')}
            transform={'translate('+x+' '+y+')'} {...interactions(code)}>
            <circle r="18" fill="transparent"/>
            <circle className="market-ring" r="12" />
            <circle r="6" className="market-dot"/>
            <text x={x<350 ? -16 : 16} textAnchor={x<350 ? 'end' : 'start'} dy={code==='KOS' ? '-.12em' : '.34em'}>{name[lang]}</text>
          </g>)}
        <g className="market-origin" transform="translate(380 268)">
          <circle r="15" fill="none" stroke="var(--orange)" strokeWidth="1.5"/>
          <circle r="9" fill="var(--orange)" stroke="white" strokeWidth="2"/>
          <text x="22" y="20" dy=".3em">{t('Skopje','Скопје','Shkup')}</text>
        </g>
      </svg>
    </div>
  </section>
}
