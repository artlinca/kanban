import { useEffect, useRef } from "react";

const LOOP_SECONDS = 18;

const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

const FRAGMENT = `precision highp float;uniform vec2 R;uniform float ph;
float caus(vec2 uv){vec2 p=mod(uv*6.2831853,6.2831853)-250.;vec2 i=p;float c=1.;float inten=.005;
  for(int n=0;n<5;n++){float fn=float(n);float t=(1.6*sin(ph+fn*.9)+.8*sin(2.*ph+fn*1.7))*.8+fn*.3;
    i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/inten),p.y/(cos(i.y+t)/inten)));}
  c/=5.;c=1.17-pow(c,1.4);return clamp(pow(abs(c),8.),0.,1.);}
void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=(gl_FragCoord.xy-.5*R)/R.y;vec2 q=uv*vec2(R.x/R.y,1.)*1.2+vec2(.13,.21);
  float r=caus(q*1.006),g=caus(q),b=caus(q*.994);float lum=(r+g+b)/3.;
  vec3 col=mix(vec3(.02,.02,.07),vec3(.07,.06,.19),smoothstep(-.6,.8,p.y-p.x*.3))+vec3(.62,.6,1.)*lum*.5+vec3(r-lum,(g-lum)*.6,b-lum)*.9;
  col*=.8+.35*smoothstep(1.2,.2,length(uv-vec2(.3,.5)));gl_FragColor=vec4(col,1.);}`;

/** The drifting indigo light behind the glass header. */
export function Caustics() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl");
    if (!gl) return;

    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(gl.getUniformLocation(program, "R"), canvas.width, canvas.height);

    const phase = gl.getUniformLocation(program, "ph");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const draw = (time: number) => {
      gl.uniform1f(phase, (time / 1000 / LOOP_SECONDS) * Math.PI * 2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still) frame = requestAnimationFrame(draw);
    };
    draw(0);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <canvas
      ref={ref}
      width={500}
      height={290}
      aria-hidden="true"
      className="absolute top-1/2 left-1/2 w-[110%] min-w-225 -translate-1/2 bg-[#14132a] blur-[20px] brightness-106 saturate-170"
    />
  );
}
