"use client";

import { useEffect, useRef } from "react";

const vertex = `#version 300 es
void main(){
  vec2 corner = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  gl_Position = vec4(corner,0.,1.);
}`;

const fragment = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float clock;
out vec4 pixel;

float bell(float x) { return exp(-x*x); }

// A wide shadow, a narrow reflective edge and a softer reflected highlight.
float pleat(float d, float width) {
  float x = d / width;
  return .29*bell(x+.65) - .23*bell(x-.1)
       + .39*bell(3.6*(x-.41)) - .22*bell(5.*(x-.7))
       + .16*bell(1.8*(x-1.08));
}

void main(){
  vec2 uv = gl_FragCoord.xy/size;
  float t = clock;
  float y = uv.y-.5;
  float slope = clamp(size.y/size.x,.42,1.25);
  float u = uv.x-y*slope*(.87+.18*sin(.67*t));
  float bend = .077*sin(4.3*y+.91*t+2.*u)+.036*sin(6.*u-1.13*t+2.2*y);
  float q = u+bend;
  float shade = .045+.045*cos(12.*q-1.2*t);
  shade += pleat(q-.72-.145*sin(.76*t),.13+.043*cos(4.*y+.84*t));
  shade += .72*pleat(q-1.09-.12*cos(.94*t),.093+.04*sin(t+3.*y));
  shade += .57*pleat(.18+.17*sin(.67*t)-q,.15+.05*cos(t));
  shade += .29*pleat(.44+.12*cos(.71*t)-u+.5*bend,.083);
  float shine = bell(11.*(q-.55-.8*sin(.55*t)));
  shade -= shine*(.13+.13*bell(4.*y));
  float strength = .45+.54*smoothstep(.35,.88,uv.x);
  float grey = clamp(.992-strength*shade,.55,1.);
  pixel = vec4(vec3(grey),1.);
}`;

export default function Silk() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl2", { antialias:false, alpha:false });
    if (!gl) return;
    const program = gl.createProgram();
    if (!program) return;
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertex],[gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(kind);
      if (!shader) { gl.deleteProgram(program); return; }
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
      console.warn(gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return;
    }
    gl.useProgram(program);
    const size = gl.getUniformLocation(program,"size");
    const clock = gl.getUniformLocation(program,"clock");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, elapsed = 0, previous = 0, visible = true;
    function paint(now: number) {
      if (!gl) return;
      if (previous) elapsed += Math.min(now-previous,64)/1000;
      previous = now;
      gl.uniform1f(clock,elapsed);
      gl.drawArrays(gl.TRIANGLES,0,3);
      canvas.style.opacity = "1";
      if (!motion.matches && visible) frame = requestAnimationFrame(paint);
    }
    function restart(){
      cancelAnimationFrame(frame);
      previous = 0;
      if (visible) frame = requestAnimationFrame(paint);
    }
    const resize = new ResizeObserver(()=>{
      const scale = Math.min(devicePixelRatio,1.5,1600/canvas.clientWidth);
      canvas.width = Math.round(canvas.clientWidth*scale);
      canvas.height = Math.round(canvas.clientHeight*scale);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(size,canvas.width,canvas.height);
      restart();
    });
    const view = new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting;
      restart();
    });
    resize.observe(canvas);
    view.observe(canvas);
    motion.addEventListener("change",restart);
    return ()=>{
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      motion.removeEventListener("change",restart);
      gl.deleteProgram(program);
    };
  },[]);
  return <div className="light" aria-hidden="true"><canvas ref={ref}/></div>;
}
