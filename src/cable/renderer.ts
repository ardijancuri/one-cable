import { cableParts, tube } from './geometry'
import { fragment, vertex } from './shaders'

// Only render during the entrance, a sleeve change or a resize.
export function cableRenderer(canvas:HTMLCanvasElement) {
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
  if(!context)return null
  const gl=context
  const program=gl.createProgram()
  for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
    const shader=gl.createShader(type)!
    gl.shaderSource(shader,code)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    console.warn('Cable renderer',gl.getProgramInfoLog(program),...(gl.getAttachedShaders(program)??[]).map(s=>gl.getShaderInfoLog(s)))
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  const travel=gl.getUniformLocation(program,'travel')
  const model=gl.getUniformLocation(program,'model')
  const opening=gl.getUniformLocation(program,'opening')
  const ivory=gl.getUniformLocation(program,'ivory')

  // Local, mipmapped type stays sharp at the small angles near the edge of the jacket.
  const ink=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,ink)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  const stamp=document.createElement('canvas')
  stamp.width=1024
  stamp.height=128
  const print=stamp.getContext('2d')!
  print.font='bold 78px Arial, sans-serif'
  print.textAlign='center'
  print.textBaseline='middle'
  print.fillStyle='white'
  print.fillText('O N E   C A B L E',512,67)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,stamp)
  gl.generateMipmap(gl.TEXTURE_2D)

  const buffers:WebGLBuffer[]=[]
  function buffer(target:number,data:Float32Array<ArrayBuffer>|Uint16Array<ArrayBuffer>){
    const b=gl.createBuffer()
    gl.bindBuffer(target,b)
    gl.bufferData(target,data,gl.STATIC_DRAW)
    buffers.push(b)
    return b
  }

  // The cut edge and cylindrical surface are reused for every wire.
  function surface(steps:number,sides:number){
    const mesh=tube(steps,sides)
    const vertices=buffer(gl.ARRAY_BUFFER,mesh.vertices)
    const indices=buffer(gl.ELEMENT_ARRAY_BUFFER,mesh.indices)
    return {vertices,indices,count:mesh.indices.length}
  }
  const sleeves=surface(54,96)
  const strands=surface(26,24)
  const solid=surface(6,56)
  function instances(mesh:ReturnType<typeof surface>,data:Float32Array<ArrayBuffer>){
    const vao=gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER,mesh.vertices)
    gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0)
    gl.enableVertexAttribArray(0)
    buffer(gl.ARRAY_BUFFER,data)
    for(let i=1;i<=7;i++){
      const offset=i<=3?(i-1)*4:12+(i-4)*3
      gl.vertexAttribPointer(i,i<=3?4:3,gl.FLOAT,false,96,offset*4)
      gl.enableVertexAttribArray(i)
      gl.vertexAttribDivisor(i,1)
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.indices)
    return {vao,count:mesh.count,copies:data.length/24}
  }
  const models=[0,1,2].map(index=>{
    const parts=cableParts(index)
    return [instances(sleeves,parts.sleeves),instances(index===2?solid:strands,parts.wires)]
  })
  const preference=matchMedia('(prefers-reduced-motion: reduce)')
  let current=-1,target=-1,frame=0,birth=0
  let entry=1,open=0,white=0,previousTime=0

  function paint(){
    if(current===-1)return
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform1f(travel,entry)
    gl.uniform1f(opening,open)
    gl.uniform1f(ivory,white)
    gl.uniform1i(model,current)
    for(const mesh of models[current]){
      gl.bindVertexArray(mesh.vao)
      gl.drawElementsInstanced(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0,mesh.copies)
    }
  }
  function resize(){
    const width=Math.min(2000,Math.round(canvas.clientWidth*Math.min(2.5,Math.max(1.65,devicePixelRatio))))
    if(!width||width===canvas.width)return
    canvas.width=width
    canvas.height=Math.round(width/1.5)
    gl.viewport(0,0,canvas.width,canvas.height)
    paint()
  }

  // Retract the exposed cores into the socket, swap there, and pay out the
  // next set. Reversals pick up from the actual length currently on screen.
  function animate(now:number) {
    const elapsed=Math.max(0,now-birth)
    const dt=Math.max(0,now-previousTime)
    previousTime=now
    const tint=target===1?1:0
    if(preference.matches){
      current=target
      white=tint
      open=1
      entry=0
    }else{
      const t=Math.min(1,elapsed/940)
      entry=(1-t)**4*(1+4*t)
      white+=Math.sign(tint-white)*Math.min(Math.abs(tint-white),dt/675)
      if(current!==target){
        open=Math.max(0,open-dt/550)
        if(open===0)current=target
      }else if(elapsed>265){
        open=Math.min(1,open+Math.min(elapsed-265,dt)/(target===0?1030:1080))
      }
    }
    paint()
    if(current!==target||entry>0||open<1||white!==tint)frame=requestAnimationFrame(animate)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  return {
    show(index:number) {
      cancelAnimationFrame(frame)
      previousTime=performance.now()
      if(current===-1){
        current=index
        birth=previousTime
        white=index===1?1:0
      }
      target=index
      animate(previousTime)
    },
    dispose() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      for(const mesh of models.flat())gl.deleteVertexArray(mesh.vao)
      for(const b of buffers)gl.deleteBuffer(b)
      gl.deleteTexture(ink)
      gl.deleteProgram(program)
    }
  }
}
