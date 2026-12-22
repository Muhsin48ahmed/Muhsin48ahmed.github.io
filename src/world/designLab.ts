// A single full-screen triangle. Keep the studies in one context, even on mobile.
const fragment = `#version 300 es
precision highp float;
uniform vec2 size, pointer;
uniform float time, amount;
uniform int study;
out vec4 color;
float field(vec2 p){
 return .43*sin(3.*p.x+time*.5)+.26*sin(p.y*6.+2.*p.x)+.13*cos(p.x*8.-p.y*4.+time*.4)+.3*cos(4.*p.y-time*.5)+exp(-5.*dot(p-pointer,p-pointer));
}
void main(){
 vec2 p=(2.*gl_FragCoord.xy-size)/size.y;
 vec3 ink=vec3(.018,.095,.095),jade=vec3(.12,.54,.48),gold=vec3(1.,.8,.47),paper=vec3(1.,.97,.82),c;
 if(study==0){
  float d=length(p-pointer),e=length(p+vec2(.6,-.2));
  float a=sin(d*(19.+amount*19.)-time*2.)+.75*cos(e*23.-time*1.7);
  c=mix(ink,jade,.23+.23*a)+gold*.78*pow(max(.0,.56*a),5.)+paper*.18*pow(max(0.,sin(a*4.)),12.)/(1.+d);
 }else if(study==1){
  float z=field(p)*(6.+amount*18.);
  float line=abs(fract(z)-.5)/max(fwidth(z),.001);
  c=mix(ink,vec3(.06,.24,.2),.5+.5*cos(z*.15));
  c+=mix(jade,gold,.5+.5*sin(z*.46))*(1.-smoothstep(.26,1.,line));
 }else{
  vec2 u=p-pointer*.35;
  float a=atan(u.y,u.x)+length(u)*.8+time*.2;
  float wave=sin(a*24.)*(.08+amount*.31);
  float light=.5+.5*cos(a*3.+wave+2.*u.y+pointer.x*2.);
  c=mix(vec3(.085,.045,.02),gold,light*light)*(.73+.27*cos(a*24.));
  c+=paper*.62*pow(light,28.)*smoothstep(-.15,.2,wave);
  c*=smoothstep(.04,.25,length(u));
 }
 color=vec4(c*(1.-.16*dot(p,p)/(1.+dot(p,p))),1.);
}`

export function mountLab(
  canvas: HTMLCanvasElement,
  read: () => { mode: number; strength: number; playing: boolean },
  lost: () => void,
) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false })
  if (!gl) throw Error('WebGL unavailable')
  const program = gl.createProgram()!
  function attach(type: number, code: string) {
    const shader = gl!.createShader(type)!
    gl!.shaderSource(shader, code)
    gl!.compileShader(shader)
    gl!.attachShader(program, shader)
    gl!.deleteShader(shader)
  }
  attach(
    gl.VERTEX_SHADER,
    `#version 300 es
 void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`,
  )
  attach(gl.FRAGMENT_SHADER, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    throw Error('Study shader unavailable')
  }
  gl.useProgram(program)
  const loc = (key: string) => gl.getUniformLocation(program, key)
  const size = loc('size'),
    point = loc('pointer'),
    clock = loc('time'),
    amount = loc('amount'),
    study = loc('study')
  let x = 0.36,
    y = 0.17,
    t = 0,
    last = 0,
    frame = 0,
    visible = false
  const wake = () => {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw)
  }
  function draw(now: number) {
    frame = 0
    if (!visible || document.hidden || canvas.closest('[inert]') || document.querySelector('dialog[open]')) return
    const { mode, strength, playing } = read()
    if (playing) wake()
    if (playing && last && now - last < 30) return
    if (playing) t += Math.min(0.06, (now - last) / 1000)
    last = now
    gl!.uniform2f(size, canvas.width, canvas.height)
    gl!.uniform2f(point, x, y)
    gl!.uniform1f(clock, t)
    gl!.uniform1f(amount, strength / 100)
    gl!.uniform1i(study, mode)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
  }
  const move = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    x = (2 * (e.clientX - r.left) - r.width) / r.height
    y = 1 - (2 * (e.clientY - r.top)) / r.height
    wake()
  }
  const resize = new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio, 1.5, 1200 / Math.max(canvas.clientWidth, 1))
    canvas.width = Math.round(canvas.clientWidth * scale)
    canvas.height = Math.round(canvas.clientHeight * scale)
    gl.viewport(0, 0, canvas.width, canvas.height)
    wake()
  })
  const modal = new MutationObserver(wake)
  const main = canvas.closest('main')
  if (main) modal.observe(main, { attributes: true, attributeFilter: ['inert'] })
  const view = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    wake()
  })
  view.observe(canvas)
  resize.observe(canvas)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerdown', move)
  canvas.addEventListener('webglcontextlost', lost)
  document.addEventListener('close', wake, true)
  document.addEventListener('visibilitychange', wake)
  return {
    wake,
    dispose() {
      visible = false
      cancelAnimationFrame(frame)
      resize.disconnect()
      view.disconnect()
      modal.disconnect()
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerdown', move)
      canvas.removeEventListener('webglcontextlost', lost)
      document.removeEventListener('close', wake, true)
      document.removeEventListener('visibilitychange', wake)
      gl.deleteProgram(program)
    },
  }
}
