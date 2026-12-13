/* Each 180-unit module aligns with the matching stage of the photo tour. */
function Reel(){
  return <g>
    <path d="M25 96h130m-118 0V41h12v46h82V41h12v55M34 43h112M30 38h7v10h-7zM143 38h6v10h-6z"/>
    <rect x="49" y="12" width="7" height="65" rx="2"/>
    <rect x="124" y="12" width="7" height="65" rx="2"/>
    <path d="M56 20h68v49H56z"/>
    {Array.from({length:16},(_,i)=><path key={i} d={'M'+(56+i*4)+' 69l6-49'} opacity=".68"/>)}
    <path d="M33 92h114M40 53h6m88 0h6M37 81h12m82 0h12"/>
  </g>
}
function Extruder(){
  return <g>
    <path d="M16 96h151M30 96V60h119v36M53 60v36m69 0V60M30 88h119M35 68h11v11H35zM39 74h3"/>
    <path d="M15 39h32v21H15zM11 42h4v15h-4zM47 42h9v15h-9zM56 38h83v22H56zM139 43h15l9 5v5l-9 4h-15z"/>
    <path d="M59 11h35v12L82 33v5H71v-5L59 23zM59 20h35M56 8h41v3H56zM68 33h17"/>
    {Array.from({length:6},(_,i)=><path key={i} d={'M'+(63+i*13)+' 38v22m3-22v22'}/>)}
    <path d="M19 45h21m-21 4h21m-21 4h21M125 65h17m-17 4h17m-17 4h17"/>
  </g>
}
function Die(){
  return <g>
    <path d="M41 96h99M77 96V71h26v25m-33-5h40M56 29h64v42H56zM64 29v42m48 0V29M74 29V16h28v13M70 12h36v4H70zM79 12V4h18v8"/>
    <path d="M43 39h13v22H43zM43 41l-15 6v6l15 6m77-24h9v30h-9zM129 42l15 5v6l-15 5M48 39v22"/>
    <circle cx="88" cy="50" r="16"/><circle cx="88" cy="50" r="10"/>
    <path d="M85 50h6m-3-3v6M69 33h5m29 0h5M69 67h5m29 0h5"/>
  </g>
}
function Cooler(){
  return <g>
    <path d="M9 35h162v5H9zM13 40v28h154V40M17 68v28h8V68m130 0v28h8V68M11 96h20m118 0h20M25 85h130M25 89h130"/>
    <path d="M13 63h154M45 40v23m89-23v23M68 35V20h44v15m-49-19h54v4H63zM74 16V9h32v7M70 27h40M28 35v-7h8v7m109 0v-7h8v7"/>
    {[19,52,87,140].map(x=><path key={x} d={'M'+x+' 55q5 -6 10 0t10 0'}/>)}
  </g>
}
function Control(){
  return <g>
    <path d="M47 96h88M52 91h78v5H52zM55 91V13h72v78M51 9h80v4H51zM62 20h58v34H62zM67 25h48v24H67zM55 68h72m-21 0v23M64 75h33m-33 4h33m-33 4h33"/>
    <path d="M71 39h7l5-5 7 8 5-12 9 7h6M113 74v8M42 54h13V41H42zm85-13h13v13h-13z"/>
    {[66,78,90,112].map(x=><circle key={x} cx={x} cy="61" r="3"/>)}
  </g>
}
function Coils(){
  return <g>
    <path d="M25 86h130v5H25zM29 91v5h10v-5m46 0v5h10v-5m46 0v5h10v-5"/>
    {[0,1,2].map(i=><g transform={'translate(0 '+i*23+')'} key={i}>
      <rect x="33" y="17" width="114" height="23" rx="10"/>
      <path d="M34 23h112M33 29h114M34 34h112"/>
    </g>)}
    <path d="M54 17v69M60 17v69M120 17v69M126 17v69"/>
  </g>
}
const machines=[Reel,Extruder,Die,Cooler,Control,Coils]
export function Machine({index}:{index:number}){
  const Drawing=machines[index]
  return <svg aria-hidden="true" className="machine" viewBox="0 0 180 110" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
    <Drawing/>
  </svg>
}
