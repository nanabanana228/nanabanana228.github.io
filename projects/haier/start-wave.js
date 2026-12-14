
(()=>{const canvas=document.querySelector('#wave'),img=document.querySelector('#still'),btn=document.querySelector('#start');const gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false}); if(!gl){canvas.style.display='none';btn.onclick=()=>img.animate([{filter:'brightness(1)'},{filter:'brightness(1.6)'},{filter:'brightness(1)'}],{duration:1800});return;}
const vs=`attribute vec2 a; varying vec2 uv; void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const fs=`precision highp float; varying vec2 uv; uniform sampler2D tex; uniform vec2 res; uniform float t; uniform float age; uniform vec2 origin; uniform vec2 mouse; uniform float hover; 
void main(){
 vec2 p=vec2(uv.x,1.-uv.y); float asp=res.x/res.y; vec2 q=(p-vec2(.5,.52))*vec2(asp,1.); float d=length(q); vec2 n=q/max(d,.001);
 float phase=d*24.-t*1.75; float phase2=d*12.-t*.9; float wave=sin(phase)*.65+sin(phase2)*.35;
 vec2 clickQ=(p-origin)*vec2(asp,1.); float cd=length(clickQ); vec2 cn=clickQ/max(cd,.001); float front=age*.65; float delta=cd-front; float env=exp(-pow(delta/.115,2.))*exp(-age*.43)*step(0.,age); float pulse=env*sin(delta*38.);
 vec2 mq=(p-mouse)*vec2(asp,1.);float md=length(mq);float mh=exp(-md*md/.022)*hover;
 vec2 shift=(n*(wave*.005)+cn*pulse*.019+mq*mh*.009)/vec2(asp,1.);
 float ar=1308./736.;vec2 cover=vec2(min(1.,asp/ar),min(1.,ar/asp))/1.08;
 vec2 st=(p-.5+shift)*cover+.5;
 vec3 c=texture2D(tex,st).rgb;
 float lum=dot(c,vec3(.2126,.7152,.0722));
 float light=1.+.19*wave+.075*sin(atan(q.y,q.x)*2.+t*.65)+env*.95+mh*.13;
 // Preserve the original dark areas and the original photographed highlights.
 c*=light; c+=vec3(.075,.13,.31)*env*pow(lum,.65); c+=vec3(.018,.035,.07)*max(wave,0.)*lum;
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
try{let pr=gl.createProgram();gl.attachShader(pr,shader(gl.VERTEX_SHADER,vs));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);let a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);let U={};for(let k of ['res','t','age','origin','mouse','hover'])U[k]=gl.getUniformLocation(pr,k);let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
function begin(){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);let birth=performance.now(),click=-1e9,ox=.5,oy=.69,mx=.5,my=.5,inside=0,hover=0;function resize(){let d=Math.min(devicePixelRatio||1,1.75);canvas.width=Math.round(innerWidth*d);canvas.height=Math.round(innerHeight*d);gl.viewport(0,0,canvas.width,canvas.height);}resize();addEventListener('resize',resize);addEventListener('pointermove',e=>{mx=e.clientX/innerWidth;my=e.clientY/innerHeight;inside=1});document.documentElement.addEventListener('pointerleave',()=>inside=0);btn.onclick=()=>{let b=btn.getBoundingClientRect();ox=(b.x+b.width/2)/innerWidth;oy=(b.y+b.height/2)/innerHeight;click=performance.now()};function render(now){hover+=(inside-hover)*.09;gl.uniform2f(U.res,canvas.width,canvas.height);gl.uniform1f(U.t,(now-birth)/1000);gl.uniform1f(U.age,(now-click)/1000<4?(now-click)/1000:100);gl.uniform2f(U.origin,ox,oy);gl.uniform2f(U.mouse,mx,my);gl.uniform1f(U.hover,hover);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);requestAnimationFrame(render);}requestAnimationFrame(render);}
if(img.complete&&img.naturalWidth)begin();else img.addEventListener('load',begin,{once:true});}catch(e){console.error(e);canvas.style.display='none';btn.onclick=()=>img.animate([{filter:'brightness(1)'},{filter:'brightness(1.6)'},{filter:'brightness(1)'}],{duration:1800});}})();