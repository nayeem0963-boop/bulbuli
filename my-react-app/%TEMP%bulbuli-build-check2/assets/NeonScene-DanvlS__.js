import{i as e,t}from"./react-DB-4Zxce.js";import{t as n}from"./jsx-runtime-BtH0gOTJ.js";import{A as r,Ar as i,Dr as a,Dt as o,E as s,Er as c,Fa as l,Fi as u,G as d,Ga as f,Lt as p,Mn as m,O as h,Qt as g,U as _,Yt as v,Z as ee,_t as y,ar as b,ct as te,do as ne,j as x,jr as re,kt as S,ma as ie,mr as C,no as w,or as T,qa as E,ro as D,ta as O,tr as k,wr as ae}from"./three.core-Dp-eO7LC.js";import{n as oe}from"./three.module-YpfcwfJj.js";import{a as A,i as se,s as j,t as M}from"./react-three-fiber.esm-Dv5AUgWX.js";import{t as ce}from"./extends-CvVTau-c.js";import{t as le}from"./Html-D_wZ10sB.js";import{n as ue,t as de}from"./PerformanceMonitor-DR9KGI0J.js";import{$ as fe,A as pe,B as me,C as he,D as ge,E as _e,F as ve,G as ye,H as be,I as xe,K as Se,L as Ce,O as we,P as Te,Q as Ee,R as De,S as Oe,T as ke,U as Ae,V as je,W as N,Z as Me,_ as P,a as Ne,at as Pe,b as Fe,c as Ie,d as F,et as Le,f as I,g as L,h as R,i as z,it as Re,j as B,k as V,l as ze,m as H,n as Be,nt as Ve,o as He,p as Ue,q as We,r as Ge,rt as Ke,s as qe,u as Je,v as Ye,w as U,x as Xe,y as Ze,z as Qe}from"./neon-velocity-rs118kpF.js";var W=e(t()),$e=0,et=Pe(e=>(y.onStart=(t,n,r)=>{e({active:!0,item:t,loaded:n,total:r,progress:(n-$e)/(r-$e)*100})},y.onLoad=()=>{e({active:!1})},y.onError=t=>e(e=>({errors:[...e.errors,t]})),y.onProgress=(t,n,r)=>{n===r&&($e=r),e({active:!0,item:t,loaded:n,total:r,progress:(n-$e)/(r-$e)*100||100})},{errors:[],active:!1,progress:0,item:``,loaded:0,total:0})),tt=e=>`Loading ${e.toFixed(2)}%`;function nt({containerStyles:e,innerStyles:t,barStyles:n,dataStyles:r,dataInterpolation:i=tt,initialState:a=e=>e}){let{active:o,progress:s}=et(),c=W.useRef(0),l=W.useRef(0),u=W.useRef(null),[d,f]=W.useState(a(o));W.useEffect(()=>{let e;return o!==d&&(e=setTimeout(()=>f(o),300)),()=>clearTimeout(e)},[d,o]);let p=W.useCallback(()=>{u.current&&(c.current+=(s-c.current)/2,(c.current>.95*s||s===100)&&(c.current=s),u.current.innerText=i(c.current),c.current<s&&(l.current=requestAnimationFrame(p)))},[i,s]);return W.useEffect(()=>(p(),()=>cancelAnimationFrame(l.current)),[p]),d?W.createElement(`div`,{style:{...rt.container,opacity:+!!o,...e}},W.createElement(`div`,null,W.createElement(`div`,{style:{...rt.inner,...t}},W.createElement(`div`,{style:{...rt.bar,transform:`scaleX(${s/100})`,...n}}),W.createElement(`span`,{ref:u,style:{...rt.data,...r}})))):null}var rt={container:{position:`absolute`,top:0,left:0,width:`100%`,height:`100%`,background:`#171717`,display:`flex`,alignItems:`center`,justifyContent:`center`,transition:`opacity 300ms ease`,zIndex:1e3},inner:{width:100,height:3,background:`#272727`,textAlign:`center`},bar:{height:3,width:`100%`,background:`white`,transition:`transform 200ms`,transformOrigin:`left center`},data:{display:`inline-block`,position:`relative`,fontVariantNumeric:`tabular-nums`,marginTop:`0.8em`,color:`#f0f0f0`,fontSize:`0.6em`,fontFamily:`-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", "Helvetica Neue", Helvetica, Arial, Roboto, Ubuntu, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"`,whiteSpace:`nowrap`}},G=n(),it=e=>Symbol.iterator in e,at=e=>`entries`in e,ot=(e,t)=>{let n=e instanceof Map?e:new Map(e.entries()),r=t instanceof Map?t:new Map(t.entries());if(n.size!==r.size)return!1;for(let[e,t]of n)if(!r.has(e)||!Object.is(t,r.get(e)))return!1;return!0},st=(e,t)=>{let n=e[Symbol.iterator](),r=t[Symbol.iterator](),i=n.next(),a=r.next();for(;!i.done&&!a.done;){if(!Object.is(i.value,a.value))return!1;i=n.next(),a=r.next()}return!!i.done&&!!a.done};function ct(e,t){return Object.is(e,t)?!0:typeof e!=`object`||!e||typeof t!=`object`||!t||Object.getPrototypeOf(e)!==Object.getPrototypeOf(t)?!1:it(e)&&it(t)?at(e)&&at(t)?ot(e,t):st(e,t):ot({entries:()=>Object.entries(e)},{entries:()=>Object.entries(t)})}function lt(e){let t=W.useRef(void 0);return n=>{let r=e(n);return ct(t.current,r)?t.current:t.current=r}}function ut(e,t,n,r){var i=class extends O{constructor(i){super({vertexShader:t,fragmentShader:n,...i});for(let t in e)this.uniforms[t]=new f(e[t]),Object.defineProperty(this,t,{get(){return this.uniforms[t].value},set(e){this.uniforms[t].value=e}});this.uniforms=E.clone(this.uniforms),r?.(this)}};return i.key=k.generateUUID(),i}var dt=ut({cellSize:.5,sectionSize:1,fadeDistance:100,fadeStrength:1,fadeFrom:1,cellThickness:.5,sectionThickness:1,cellColor:new _,sectionColor:new _,infiniteGrid:!1,followCamera:!1,worldCamProjPosition:new D,worldPlanePosition:new D},`
    varying vec3 localPosition;
    varying vec4 worldPosition;

    uniform vec3 worldCamProjPosition;
    uniform vec3 worldPlanePosition;
    uniform float fadeDistance;
    uniform bool infiniteGrid;
    uniform bool followCamera;

    void main() {
      localPosition = position.xzy;
      if (infiniteGrid) localPosition *= 1.0 + fadeDistance;
      
      worldPosition = modelMatrix * vec4(localPosition, 1.0);
      if (followCamera) {
        worldPosition.xyz += (worldCamProjPosition - worldPlanePosition);
        localPosition = (inverse(modelMatrix) * worldPosition).xyz;
      }

      gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
  `,`
    varying vec3 localPosition;
    varying vec4 worldPosition;

    uniform vec3 worldCamProjPosition;
    uniform float cellSize;
    uniform float sectionSize;
    uniform vec3 cellColor;
    uniform vec3 sectionColor;
    uniform float fadeDistance;
    uniform float fadeStrength;
    uniform float fadeFrom;
    uniform float cellThickness;
    uniform float sectionThickness;

    float getGrid(float size, float thickness) {
      vec2 r = localPosition.xz / size;
      vec2 grid = abs(fract(r - 0.5) - 0.5) / fwidth(r);
      float line = min(grid.x, grid.y) + 1.0 - thickness;
      return 1.0 - min(line, 1.0);
    }

    void main() {
      float g1 = getGrid(cellSize, cellThickness);
      float g2 = getGrid(sectionSize, sectionThickness);

      vec3 from = worldCamProjPosition*vec3(fadeFrom);
      float dist = distance(from, worldPosition.xyz);
      float d = 1.0 - min(dist / fadeDistance, 1.0);
      vec3 color = mix(cellColor, sectionColor, min(1.0, sectionThickness * g2));

      gl_FragColor = vec4(color, (g1 + g2) * pow(d, fadeStrength));
      gl_FragColor.a = mix(0.75 * gl_FragColor.a, gl_FragColor.a, g2);
      if (gl_FragColor.a <= 0.0) discard;

      #include <tonemapping_fragment>
      #include <${ue>=154?`colorspace_fragment`:`encodings_fragment`}>
    }
  `),ft=W.forwardRef(({args:e,cellColor:t=`#000000`,sectionColor:n=`#2080ff`,cellSize:r=.5,sectionSize:a=1,followCamera:o=!1,infiniteGrid:s=!1,fadeDistance:c=100,fadeStrength:l=1,fadeFrom:u=1,cellThickness:d=.5,sectionThickness:f=1,side:p=1,...m},h)=>{se({GridMaterial:dt});let g=W.useRef(null);W.useImperativeHandle(h,()=>g.current,[]);let _=new i,v=new D(0,1,0),ee=new D(0,0,0);A(e=>{_.setFromNormalAndCoplanarPoint(v,ee).applyMatrix4(g.current.matrixWorld);let t=g.current.material,n=t.uniforms.worldCamProjPosition,r=t.uniforms.worldPlanePosition;_.projectPoint(e.camera.position,n.value),r.value.set(0,0,0).applyMatrix4(g.current.matrixWorld)});let y={cellSize:r,sectionSize:a,cellColor:t,sectionColor:n,cellThickness:d,sectionThickness:f},b={fadeDistance:c,fadeStrength:l,fadeFrom:u,infiniteGrid:s,followCamera:o};return W.createElement(`mesh`,ce({ref:g,frustumCulled:!1},m),W.createElement(`gridMaterial`,ce({transparent:!0,"extensions-derivatives":!0,side:p},y,b)),W.createElement(`planeGeometry`,{args:e}))}),pt=class extends O{constructor(){super({uniforms:{time:{value:0},fade:{value:1}},vertexShader:`
      uniform float time;
      attribute float size;
      varying vec3 vColor;
      void main() {
        vColor = color;
        vec4 mvPosition = modelViewMatrix * vec4(position, 0.5);
        gl_PointSize = size * (30.0 / -mvPosition.z) * (3.0 + sin(time + 100.0));
        gl_Position = projectionMatrix * mvPosition;
      }`,fragmentShader:`
      uniform sampler2D pointTexture;
      uniform float fade;
      varying vec3 vColor;
      void main() {
        float opacity = 1.0;
        if (fade == 1.0) {
          float d = distance(gl_PointCoord, vec2(0.5, 0.5));
          opacity = 1.0 / (1.0 + exp(16.0 * (d - 0.25)));
        }
        gl_FragColor = vec4(vColor, opacity);

        #include <tonemapping_fragment>
	      #include <${ue>=154?`colorspace_fragment`:`encodings_fragment`}>
      }`})}},mt=e=>new D().setFromSpherical(new ie(e,Math.acos(1-Math.random()*2),Math.random()*2*Math.PI)),ht=W.forwardRef(({radius:e=100,depth:t=50,count:n=5e3,saturation:r=0,factor:i=4,fade:a=!1,speed:o=1},s)=>{let c=W.useRef(null),[l,u,d]=W.useMemo(()=>{let a=[],o=[],s=Array.from({length:n},()=>(.5+.5*Math.random())*i),c=new _,l=e+t,u=t/n;for(let e=0;e<n;e++)l-=u*Math.random(),a.push(...mt(l).toArray()),c.setHSL(e/n,r,.9),o.push(c.r,c.g,c.b);return[new Float32Array(a),new Float32Array(o),new Float32Array(s)]},[n,t,i,e,r]);A(e=>c.current&&(c.current.uniforms.time.value=e.clock.elapsedTime*o));let[f]=W.useState(()=>new pt);return W.createElement(`points`,{ref:s},W.createElement(`bufferGeometry`,null,W.createElement(`bufferAttribute`,{attach:`attributes-position`,args:[l,3]}),W.createElement(`bufferAttribute`,{attach:`attributes-color`,args:[u,3]}),W.createElement(`bufferAttribute`,{attach:`attributes-size`,args:[d,1]})),W.createElement(`primitive`,{ref:c,object:f,attach:`material`,blending:2,"uniforms-fade-value":a,depthWrite:!1,transparent:!0,vertexColors:!0}))});function K(e,t){let n=(0,W.useRef)(t);n.current=t,(0,W.useEffect)(()=>ke.on(e,e=>n.current(e)),[e])}function gt(){let e=`(prefers-reduced-motion: reduce)`,[t,n]=(0,W.useState)(()=>typeof window<`u`&&window.matchMedia(e).matches);return(0,W.useEffect)(()=>{let t=window.matchMedia(e),r=e=>n(e.matches);return t.addEventListener(`change`,r),()=>t.removeEventListener(`change`,r)},[]),t}var _t=()=>R(e=>e.vfxQuality);function vt({maxOffset:e=.35,maxRoll:t=.05}={}){let n=gt();return(0,W.useCallback)((r,i)=>{if(n||I.trauma<=.001)return;let a=I.trauma*I.trauma,o=(e,t)=>Math.sin(i*e+t)*.6+Math.sin(i*e*2.3+t*1.7)*.4;r.position.x+=o(37,0)*e*a,r.position.y+=o(41,3)*e*a,r.rotateZ(o(29,7)*t*a)},[n,e,t])}function yt({speedRange:e=16,surgeRange:t=14}={}){let n=gt(),r=(0,W.useRef)(0);return(0,W.useCallback)((i,a,o)=>{let s=n?0:I.fovPunch,c=o+I.speedFactor**1.3*e+I.surge*t+s,l=-81*(i.fov-c)-18*r.current;r.current+=l*a;let u=k.clamp(i.fov+r.current*a,40,110);Math.abs(u-i.fov)>.001&&(i.fov=u,i.updateProjectionMatrix())},[n,e,t])}function bt(){let e=j(e=>e.camera),t=j(e=>e.size),n=vt(),r=yt(),i=(0,W.useRef)(new D(0,3.2,7.5)),a=(0,W.useRef)(new D(0,1,-12)),o=(0,W.useRef)(new D),s=(0,W.useRef)(new D),c=(0,W.useRef)(new D),l=(0,W.useRef)(B),u=(0,W.useRef)(0);return A((d,f)=>{let p=Math.min(f,.05),{status:m}=R.getState(),h=L.playerPosition,g=L.playerMode,_=t.width<t.height,v=1-Math.exp(-p*5);if(l.current=k.lerp(l.current,Math.max(h.y,-4),1-Math.exp(-p*4)),m===H.START){let e=d.clock.elapsedTime*.3;o.current.set(Math.sin(e)*5.5,2.2,Math.cos(e)*5.5),s.current.set(0,.8,0)}else{let e=g===`SLIDE`?.8:0,t=I.speedFactor*.9-I.surge*1.2;o.current.set(h.x*-.35,(_?4.4:3.2)-e-I.speedFactor*.35,(_?9.5:7.5)-t),s.current.set(h.x*-.6,.8,-12-I.surge*6)}i.current.lerp(o.current,v),a.current.lerp(s.current,v),e.position.set(h.x+i.current.x,l.current+i.current.y,h.z+i.current.z),c.current.set(h.x+a.current.x,l.current+a.current.y,h.z+a.current.z),e.lookAt(c.current);let ee=m===H.PLAYING?L.wallSide*-.16:0;u.current=k.lerp(u.current,ee,1-Math.exp(-p*6)),Math.abs(u.current)>5e-4&&e.rotateZ(u.current),n(e,d.clock.elapsedTime),r(e,p,_?72:60)}),null}function xt(){let e=j(e=>e.gl),t=j(e=>e.size),n=_t();return A((r,i)=>{let{status:a,score:o}=R.getState();if(a!==H.PLAYING)return;let s=Math.min(i,.05),c=L.playerMode,l=L.gameTime;Oe.sample(s,L.speed,c),Xe.sample(s,l,L.playerPosition,c),Ze.configure(n,t.width/Math.max(1,t.height));let u=Fe({speed:L.speed,surge:I.surge,mode:c});Ze.capture(e.domElement,l,u,{speedKmh:Math.round(L.speed*3.6),score:o,mode:c,surge:I.surge>.5})},2),null}var St={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},Ct=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},wt=new a(-1,1,1,-1,0,1),Tt=new class extends x{constructor(){super(),this.setAttribute(`position`,new p([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new p([0,2,0,0,2,0],2))}},Et=class{constructor(e){this._mesh=new b(Tt,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,wt)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},Dt=class extends Ct{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof O?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=E.clone(e.uniforms),this.material=new O({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Et(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Ot=class extends Ct{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,4294967295),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,4294967295),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},kt=class extends Ct{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},At=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new w);this._width=n.width,this._height=n.height,t=new ne(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:v}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Dt(St),this.copyPass.material.blending=0,this.timer=new l}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,4294967295)}this.swapBuffers()}Ot!==void 0&&(r instanceof Ot?n=!0:r instanceof kt&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new w);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},jt={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},Mt=class extends Ct{constructor(){super(),this.isOutputPass=!0,this.uniforms=E.clone(jt.uniforms),this.material=new u({name:jt.name,uniforms:this.uniforms,vertexShader:jt.vertexShader,fragmentShader:jt.fragmentShader}),this._fsQuad=new Et(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},d.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Nt=class extends Ct{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new _}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},Pt={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new _(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},Ft=class e extends Ct{constructor(e,t=1,n,r){super(),this.strength=t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new w(256,256):new w(e.x,e.y),this.clearColor=new _(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new ne(i,a,{type:v,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new ne(i,a,{type:v,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new ne(i,a,{type:v,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),i=Math.round(i/2),a=Math.round(a/2)}let o=Pt;this.highPassUniforms=E.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new O({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let s=[6,10,14,18,22];i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(s[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new w(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=E.clone(St.uniforms),this.blendMaterial=new O({uniforms:this.copyUniforms,vertexShader:St.vertexShader,fragmentShader:St.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new _,this._oldClearAlpha=1,this._basic=new T,this._fsQuad=new Et(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new w(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new O({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new w(.5,.5)},direction:{value:new w(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new O({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};Ft.BlurDirectionX=new w(1,0),Ft.BlurDirectionY=new w(0,1);var It=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;function Lt(e=10){return{name:`NeonSurgeShader`,defines:{SAMPLES:e},uniforms:{tDiffuse:{value:null},uStrength:{value:0},uSpeed:{value:0},uTime:{value:0},uWarp:{value:0},uCenter:{value:new w(.5,.47)}},vertexShader:It,fragmentShader:`
      uniform sampler2D tDiffuse;
      uniform float uStrength;
      uniform float uSpeed;
      uniform float uTime;
      uniform float uWarp;
      uniform vec2 uCenter;
      varying vec2 vUv;

      void main() {
        vec4 base = texture2D(tDiffuse, vUv);
        float strength = max(uStrength, uSpeed * 0.25);
        if (strength < 0.002 && uWarp < 0.002) { gl_FragColor = base; return; }

        vec2 dir = vUv - uCenter;
        float dist = length(dir);

        // 1. radial blur, masked out near the centre
        float mask = smoothstep(0.12, 0.55, dist);
        vec3 acc = base.rgb;
        float total = 1.0;
        for (int i = 1; i <= SAMPLES; i++) {
          float t = float(i) / float(SAMPLES);
          float w = 1.0 - t * 0.7;
          acc += texture2D(tDiffuse, vUv - dir * t * 0.09 * strength * mask).rgb * w;
          total += w;
        }
        vec3 col = acc / total;

        // 2. edge energy (surge only)
        float angle = atan(dir.y, dir.x);
        float edge = smoothstep(0.38, 0.78, dist);
        float swirl = 0.5 + 0.5 * sin(uTime * 5.0 + angle * 4.0);
        vec3 tint = mix(vec3(1.0, 0.17, 0.84), vec3(0.13, 0.95, 1.0), swirl);
        float flicker = 0.75 + 0.25 * sin(uTime * 31.0);
        col += tint * edge * 0.45 * uStrength * flicker;

        // 3. warp ring expanding from the centre
        float ringRadius = (1.0 - uWarp) * 0.9;
        float ring = smoothstep(0.06, 0.0, abs(dist - ringRadius)) * uWarp;
        col += vec3(1.0, 0.85, 0.4) * ring * 1.5;

        gl_FragColor = vec4(col, base.a);
      }
    `}}function Rt(){return{name:`NeonGradeShader`,uniforms:{tDiffuse:{value:null},uAberration:{value:5e-4},uVignetteOffset:{value:.25},uVignetteDarkness:{value:.62},uGrain:{value:.08},uTime:{value:0}},vertexShader:It,fragmentShader:`
      uniform sampler2D tDiffuse;
      uniform float uAberration;
      uniform float uVignetteOffset;
      uniform float uVignetteDarkness;
      uniform float uGrain;
      uniform float uTime;
      varying vec2 vUv;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

      void main() {
        vec2 dir = vUv - 0.5;
        float d = length(dir);
        vec2 shift = dir * uAberration * (0.2 + d * 3.0);
        vec4 c = texture2D(tDiffuse, vUv);
        float r = texture2D(tDiffuse, vUv + shift).r;
        float b = texture2D(tDiffuse, vUv - shift).b;
        vec3 col = vec3(r, c.g, b);

        // vignette (same shape as the postprocessing library's default)
        vec2 uv = (vUv - 0.5) * vec2(uVignetteOffset);
        col = mix(col, vec3(1.0 - uVignetteDarkness), dot(uv, uv));
        float v = smoothstep(0.8, 0.2 + (1.0 - uVignetteDarkness) * 0.3, d);
        col *= mix(1.0, v, uVignetteDarkness);

        // grain, scaled by brightness so blacks stay black
        float n = hash(vUv * 1000.0 + fract(uTime * 13.0) * 100.0) - 0.5;
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        col += n * uGrain * clamp(luma, 0.0, 1.0);

        gl_FragColor = vec4(max(col, 0.0), c.a);
      }
    `}}function zt(){let e=j(e=>e.gl),t=j(e=>e.scene),n=j(e=>e.camera),r=j(e=>e.size),i=j(e=>e.viewport.dpr),a=_t(),o=gt(),s=a===`high`,c=(0,W.useRef)(0),l=(0,W.useMemo)(()=>{let r=new ne(1,1,{type:v,samples:s?4:0}),i=new At(e,r),a=new Ft(new w(256,256),.6,.6,1),o=new Dt(Lt(s?10:5)),c=new Dt(Rt());return i.addPass(new Nt(t,n)),i.addPass(a),i.addPass(o),i.addPass(c),i.addPass(new Mt),{composer:i,bloom:a,surge:o.uniforms,grade:c.uniforms}},[e,t,n,s]);return(0,W.useEffect)(()=>()=>l.composer.dispose(),[l]),(0,W.useEffect)(()=>{l.composer.setPixelRatio(i),l.composer.setSize(r.width,r.height)},[l,r.width,r.height,i]),K(U.SURGE_START,()=>{c.current=1}),A((e,t)=>{let n=Math.min(t,.05),r=e.clock.elapsedTime,{speedFactor:i,surge:a,hit:u,pickup:d}=I;l.bloom.strength=.42+i*.28+a*.75+d*.22,c.current=Math.max(0,c.current-n*1.8),l.surge.uStrength.value=o?a*.25:a,l.surge.uSpeed.value=o?0:i,l.surge.uWarp.value=o?0:c.current,l.surge.uTime.value=r,l.grade.uAberration.value=o?8e-4:8e-4+i*.002+a*.006+u*.012,l.grade.uVignetteDarkness.value=Math.min(.95,.62+a*.22+u*.25),l.grade.uGrain.value=s?.08:.04,l.grade.uTime.value=r,l.composer.render(t)},1),null}var Bt=14,Vt=28,Ht=-14;function Ut(){let e=(0,W.useRef)();return A(()=>{let t=L.playerPosition.z;e.current&&(e.current.position.z=Math.floor(t/Bt)*Bt+42)}),(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)(ft,{position:[0,Ht,0],infiniteGrid:!0,followCamera:!0,cellSize:2,cellThickness:.6,cellColor:V.violet,sectionSize:8,sectionThickness:1.4,sectionColor:V.magenta,fadeDistance:220,fadeStrength:1.2}),(0,G.jsx)(`group`,{ref:e,children:(0,G.jsx)(Wt,{})})]})}function Wt(){let e=(0,W.useRef)();return(0,W.useLayoutEffect)(()=>{let t=new ae,n=0;for(let r=0;r<Vt;r++)for(let i of[-1,1]){let a=14+(r*7+(i>0?3:0))%5*2;t.position.set(i*(9+r%3),Ht+a/2,-r*Bt),t.scale.set(1,a,1),t.updateMatrix(),e.current.setMatrixAt(n++,t.matrix)}e.current.instanceMatrix.needsUpdate=!0},[]),(0,G.jsxs)(`instancedMesh`,{ref:e,args:[void 0,void 0,56],frustumCulled:!1,children:[(0,G.jsx)(`boxGeometry`,{args:[.3,1,.3]}),(0,G.jsx)(`meshStandardMaterial`,{color:V.cyan,emissive:V.cyan,emissiveIntensity:2.5,toneMapped:!1})]})}var Gt=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,Kt=`
  uniform float uTime;
  uniform float uSurge;
  uniform float uBands[8];
  uniform vec3 uColA;
  uniform vec3 uColB;
  varying vec2 vUv;

  float hash(float n) { return fract(sin(n) * 43758.5453); }

  float sdTriangle(vec2 p, float r) {
    const float k = 1.7320508;
    p.x = abs(p.x) - r;
    p.y = p.y + r / k;
    if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
    p.x -= clamp(p.x, -2.0 * r, 0.0);
    return -length(p) * sign(p.y);
  }

  void main() {
    vec2 uv = vUv;
    vec3 col = vec3(0.015, 0.0, 0.04);

  #if VARIANT == 0
    // Equalizer — bar heights come from the music analyser
    float bars = 12.0;
    float id = floor(uv.x * bars);
    float fx = fract(uv.x * bars);
    int band = int(mod(id, 8.0));
    float h = 0.06 + uBands[band] * 0.86;
    float inBar = step(0.14, fx) * step(fx, 0.86) * step(uv.y, h) * step(0.06, uv.y);
    float segment = step(0.28, fract(uv.y * 22.0));
    col += mix(uColA, uColB, uv.y) * inBar * segment * 2.6;
    // peak caps
    col += uColB * step(0.14, fx) * step(fx, 0.86) * smoothstep(0.012, 0.0, abs(uv.y - h - 0.03)) * 3.0;
  #elif VARIANT == 1
    // Rotating hologram triangle with a pulsing ring
    vec2 p = uv * 2.0 - 1.0;
    p.x *= 16.0 / 9.0;
    float a = uTime * (0.6 + uSurge * 2.0);
    p = mat2(cos(a), -sin(a), sin(a), cos(a)) * p;
    float d = sdTriangle(p, 0.42);
    col += uColA * (smoothstep(0.03, 0.0, abs(d)) * 3.0 + exp(-abs(d) * 9.0) * 0.6);
    float ring = abs(length(p) - (0.72 + uBands[1] * 0.12));
    col += uColB * smoothstep(0.02, 0.0, ring) * 2.5;
  #else
    // Scrolling chevrons — speed up during surge
    float x = uv.x * 6.0 - uTime * (1.4 + uSurge * 5.0);
    float chev = abs(fract(x + abs(uv.y - 0.5) * 1.3) - 0.5);
    col += mix(uColA, uColB, uv.y) * smoothstep(0.13, 0.06, chev) * 2.4;
  #endif

    // Frame
    float fw = 0.012;
    float frame = max(max(step(uv.x, fw), step(1.0 - fw, uv.x)), max(step(uv.y, fw * 1.8), step(1.0 - fw * 1.8, uv.y)));
    col += uColB * frame * 3.5;

    // CRT treatment
    float scan = 0.82 + 0.18 * sin(uv.y * 260.0 + uTime * 10.0);
    float flicker = 0.93 + 0.07 * step(0.96, hash(floor(uTime * 14.0)));
    float glitch = step(0.985, hash(floor(uTime * 6.0) + floor(uv.y * 12.0)));
    col *= scan * flicker * (1.0 - glitch * 0.6);

    gl_FragColor = vec4(col * (1.0 + uSurge * 0.6), 1.0);
  }
`;function qt(e,t,n){return new O({defines:{VARIANT:e},uniforms:{uTime:F.uTime,uSurge:F.uSurge,uBands:F.uBands,uColA:{value:new _(t)},uColB:{value:new _(n)}},vertexShader:Gt,fragmentShader:Kt,toneMapped:!1,fog:!1})}var Jt=[qt(0,`#ff2bd6`,`#ffd23f`),qt(1,`#22f3ff`,`#ff2bd6`),qt(2,`#7b2bff`,`#22f3ff`)],Yt=8,Xt=55,Zt=440,Qt=40,$t=new re(16,9),en=new S(new h(16.6,9.6,.4)),tn=new m({color:`#ff2bd6`,toneMapped:!1,fog:!1});tn.color.multiplyScalar(2.5);var nn=new h(.6,1,.6),rn=new C({color:`#160a2e`,metalness:.7,roughness:.4});function an(){let e=(0,W.useRef)([]),t=(0,W.useMemo)(()=>Array.from({length:Yt},(e,t)=>{let n=t%2==0?-1:1,r=.8+t%3*.2;return{side:n,variant:t%Jt.length,x:n*(30+t*7%12),y:12+t*5%7,z:-60-t*Xt,scale:r,rotY:-n*.55}}),[]);return A(()=>{let t=L.playerPosition.z;e.current.forEach(e=>{if(e){for(;e.position.z-t>Qt;)e.position.z-=Zt;for(;e.position.z-t<-400;)e.position.z+=Zt}})}),t.map((t,n)=>{let r=-4.8,i=(-14-t.y)/t.scale;return(0,G.jsxs)(`group`,{ref:t=>{e.current[n]=t},position:[t.x,t.y,t.z],"rotation-y":t.rotY,scale:t.scale,children:[(0,G.jsx)(`mesh`,{geometry:$t,material:Jt[t.variant]}),(0,G.jsx)(`lineSegments`,{geometry:en,material:tn}),(0,G.jsx)(`mesh`,{geometry:nn,material:rn,position:[0,(r+i)/2,-.4],scale:[1,r-i,1]})]},n)})}function on(){return(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)(`ambientLight`,{intensity:.35,color:V.violet}),(0,G.jsx)(`hemisphereLight`,{args:[V.magenta,V.background,.5]}),(0,G.jsx)(`directionalLight`,{position:[-6,10,-4],intensity:1.6,color:V.cyan})]})}function sn(){let e=(0,W.useRef)();return A(()=>{e.current&&(e.current.position.z=L.playerPosition.z)}),(0,G.jsx)(`group`,{ref:e,children:(0,G.jsx)(ht,{radius:260,depth:60,count:2500,factor:6,saturation:.6,fade:!0,speed:.6})})}var cn=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,ln=`
  uniform float uTime;
  uniform float uSurge;
  uniform float uBands[8];
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    if (length(p) > 0.5) discard;

    vec3 top = vec3(1.0, 0.86, 0.25);
    vec3 bottom = vec3(1.0, 0.12, 0.62);
    vec3 col = mix(bottom, top, smoothstep(0.1, 0.9, vUv.y));
    col = mix(col, vec3(1.0, 0.95, 0.8), uSurge * 0.5 * vUv.y);

    if (vUv.y < 0.55) {
      float stripe = fract((vUv.y - uTime * (0.04 + uSurge * 0.3)) * 16.0);
      float thickness = mix(0.6, 0.0, vUv.y / 0.55);
      if (stripe < thickness) discard;
    }
    gl_FragColor = vec4(col * (1.8 + uBands[0] * 0.6 + uSurge), 1.0); // >1 so it blooms; pulses with the kick
  }
`;function un(){let e=(0,W.useRef)(),t=(0,W.useMemo)(()=>({uTime:F.uTime,uSurge:F.uSurge,uBands:F.uBands}),[]);return A(()=>{e.current&&(e.current.position.z=L.playerPosition.z-420)}),(0,G.jsx)(`group`,{ref:e,position:[0,38,-420],children:(0,G.jsxs)(`mesh`,{scale:150,children:[(0,G.jsx)(`planeGeometry`,{args:[1,1]}),(0,G.jsx)(`shaderMaterial`,{vertexShader:cn,fragmentShader:ln,uniforms:t,transparent:!0,depthWrite:!1,fog:!1,toneMapped:!1})]})})}var dn=()=>qe(lt(e=>He(e))),fn=()=>He(qe.getState());function pn({style:e,side:t=1,color:n,altColor:r}){let i=(e,t=3.5,n={})=>(0,G.jsx)(`meshStandardMaterial`,{color:e,emissive:e,emissiveIntensity:t,toneMapped:!1,...n});return e===`blade`?(0,G.jsx)(`group`,{position:[t*.42,.02,.12],children:[0,1].map(e=>(0,G.jsxs)(`mesh`,{position:[t*(.12+e*.12),0,.1+e*.12],rotation:[0,t*(.7+e*.25),0],children:[(0,G.jsx)(`boxGeometry`,{args:[.03,.02,.55-e*.12]}),i(e?r:n,4)]},e))}):e===`jet`?(0,G.jsx)(mn,{side:t,color:n,altColor:r,glow:i}):e===`plume`?(0,G.jsx)(`group`,{position:[t*.45,.02,.1],children:[0,1,2,3].map(e=>(0,G.jsxs)(`mesh`,{position:[t*.08*e,0,.06*e],rotation:[0,t*(.2+e*.28),0],children:[(0,G.jsx)(`boxGeometry`,{args:[.07,.01,.42]}),i(e%2?r:n,2.5,{transparent:!0,opacity:.75})]},e))}):e===`halo`?(0,G.jsx)(hn,{color:n,glow:i}):null}function mn({side:e,color:t,altColor:n,glow:r}){let i=(0,W.useRef)();return A(e=>{if(!i.current)return;let t=e.clock.elapsedTime,n=.25+I.speedFactor*.35+I.surge*.6+Math.sin(t*40)*.05;i.current.scale.set(1,n,1),i.current.position.z=.22+n*.25}),(0,G.jsxs)(`group`,{position:[e*.18,-.08,.05],children:[(0,G.jsxs)(`mesh`,{rotation:[Math.PI/2,0,0],children:[(0,G.jsx)(`cylinderGeometry`,{args:[.06,.08,.3,8]}),(0,G.jsx)(`meshStandardMaterial`,{color:`#1a1030`,metalness:.8,roughness:.3})]}),(0,G.jsxs)(`mesh`,{ref:i,rotation:[Math.PI/2,0,0],children:[(0,G.jsx)(`coneGeometry`,{args:[.06,1,8,1,!0]}),r(n??t,5,{transparent:!0,opacity:.85,depthWrite:!1})]})]})}function hn({color:e,glow:t}){let n=(0,W.useRef)();return A((e,t)=>{n.current&&(n.current.rotation.z+=t*2)}),(0,G.jsxs)(`mesh`,{ref:n,position:[0,.48,.05],rotation:[Math.PI/2-.25,0,0],children:[(0,G.jsx)(`torusGeometry`,{args:[.2,.02,8,32]}),t(e,4)]})}function gn({ghost:e=!1,loadout:t,animate:n=!0}){let r=dn(),{skin:i,wings:a}=t??r,o=i.colors,s=(0,W.useRef)(),c=(0,W.useRef)(),l=(0,W.useRef)();A(t=>{if(!n)return;let r=t.clock.elapsedTime,i=R.getState().status===H.PLAYING,a=e?`RUN`:L.playerMode,o=.25,u=Math.sin(r*(i?16:5))*(i?.7:.35);i&&a===`GLIDE`?(o=-.05,u=Math.sin(r*3)*.05):i&&a===`SLIDE`?(o=1.2,u=0):i&&(a===`GRIND`||a===`WALLRUN`)?(o=.6,u*=.3):i&&a===`AIR`&&(u*=1.4),c.current&&(c.current.rotation.z=k.lerp(c.current.rotation.z,o+u,.35)),l.current&&(l.current.rotation.z=k.lerp(l.current.rotation.z,-o-u,.35)),s.current&&(s.current.position.y=Math.sin(r*6)*.04)});let u=(0,W.useMemo)(()=>{if(e){let e=e=>(0,G.jsx)(`meshBasicMaterial`,{color:e,transparent:!0,opacity:.28,depthWrite:!1,toneMapped:!1});return{dark:e(`#9fe8ff`),belly:e(`#9fe8ff`),crest:e(`#22f3ff`),cheek:e(`#22f3ff`),beak:e(`#22f3ff`),accent:e(`#ffffff`),eye:e(`#ffffff`)}}let t=(e,t=3)=>(0,G.jsx)(`meshStandardMaterial`,{color:e,emissive:e,emissiveIntensity:t,toneMapped:!1});return{dark:(0,G.jsx)(`meshStandardMaterial`,{color:o.body,emissive:o.glow,emissiveIntensity:i.metallic?.15:.35,metalness:i.metallic?1:.1,roughness:i.metallic?.12:.5,flatShading:!0}),belly:(0,G.jsx)(`meshStandardMaterial`,{color:o.belly,emissive:o.belly,emissiveIntensity:.25,flatShading:!0}),crest:t(o.crest,3),cheek:t(o.cheek,3),beak:t(o.beak,2),accent:t(o.accent,2.5),eye:(0,G.jsx)(`meshBasicMaterial`,{color:`#ffffff`,toneMapped:!1})}},[e,o,i.metallic]);return(0,G.jsxs)(`group`,{ref:s,scale:.9,children:[(0,G.jsxs)(`mesh`,{scale:[.85,.8,1.1],children:[(0,G.jsx)(`icosahedronGeometry`,{args:[.4,1]}),u.dark]}),(0,G.jsxs)(`mesh`,{position:[0,-.12,-.05],scale:[.7,.55,.9],children:[(0,G.jsx)(`icosahedronGeometry`,{args:[.36,1]}),u.belly]}),(0,G.jsxs)(`group`,{position:[0,.3,-.34],children:[(0,G.jsxs)(`mesh`,{children:[(0,G.jsx)(`icosahedronGeometry`,{args:[.24,1]}),u.dark]}),(0,G.jsxs)(`mesh`,{position:[0,.27,.05],rotation:[.45,0,0],children:[(0,G.jsx)(`coneGeometry`,{args:[.09,.32,5]}),u.crest]}),[-1,1].map(e=>(0,G.jsxs)(`mesh`,{position:[e*.19,-.03,-.04],scale:[.5,.7,.7],children:[(0,G.jsx)(`sphereGeometry`,{args:[.07,8,8]}),u.cheek]},e)),[-1,1].map(e=>(0,G.jsxs)(`mesh`,{position:[e*.12,.06,-.17],children:[(0,G.jsx)(`sphereGeometry`,{args:[.04,8,8]}),u.eye]},`e${e}`)),(0,G.jsxs)(`mesh`,{position:[0,-.02,-.29],rotation:[-Math.PI/2,0,0],children:[(0,G.jsx)(`coneGeometry`,{args:[.06,.18,4]}),u.beak]}),!e&&a.style===`halo`&&(0,G.jsx)(pn,{style:`halo`,color:o.accent})]}),[-1,1].map(t=>(0,G.jsxs)(`group`,{ref:t<0?c:l,position:[t*.3,.08,0],children:[(0,G.jsxs)(`mesh`,{position:[t*.25,0,.05],scale:[1,.18,.7],children:[(0,G.jsx)(`boxGeometry`,{args:[.5,.25,.5]}),u.dark]}),(0,G.jsxs)(`mesh`,{position:[t*.5,0,.05],scale:[.04,.04,.35],children:[(0,G.jsx)(`boxGeometry`,{args:[1,1,1]}),u.accent]}),!e&&a.style!==`halo`&&a.style!==`standard`&&(0,G.jsx)(pn,{style:a.style,side:t,color:o.accent,altColor:o.crest})]},t)),(0,G.jsxs)(`mesh`,{position:[0,.08,.5],rotation:[.35,0,0],children:[(0,G.jsx)(`boxGeometry`,{args:[.18,.05,.45]}),u.accent]}),(0,G.jsxs)(`mesh`,{position:[0,-.14,.36],children:[(0,G.jsx)(`sphereGeometry`,{args:[.08,8,8]}),u.cheek]})]})}function _n(){let e=R(e=>e.course),t=R(e=>e.raceGhost),n=R(e=>e.status),r=Ne(t=>e?t.ghosts[e.boardId]:null),i=(0,W.useRef)(),a=(0,W.useMemo)(()=>({i:0}),[r]),o=(0,W.useMemo)(()=>({x:0,y:0,z:0,mode:`RUN`}),[]),s=!!r?.data&&t!==`off`&&e?.mode===Ye.DAILY&&n!==`START`;return A(()=>{if(!i.current)return;if(!s){i.current.visible=!1,L.ghostLead=null;return}let e=he(r.data,L.gameTime,a,o);i.current.visible=e,e?(i.current.position.set(o.x,o.y,o.z),L.ghostLead=o.z-L.playerPosition.z):L.ghostLead=null}),s?(0,G.jsxs)(`group`,{ref:i,visible:!1,children:[(0,G.jsx)(`group`,{position:[0,.35,0],children:(0,G.jsx)(gn,{ghost:!0})}),(0,G.jsx)(le,{center:!0,position:[0,1.55,0],zIndexRange:[10,0],wrapperClass:`nv-ghost-tag-wrap`,children:(0,G.jsx)(`span`,{className:`nv-ghost-tag`,children:r.source===`top`?`#1 ${r.name}`:`Your best`})})]}):null}var vn=.02,yn=.15,bn=.25,xn=.3,Sn=16,Cn=new Map,wn=new Map,Tn=new Map,En={addSolid(e,t,{standable:n=!0}={}){return Cn.set(e,{box:t,standable:n}),()=>Cn.delete(e)},addRamp(e,{x:t,w:n,z0:r,length:i,rise:a}){return wn.set(e,{xMin:t-n/2,xMax:t+n/2,z0:r,z1:r-i,rise:a,slope:a/i}),()=>wn.delete(e)},addSensor(e,t){return Tn.set(e,t),()=>Tn.delete(e)},get size(){return{solids:Cn.size,ramps:wn.size,sensors:Tn.size}},clear(){Cn.clear(),wn.clear(),Tn.clear()}},Dn=(e,t,n,r,i,a)=>new s(new D(e-r/2,t-i/2,n-a/2),new D(e+r/2,t+i/2,n+a/2));function On(e,t,n){return{pos:new D(e,t,n),vel:new D,grounded:!0,groundSlope:0,landedVy:0,blocked:!1,inside:new Set}}var q=new s,kn=new s,An=new s,jn=new Set;function Mn(e,t,{radius:n,height:r,footOffset:i}){let a=t.y-i;return e.min.set(t.x-n,a,t.z-n),e.max.set(t.x+n,a+r,t.z+n),e}function Nn(e,t,n,r){let{pos:i,vel:a}=e,o=Math.hypot(a.x,a.y,a.z)*t,s=Math.min(Sn,Math.max(1,Math.ceil(o/xn))),c=t/s,l=e.grounded;e.grounded=!1,e.groundSlope=0,e.blocked=!1,jn.clear();for(let t=0;t<s;t++){let t=i.y-n.footOffset;Mn(kn,i,n),a.y+=r*c,i.addScaledVector(a,c),Fn(e,n,Pn(e,t,n,l)),l=e.grounded,kn.union(Mn(q,i,n)),In(e)}for(let t of e.inside)jn.has(t)||e.inside.delete(t);return e}function Pn(e,t,n,r){let{pos:i,vel:a}=e,o=i.y-n.footOffset,s=-1/0,c=0,l=null,u=e=>o<=e+vn&&t>=e-.3&&(a.y<=0||o<e);for(let e of Cn.values()){if(!e.standable)continue;let t=e.box;if(i.x<t.min.x-yn||i.x>t.max.x+yn||i.z<t.min.z-bn||i.z>t.max.z+bn)continue;let n=t.max.y;n>s&&u(n)&&(s=n,c=0,l=e)}for(let e of wn.values()){if(i.x<e.xMin-yn||i.x>e.xMax+yn||i.z>e.z0||i.z<e.z1)continue;let t=(e.z0-i.z)*e.slope;t>s&&u(t)&&(s=t,c=e.slope,l=e)}return s===-1/0?null:(i.y=s+n.footOffset,a.y<0&&(r||(e.landedVy=a.y),a.y=0),e.grounded=!0,e.groundSlope=c,l)}function Fn(e,t,n){let{pos:r,vel:i}=e;for(let a of Cn.values()){if(a===n)continue;let o=a.box;if(Mn(q,r,t),!q.intersectsBox(o)||a.standable&&q.min.y>=o.max.y-.3)continue;let s=Math.min(q.max.x-o.min.x,o.max.x-q.min.x),c=Math.min(q.max.y-o.min.y,o.max.y-q.min.y),l=Math.min(q.max.z-o.min.z,o.max.z-q.min.z);s<=c&&s<=l?(r.x+=r.x<(o.min.x+o.max.x)/2?-s:s,i.x=0):l<=c?(r.z+=r.z>(o.min.z+o.max.z)/2?l:-l,e.blocked=!0):r.y<(o.min.y+o.max.y)/2?(r.y-=c,i.y=Math.min(i.y,0)):(r.y+=c,i.y<0&&(i.y=0),e.grounded=!0)}}function In(e){for(let[t,n]of Tn){let r=n.getBox?n.getBox(An):n.box;r&&kn.intersectsBox(r)&&(jn.add(t),!e.inside.has(t)&&(e.inside.add(t),n.onEnter()))}}var Ln=Math.floor(N.length/2),Rn=Re-Ke/2-B-.05,zn={radius:B,height:B+Ce+De,footOffset:B},Bn={radius:B,height:B*2,footOffset:B},Vn=e=>N.reduce((t,n,r)=>Math.abs(n-e)<Math.abs(N[t]-e)?r:t,0);function Hn(){let e=(0,W.useRef)(),t=(0,W.useRef)(),n=(0,W.useRef)(null),r=(0,W.useRef)(Ln),i=(0,W.useRef)({mode:z.RUN,lastGrounded:0,lastJumpTime:-10,jumpsUsed:0,jumpCutArmed:!1,slideTimer:0,wallId:null,wallSide:0,wallTimer:0,railId:null,ignoreRailsUntil:0,ignoreWallsUntil:0,kickX:0,momentum:1,invulnUntil:0,flip:0,airVy:0,slamming:!1});return A((a,o)=>{let s=n.current??=On(0,B,0),c=R.getState();if(c.status!==H.PLAYING)return;let l=Math.min(o,.05),u=i.current;L.gameTime+=l;let d=L.gameTime,f=s.pos,p=s.vel,m=c.steeringMode===Ee.LANES,h=we(c.course?.difficulty??c.difficulty),g=je*h.jumpWindow,_=pe*h.jumpWindow,v=18*h.speedScale,ee=Le*h.wallRunTime,y=()=>[f.x,f.y,f.z],b=(e,t)=>ke.emit(e,t);if(f.y<-10){b(U.FALL),c.endGame(Ue.FALL);return}let te=performance.now()/1e3,ne=u.lastFrameReal??te;u.lastFrameReal=te,P.jumpPressed&&te-P.jumpPressTime>g&&P.jumpPressTime<ne&&(P.jumpPressed=!1);let x=P.jumpPressed,re=()=>{P.jumpPressed=!1,x=!1},S=0;P.laneShift!==0&&(S=Math.sign(P.laneShift),P.laneShift-=S);let ie=+!!P.right-!!P.left,C=s.grounded&&u.mode!==z.GRIND&&d-u.lastJumpTime>.12;C&&(u.lastGrounded=d,u.jumpsUsed=0);let w=d-u.lastGrounded<=_&&u.jumpsUsed===0,T=u.mode,E=p.y,D=1,O=()=>{re(),E=Ae*h.jumpScale,u.jumpsUsed=1,u.lastJumpTime=d,u.jumpCutArmed=!0,T=z.AIR,b(U.JUMP,{position:y()})},ae=(e=.25)=>{u.railId&&b(U.GRIND_END),u.railId=null,u.ignoreRailsUntil=d+e},oe=()=>{u.wallId=null,u.ignoreWallsUntil=d+.3};if(L.hitQueue.length){let e=L.hitQueue.splice(0);if(c.boosting)e.forEach(e=>b(U.SMASH,{position:e.position??y(),kind:e.kind}));else if(d>=u.invulnUntil){u.invulnUntil=d+Qe,u.momentum=me;let t=c.takeHit();if(b(U.HIT,{position:e[0].position??y(),hearts:R.getState().hearts}),t)return;T===z.GRIND&&ae(.6),T===z.WALLRUN&&oe(),(T===z.GRIND||T===z.WALLRUN||T===z.GLIDE)&&(T=z.AIR),E=Math.max(E,5)}}if(u.momentum=Math.min(1,u.momentum+Se*l),L.invulnerable=d<u.invulnUntil||c.boosting,T===z.GRIND){let e=L.rails.get(u.railId);x?(O(),ae()):!e||f.z<e.z1?(T=z.AIR,E=3,ae()):m&&S||!m&&ie?(m&&(r.current=k.clamp(r.current+S,0,N.length-1)),S=0,T=z.AIR,E=5,ae(.35)):(f.x=e.x,f.y=e.y+B+.02,E=0,D=0)}else if(T===z.WALLRUN){let e=L.walls.get(u.wallId);u.wallTimer-=l;let t=m?S===-u.wallSide:ie===-u.wallSide;if(x)re(),E=Ve*h.jumpScale,u.jumpsUsed=1,u.lastJumpTime=d,u.jumpCutArmed=!0,m?r.current=Ln:u.kickX=-u.wallSide*9,T=z.AIR,oe(),b(U.WALL_JUMP,{position:y(),side:u.wallSide});else if(C)T=z.RUN,oe();else if(!e||f.z<e.z1||u.wallTimer<=0||t)t&&m&&(r.current=k.clamp(r.current+S,0,N.length-1)),S=0,T=z.AIR,oe();else{let e=1-u.wallTimer/ee;E=k.lerp(1.2,-1.8,e),D=0}}else if(T===z.SLIDE)u.slideTimer-=l,!C&&!w?T=z.AIR:x?O():u.slideTimer<=0&&(T=z.RUN);else{if(C&&T!==z.RUN?(u.slamming?b(U.SLAM_LAND,{position:y()}):b(U.LAND,{impact:Math.max(0,-u.airVy),position:y()}),u.slamming=!1,T=P.slideHeld?z.SLIDE:z.RUN,u.slideTimer=Me,T===z.SLIDE&&b(U.SLIDE)):!C&&T===z.RUN&&!w&&(T=z.AIR),x&&(C||w)?O():x&&!C&&u.jumpsUsed<2&&T!==z.RUN&&T!==z.SLIDE&&(re(),E=10*h.jumpScale,u.jumpsUsed=2,u.lastJumpTime=d,u.jumpCutArmed=!0,u.flip=1,T=z.AIR,b(U.DOUBLE_JUMP,{position:y()})),P.slidePressed&&(C&&T!==z.AIR?(T=z.SLIDE,u.slideTimer=Me,b(U.SLIDE)):C||(E=Math.min(E,-22),T===z.GLIDE&&(T=z.AIR),u.slamming||b(U.SLAM),u.slamming=!0)),T===z.AIR&&E<0&&P.jumpHeld&&d-u.lastJumpTime>.18&&(T=z.GLIDE),T===z.GLIDE&&!P.jumpHeld&&(T=z.AIR),(T===z.AIR||T===z.GLIDE)&&d>u.ignoreRailsUntil&&E<=3){let e=f.y-B;for(let[t,n]of L.rails)if(!(f.z>n.z0||f.z<n.z1)&&!(Math.abs(f.x-n.x)>.9)&&!(e<n.y-.3||e>n.y+1.6)){T=z.GRIND,u.railId=t,u.jumpsUsed=0,r.current=Vn(n.x),E=0,u.slamming=!1,b(U.GRIND_START,{position:[n.x,n.y,f.z]});break}}if((T===z.AIR||T===z.GLIDE)&&d>u.ignoreWallsUntil){for(let[e,t]of L.walls)if(!(f.z>t.z0||f.z<t.z1)&&!(Math.sign(f.x)!==t.side||Math.abs(f.x)<2.2)&&!(f.y<t.yMin||f.y>t.yMax)){T=z.WALLRUN,u.wallId=e,u.wallSide=t.side,u.wallTimer=ee,u.jumpsUsed=0,E=Math.max(E,1.2),u.slamming=!1,b(U.WALLRUN_START,{side:t.side});break}}P.jumpReleased&&u.jumpCutArmed&&(T===z.AIR&&E>0&&(E*=be),u.jumpCutArmed=!1),T===z.AIR?D=E>0?P.jumpHeld?h.riseHoldGravity:1:h.fallGravity:T===z.GLIDE&&(D=Te,E<-2.2&&(E=k.lerp(E,-ve,1-Math.exp(-l*8))))}P.slidePressed=!1,P.jumpReleased=!1;let A=v*c.speedMultiplier*u.momentum*(T===z.GRIND?xe:1),se=A*(c.boosting?fe:1);C&&(T===z.RUN||T===z.SLIDE)&&s.groundSlope>0&&(E=se*s.groundSlope);let j;T===z.GRIND?j=0:T===z.WALLRUN?j=(u.wallSide*Rn-f.x)*14:m?(S&&(r.current=k.clamp(r.current+S,0,N.length-1)),j=(N[r.current]-f.x)*14):(j=ie*13,(f.x<=-4.5&&j<0||f.x>=4.5&&j>0)&&(j=0)),j+=u.kickX,u.kickX*=Math.exp(-l*6),p.set(j,E,-se),Nn(s,l,T===z.SLIDE?Bn:zn,-30*h.gravityScale*D),e.current&&e.current.position.copy(f),(T===z.AIR||T===z.GLIDE)&&(u.airVy=s.grounded?s.landedVy:p.y),u.mode=T,L.playerPosition.set(f.x,f.y,f.z),L.speed=se,L.speedFactor=k.clamp((A/v-1)/(ye-1),0,1),L.playerMode=T,L.wallSide=T===z.WALLRUN?u.wallSide:0,c.setPlayerMode(T),c.advance(l,Math.max(0,-f.z));let M=t.current;if(M){let e=T===z.WALLRUN?u.wallSide*.5:-j*.035;if(M.rotation.z=k.lerp(M.rotation.z,e,.2),u.flip>0)u.flip=Math.max(0,u.flip-l/.35),M.rotation.x=-(1-u.flip)*Math.PI*2;else{let e=T===z.SLIDE?-.5:T===z.GLIDE?.15:E*.03;M.rotation.x=k.lerp(M.rotation.x%(Math.PI*2),e,.2)}let t=T===z.SLIDE?.55:1;M.scale.y=k.lerp(M.scale.y,t,.3),M.position.y=T===z.SLIDE?-.12:0,M.visible=!(d<u.invulnUntil&&Math.floor(d*14)%2==0)}}),(0,G.jsx)(`group`,{ref:e,name:`player`,position:[0,B,0],children:(0,G.jsxs)(`group`,{ref:t,children:[(0,G.jsx)(`group`,{position:[0,.35,0],children:(0,G.jsx)(gn,{})}),(0,G.jsx)(`pointLight`,{color:V.magenta,intensity:18,distance:9,decay:2,position:[0,.6,0]})]})})}function Un(e){let t=e>>>0,n=()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296};return n.range=(e,t)=>e+n()*(t-e),n.int=(e,t)=>Math.floor(e+n()*(t-e+1)),n.pick=e=>e[Math.floor(n()*e.length)],n.chance=e=>n()<e,n.shuffle=e=>{let t=[...e];for(let e=t.length-1;e>0;e--){let r=Math.floor(n()*(e+1));[t[e],t[r]]=[t[r],t[e]]}return t},n.weighted=e=>{let t=e.reduce((e,[,t])=>e+t,0),r=n()*t;for(let[t,n]of e)if((r-=n)<=0)return t;return e[e.length-1][0]},n}var Wn={[-1]:0,1:N.length-1},Gn=3.6;function Kn(e,t=_e[ge.HARD]){let n=Un(e),r=12,i=0,a=null;function o(){let e=Math.min(t.maxRamp,Math.max(0,-r/t.rampDistance)),o=i===0?`start`:qn(n,e,a,t),s=`seg${i}`,c=Jn(n,s,r,e,t);Xn[o](c);let l={id:s,type:o,z0:r,z1:c.z,pieces:c.pieces};return r=c.z,a=o,i++,l}return{next:o}}function qn(e,t,n,r){let i=r.longGapWeight,a=[[`runway`,3],[`gap`,2],[`ramp`,1.4*i],[`rail`,1.3*i],[`wallrun`,t>.05?1.3*i:0],[`islands`,t>.1?1.5:0]],o=e.weighted(a);return o===n&&o!==`runway`&&(o=e.weighted(a)),o}function Jn(e,t,n,r,i){let a=0,o={rng:e,d:r,t:i,maybeHazardRow(t){(i.hazardDensity>=1||e.chance(i.hazardDensity))&&Yn(o,t)},z:n,pieces:[],uid:e=>`${t}-${e}${a++}`,add(e){o.pieces.push({id:o.uid(e.kind),...e})},platform(e,t={}){let{x:n=0,y:r=0,w:i=10}=t,a=o.z;return o.add({kind:`platform`,x:n,y:r,w:i,z0:a,z1:a-e}),o.z-=e,a},gap(e){let t=o.z;return o.z-=e,t},pickup(e,t,n,r=`crystal`){o.add({kind:`pickup`,variant:r,position:[e,t,n]})},crystalLine(e,t,n,r,i=3){for(let a=0;a<r;a++)o.pickup(e,t,n-a*i)},crystalArc(t,n,r,i,a,s){for(let c=0;c<s;c++){let l=s===1?.5:c/(s-1),u=i+Math.sin(l*Math.PI)*a;o.pickup(t,u,n-l*r,c===Math.floor(s/2)&&e.chance(.4)?`prism`:`crystal`)}},hazardRows(t,n,r=15){let a=r/i.hazardDensity;for(let r=t-12;r>t-n+8;r-=a+e.range(-2,3))Yn(o,r)}};return o}function Yn(e,t){let{rng:n,d:r,t:i}=e,a=n.weighted([[`blocks`,3],[`pillars`,1+r*2],[`overhead`,1.5+r],[`laserSweep`,r>.12?1+r*2:0],[`laserGate`,r>.25?1+r*2:0]]),o=n.shuffle(N.map((e,t)=>t));if(a===`blocks`||a===`pillars`){let s=n.chance((.3+r*.4)*i.hazardDensity)?2:1,c=o.slice(0,s),l=o.slice(s);c.forEach(i=>{let o=a===`pillars`||n.chance(r*.3)?`pillar`:`block`;e.add({kind:`hazard`,variant:o,x:N[i],z:t})}),e.crystalLine(N[n.pick(l)],1,t+6,4)}else a===`overhead`?(e.add({kind:`hazard`,variant:`overhead`,x:0,z:t}),e.crystalLine(N[o[0]],.45,t+3,3,3)):e.add({kind:`hazard`,variant:a,x:0,z:t,phase:n.range(0,Math.PI*2),speed:(.8+r*.7)*i.laserSpeed})}var Xn={start(e){let t=e.platform(90);e.crystalLine(0,1,t-30,6),e.crystalLine(N[0],1,t-60,4)},runway(e){let t=e.rng.range(45,70),n=e.platform(t);e.hazardRows(n,t,16-e.d*4)},gap(e){let{rng:t,d:n,t:r}=e;e.platform(8);let i=(t.range(6,9)+n*6)*r.gapScale,a=e.gap(i);e.crystalArc(N[t.int(0,N.length-1)],a+2,i+4,1,2.2,6);let o=e.platform(30);n>.35&&e.maybeHazardRow(o-20)},ramp(e){let{rng:t,d:n,t:r}=e;e.platform(10);let i=e.z;e.add({kind:`ramp`,x:0,z0:i,length:12,rise:2.6,w:10}),e.z-=12,e.crystalLine(0,2.3,i-2,3,3.5);let a=(15+n*9)*r.gapScale,o=e.gap(a);e.crystalArc(0,o,a,3.8,2.5,7),e.pickup(N[t.chance(.5)?0:2],5.1,o-a*.5,`prism`),e.platform(30)},wallrun(e){let{rng:t,d:n,t:r}=e,i=n>.5&&t.chance(.5)?[-1,1]:[t.chance(.5)?-1:1],a=e.platform(16);e.crystalLine(N[Wn[i[0]]],1,a-3,3);let o=(28+n*8)*r.gapScale,s=e.gap(o);i.forEach(t=>{e.add({kind:`wall`,side:t,z0:s-1,z1:s-o+1,yMin:-1.5,yMax:4.5});for(let n=0;n<6;n++)e.pickup(t*(Re-1.1),2,s-3-n*((o-6)/5),n===3?`prism`:`crystal`)}),e.platform(30)},rail(e){let{rng:t,d:n,t:r}=e,i=t.int(0,N.length-1),a=N[i],o=e.platform(18),s=(24+n*10)*r.gapScale,c=e.gap(s),l=o-8,u=c-s-5;e.add({kind:`rail`,x:a,y:1.3,z0:l,z1:u}),e.crystalLine(a,2.3,l-2,Math.floor((l-u-4)/2.5),2.5),e.add({kind:`hazard`,variant:`block`,x:a,z:l+3});let d=e.platform(28);n>.3&&e.maybeHazardRow(d-18)},islands(e){let{rng:t,d:n,t:r}=e;e.platform(8);let i=3+ +(n>.5),a=t.int(0,N.length-1),o=0;for(let s=0;s<i;s++){e.gap((t.range(4,5.5)+n*1.5)*r.gapScale),a=Math.max(0,Math.min(N.length-1,a+t.pick([-1,0,1]))),o=Math.max(0,Math.min(1.4,o+t.pick([-.7,0,.7])));let i=e.platform(9,{x:N[a],y:o,w:Gn*r.islandWidth});e.crystalLine(N[a],o+1,i-2,2,4)}e.gap(4*r.gapScale),e.platform(26)}};function Zn(e,{standable:t=!0}={}){let n=(0,W.useId)();(0,W.useLayoutEffect)(()=>En.addSolid(n,e,{standable:t}),[n,e,t])}function Qn(e){let t=(0,W.useId)();(0,W.useLayoutEffect)(()=>En.addRamp(t,e),[t,e])}function $n(e,t,n){let r=(0,W.useId)(),i=(0,W.useRef)(n);i.current=n;let a=(0,W.useRef)(t);a.current=t,(0,W.useLayoutEffect)(()=>{if(!e)return;let t=typeof a.current==`function`?{getBox:e=>a.current(e),onEnter:()=>i.current()}:{box:a.current,onEnter:()=>i.current()};return En.addSensor(r,t)},[r,e])}var er=(e,t)=>new C({color:e,emissive:e,emissiveIntensity:t,toneMapped:!1,flatShading:!0}),tr={crystal:{geometry:new c(.32,0),material:er(V.cyan,3.5),color:V.cyan,radius:.65,points:10,meter:.08},prism:{geometry:new g(.45,0),material:er(V.magenta,4),color:V.magenta,radius:.85,points:50,meter:.3}},nr=.3,rr=(0,W.memo)(function({position:e,variant:t=`crystal`}){let n=tr[t]??tr.crystal,[r,i]=(0,W.useState)(`idle`),a=(0,W.useRef)(!1),o=(0,W.useRef)(),s=(0,W.useRef)(),c=(0,W.useRef)(0),l=e[2]*.37,u=(0,W.useCallback)(()=>{a.current||(a.current=!0,R.getState().collect(n.points,n.meter),ke.emit(U.PICKUP,{variant:t,position:e}),i(`burst`))},[n,t,e]),[d,f,p]=e,m=(0,W.useMemo)(()=>Dn(d,f,p,n.radius*2,n.radius*2,n.radius*2),[d,f,p,n.radius]);return $n(r===`idle`,m,u),A((e,n)=>{if(r===`idle`&&o.current)o.current.rotation.y+=n*2.5,o.current.rotation.x+=n*(t===`prism`?1.5:0),o.current.position.y=Math.sin(e.clock.elapsedTime*3+l)*.15;else if(r===`burst`&&s.current){c.current+=n;let e=Math.min(1,c.current/nr);s.current.scale.setScalar(1+e*2.5),s.current.material.opacity=1-e,e>=1&&i(`gone`)}}),r===`gone`?null:(0,G.jsx)(`group`,{position:e,children:r===`idle`?(0,G.jsx)(`mesh`,{ref:o,geometry:n.geometry,material:n.material}):(0,G.jsx)(ir,{ref:s,geometry:n.geometry,color:n.color})})});function ir({ref:e,geometry:t,color:n}){let r=(0,W.useMemo)(()=>{let e=new T({color:n,transparent:!0,opacity:1,depthWrite:!1,toneMapped:!1,wireframe:!0});return e.color.multiplyScalar(3),e},[n]);return(0,W.useEffect)(()=>()=>r.dispose(),[r]),(0,G.jsx)(`mesh`,{ref:e,geometry:t,material:r})}var ar=new h(1,1,1),or=new S(ar),sr=(e,t)=>{let n=new m({color:e,toneMapped:!1});return n.color.multiplyScalar(t),n},cr=new C({color:`#12052a`,roughness:.4,metalness:.6}),lr=new T({color:V.red,transparent:!0,opacity:.35,toneMapped:!1}),ur={block:sr(V.yellow,3),pillar:sr(V.red,3),overhead:sr(V.yellow,3)},dr=new T({color:V.red,toneMapped:!1});dr.color.multiplyScalar(6);var fr=new T({color:V.red,transparent:!0,opacity:.25,depthWrite:!1,toneMapped:!1}),pr=new T({color:`#4a1020`,transparent:!0,opacity:.4}),mr=new C({color:`#2a1550`,emissive:V.red,emissiveIntensity:.6,metalness:.7,roughness:.3}),hr={block:{size:[2.6,1,.8],bottom:0},pillar:{size:[2.6,3.6,.8],bottom:0},overhead:{size:[10,.6,.6],bottom:1.2}},gr=5,_r=.5;function vr(e,t){let[n,r]=(0,W.useState)(!1),i=(0,W.useRef)(!1),a=(0,W.useRef)(t);return a.current=t,[n,(0,W.useCallback)(()=>{i.current||(i.current=!0,L.hitQueue.push({kind:e,position:a.current()}),r(!0))},[e])]}var yr=(0,W.memo)(function({variant:e,x:t=0,z:n,phase:r=0,speed:i=1}){return e===`laserSweep`||e===`laserGate`?(0,G.jsx)(xr,{variant:e,z:n,phase:r,speed:i}):(0,G.jsx)(br,{variant:e,x:t,z:n})});function br({variant:e,x:t,z:n}){let{size:[r,i,a],bottom:o}=hr[e]??hr.block,s=o+i/2,[c,l]=vr(e,()=>[t,s,n]),u=(0,W.useMemo)(()=>Dn(t,s,n,r,i,a),[t,s,n,r,i,a]);$n(!c,u,l);let d=(0,W.useRef)(),f=(0,W.useRef)(1);return A((e,t)=>{!c||!d.current||f.current<=0||(f.current=Math.max(0,f.current-t/.35),d.current.scale.set(1+(1-f.current)*.3,f.current,1+(1-f.current)*.3),f.current===0&&(d.current.visible=!1))}),(0,G.jsxs)(`group`,{position:[t,0,n],children:[(0,G.jsx)(`group`,{ref:d,position:[0,s,0],children:(0,G.jsxs)(`group`,{scale:[r,i,a],children:[(0,G.jsx)(`mesh`,{geometry:ar,material:c?lr:cr}),(0,G.jsx)(`lineSegments`,{geometry:or,material:c?lr:ur[e]})]})}),e===`overhead`&&[-1,1].map(e=>(0,G.jsx)(`mesh`,{geometry:ar,material:cr,position:[e*(gr-.15),o/2,0],scale:[.3,o,.3]},e))]})}function xr({variant:e,z:t,phase:n,speed:r}){let i=e===`laserSweep`,a=(0,W.useRef)(),o=e=>i?{x:0,y:1.25+.95*Math.sin(e*2.2*r+n),z:t}:{x:Math.sin(e*1.6*r+n)*(gr-.8),y:1.2,z:t},s=i?[10,.08,.08]:[.08,2.4,.08],c=i?[10,.35,.35]:[.35,2.4,.35],l=[s[0]/2,s[1]/2+.04,_r/2],[u,d]=vr(e,()=>{let e=o(L.gameTime);return[e.x,e.y,e.z]});$n(!u,e=>{let t=o(L.gameTime);return e.min.set(t.x-l[0],t.y-l[1],t.z-l[2]),e.max.set(t.x+l[0],t.y+l[1],t.z+l[2]),e},d),A(()=>{if(!a.current)return;let e=o(L.gameTime);a.current.position.set(e.x,e.y,e.z)});let f=o(0);return(0,G.jsxs)(`group`,{children:[i?[-1,1].map(e=>(0,G.jsx)(`mesh`,{geometry:ar,material:mr,position:[e*(gr+.2),1.3,t],scale:[.4,2.6,.4]},e)):(0,G.jsx)(`mesh`,{geometry:ar,material:mr,position:[0,2.6,t],scale:[10.8,.25,.4]}),(0,G.jsxs)(`group`,{ref:a,position:[f.x,f.y,f.z],children:[(0,G.jsx)(`mesh`,{geometry:ar,material:u?pr:dr,scale:s}),!u&&(0,G.jsx)(`mesh`,{geometry:ar,material:fr,scale:c})]})]})}var Sr=(e,t=3)=>{let n=new m({color:e,toneMapped:!1});return n.color.multiplyScalar(t),n},J={box:new h(1,1,1),boxEdges:new S(new h(1,1,1)),plane:new re(1,1),underside:new ee(Math.SQRT1_2,1,4,1).rotateY(Math.PI/4).rotateX(Math.PI),rail:new te(.09,.09,1,8).rotateX(Math.PI/2),post:new te(.06,.06,1,6)};J.undersideEdges=new S(J.underside);var Y={platform:new C({color:`#150830`,roughness:.35,metalness:.7,flatShading:!0}),underside:new C({color:`#0b0420`,roughness:.8,flatShading:!0}),platformEdge:Sr(V.cyan,2.5),undersideEdge:Sr(V.violet,2),laneStripe:new C({color:V.magenta,emissive:V.magenta,emissiveIntensity:2.5,toneMapped:!1}),rampEdge:Sr(V.yellow,3),chevron:new C({color:V.yellow,emissive:V.yellow,emissiveIntensity:3,toneMapped:!1}),wall:new C({color:`#1a0838`,roughness:.2,metalness:.8,transparent:!0,opacity:.85}),wallEdge:Sr(V.magenta,3),wallStripe:new C({color:V.cyan,emissive:V.cyan,emissiveIntensity:3,toneMapped:!1}),rail:new C({color:V.yellow,emissive:V.yellow,emissiveIntensity:4,toneMapped:!1}),post:new C({color:`#2a1550`,roughness:.6,metalness:.5})},Cr=8,wr=6,Tr=(0,W.memo)(function({id:e,x:t,y:n,z0:r,z1:i}){let a=r-i;(0,W.useEffect)(()=>(L.rails.set(e,{x:t,y:n,z0:r,z1:i}),()=>{L.rails.delete(e)}),[e,t,n,r,i]);let o=(0,W.useMemo)(()=>{let e=[];for(let t=r-1;t>i;t-=Cr)e.push(t);return e},[r,i]);return(0,G.jsxs)(`group`,{children:[(0,G.jsx)(`mesh`,{geometry:J.rail,material:Y.rail,position:[t,n-.09,(r+i)/2],scale:[1,1,a]}),o.map(e=>(0,G.jsx)(`mesh`,{geometry:J.post,material:Y.post,position:[t,n-.09-wr/2,e],scale:[1,wr,1]},e))]})}),Er=`
  varying vec3 vWorld;
  #include <fog_pars_vertex>
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorld = worldPosition.xyz;
    vec4 mvPosition = viewMatrix * worldPosition;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`,Dr=`
  uniform float uTime;
  uniform float uSpeed;
  uniform float uSurge;
  uniform float uHit;
  uniform vec3 uBase;
  uniform vec3 uLine;
  uniform vec3 uAccent;
  uniform vec3 uSurgeColor;
  varying vec3 vWorld;
  #include <fog_pars_fragment>

  // 1.0 on a grid line, 0.0 between; width in pixels
  float gridLine(vec2 p, float width) {
    vec2 g = abs(fract(p - 0.5) - 0.5) / fwidth(p);
    return 1.0 - min(min(g.x, g.y) / width, 1.0);
  }

  void main() {
    vec2 p = vWorld.xz;
    float fine = gridLine(p, 1.0);
    float major = gridLine(vec2(p.x / 3.0 + 0.5, p.y / 6.0), 1.8);

    // Travelling pulses (toward the camera)
    float pulseSpeed = 8.0 + uSpeed * 18.0 + uSurge * 20.0;
    float pulse = pow(0.5 + 0.5 * sin(vWorld.z * 0.3 + uTime * pulseSpeed), 10.0);

    vec3 lineColor = mix(uLine, uSurgeColor, uSurge);
    vec3 accent = mix(uAccent, uSurgeColor, uSurge * 0.7);

    vec3 col = uBase;
    col += lineColor * fine * (0.35 + uSpeed * 0.6 + pulse * 1.8);
    col += accent * major * (1.6 + pulse * 2.5 + uSurge * 2.0);
    // soft glow between lines so the surface isn't flat black
    col += accent * 0.04 * (1.0 + uSurge);
    col = mix(col, vec3(2.4, 0.3, 0.45), uHit * 0.35 * max(fine, major));

    gl_FragColor = vec4(col, 1.0);
    #include <fog_fragment>
  }
`;function Or({base:e=`#0c0420`,line:t=`#7b2bff`,accent:n=`#ff2bd6`,surge:r=`#ffcf5a`}={}){return new O({uniforms:{...E.clone(oe.fog),uTime:F.uTime,uSpeed:F.uSpeed,uSurge:F.uSurge,uHit:F.uHit,uBase:{value:new _(e)},uLine:{value:new _(t)},uAccent:{value:new _(n)},uSurgeColor:{value:new _(r)}},vertexShader:Er,fragmentShader:Dr,fog:!0,toneMapped:!1})}var kr=Or(),Ar=Or({accent:`#ffd23f`,line:`#ff2bd6`}),jr=(0,W.memo)(function({x:e,y:t,z0:n,z1:r,w:i}){let a=n-r,o=(n+r)/2;return Zn((0,W.useMemo)(()=>Dn(e,t-We/2,o,i,We,a),[e,t,o,i,a])),(0,G.jsxs)(`group`,{position:[e,t-We/2,o],children:[(0,G.jsxs)(`group`,{scale:[i,We,a],children:[(0,G.jsx)(`mesh`,{geometry:J.box,material:Y.platform}),(0,G.jsx)(`lineSegments`,{geometry:J.boxEdges,material:Y.platformEdge})]}),(0,G.jsxs)(`group`,{position:[0,-We/2-1.6,0],scale:[i*.85,3.2,a*.85],children:[(0,G.jsx)(`mesh`,{geometry:J.underside,material:Y.underside}),(0,G.jsx)(`lineSegments`,{geometry:J.undersideEdges,material:Y.undersideEdge})]}),(0,G.jsx)(`mesh`,{geometry:J.plane,material:kr,position:[0,We/2+.005,0],"rotation-x":-Math.PI/2,scale:[i,a,1]})]})}),Mr=.5,Nr=(0,W.memo)(function({x:e,z0:t,length:n,rise:r,w:i}){let a=Math.atan2(r,n),o=Math.hypot(n,r),s=r/2-Mr/2*Math.cos(a),c=t-n/2-Mr/2*Math.sin(a);return Qn((0,W.useMemo)(()=>({x:e,w:i,z0:t,length:n,rise:r}),[e,i,t,n,r])),(0,G.jsxs)(`group`,{position:[e,s,c],rotation:[a,0,0],children:[(0,G.jsxs)(`group`,{scale:[i,Mr,o],children:[(0,G.jsx)(`mesh`,{geometry:J.box,material:Y.platform}),(0,G.jsx)(`lineSegments`,{geometry:J.boxEdges,material:Y.rampEdge})]}),(0,G.jsx)(`mesh`,{geometry:J.plane,material:Ar,position:[0,.255,0],"rotation-x":-Math.PI/2,scale:[i,o,1]}),[.25,.5,.75].map(e=>[-1,1].map(t=>(0,G.jsx)(`mesh`,{geometry:J.box,material:Y.chevron,position:[t*.6,.28,o/2-e*o],rotation:[0,t*.6,0],scale:[1.5,.03,.15]},`${e}${t}`)))]})}),Pr=(0,W.memo)(function({id:e,side:t,z0:n,z1:r,yMin:i,yMax:a}){let o=n-r,s=a-i,c=(i+a)/2,l=(n+r)/2;return Zn((0,W.useMemo)(()=>Dn(t*Re,c,l,Ke,s,o),[t,c,l,s,o]),{standable:!1}),(0,W.useEffect)(()=>(L.walls.set(e,{side:t,z0:n,z1:r,yMin:i,yMax:a}),()=>{L.walls.delete(e)}),[e,t,n,r,i,a]),(0,G.jsxs)(`group`,{position:[t*Re,c,l],children:[(0,G.jsxs)(`group`,{scale:[Ke,s,o],children:[(0,G.jsx)(`mesh`,{geometry:J.box,material:Y.wall}),(0,G.jsx)(`lineSegments`,{geometry:J.boxEdges,material:Y.wallEdge})]}),[-.25,.1,.45].map(e=>(0,G.jsx)(`mesh`,{geometry:J.box,material:Y.wallStripe,position:[-t*(Ke/2+.01),e*s,0],scale:[.02,.08,o-1]},e))]})}),Fr=(0,W.memo)(function({segment:e}){return e.pieces.map(e=>{switch(e.kind){case`platform`:return(0,G.jsx)(jr,{x:e.x,y:e.y,z0:e.z0,z1:e.z1,w:e.w},e.id);case`ramp`:return(0,G.jsx)(Nr,{x:e.x,z0:e.z0,length:e.length,rise:e.rise,w:e.w},e.id);case`wall`:return(0,G.jsx)(Pr,{id:e.id,side:e.side,z0:e.z0,z1:e.z1,yMin:e.yMin,yMax:e.yMax},e.id);case`rail`:return(0,G.jsx)(Tr,{id:e.id,x:e.x,y:e.y,z0:e.z0,z1:e.z1},e.id);case`hazard`:return(0,G.jsx)(yr,{variant:e.variant,x:e.x,z:e.z,phase:e.phase,speed:e.speed},e.id);case`pickup`:return(0,G.jsx)(rr,{variant:e.variant,position:e.position},e.id);default:return null}})});function Ir(){let e=(0,W.useRef)(null),t=(0,W.useRef)([]),n=(0,W.useRef)(``),r=(0,W.useCallback)(()=>{if(!e.current){let{course:t,difficulty:n}=R.getState(),r=t?.seed??Math.random()*2**31|0;e.current=Kn(r,we(t?.difficulty??n))}let n=L.playerPosition.z,r=t.current;for(;!r.length||r[r.length-1].z1>n-220;)r.push(e.current.next());for(;r.length&&r[0].z1>n+40;)r.shift();return r.filter(e=>e.z0>n-220)},[]),[i,a]=(0,W.useState)(()=>{let e=r();return n.current=e.map(e=>e.id).join(),e});return A(()=>{let e=r(),t=e.map(e=>e.id).join();t!==n.current&&(n.current=t,a(e))}),i.map(e=>(0,G.jsx)(Fr,{segment:e},e.id))}var Lr=()=>{},X={emit:Lr};function Rr(e){return X.emit=e,()=>{X.emit===e&&(X.emit=Lr)}}var Z=new _,zr=new _,Br=new D,Vr={high:2400,low:800},Hr=`
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aAlpha;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (420.0 / max(0.1, -mv.z));
    vColor = aColor;
    vAlpha = aAlpha;
  }
`,Ur=`
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5 || vAlpha <= 0.0) discard;
    float core = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor * (0.6 + core), core * core * vAlpha);
  }
`,Q=(e,t)=>e+Math.random()*(t-e),Wr=(e,t)=>Array.isArray(e)?e:e==null?t:[e,e];function Gr(e){let t=new x,n=(n,i)=>{let a=new r(new Float32Array(e*i),i);return a.setUsage(o),t.setAttribute(n,a),a};return{geometry:t,sim:{count:e,cursor:0,position:n(`position`,3),color:n(`aColor`,3),size:n(`aSize`,1),alpha:n(`aAlpha`,1),velocity:new Float32Array(e*3),life:new Float32Array(e),maxLife:new Float32Array(e),baseSize:new Float32Array(e),gravity:new Float32Array(e),drag:new Float32Array(e),alive:0}}}function Kr(e,t){let{position:n,count:r=10,color:i=`#ffffff`,colorB:a,intensity:o=2.5,shape:s=`sphere`,direction:c,spread:l=.5,velocity:u,gravity:d=0,drag:f=2}=t,p=Wr(t.speed,[1,4]),m=Wr(t.life,[.4,.9]),h=Wr(t.size,[.12,.3]),[g,_,v]=n;Z.set(i),a&&zr.set(a);let ee=e.position.array,y=e.color.array;for(let t=0;t<r;t++){let t=e.cursor;e.cursor=(e.cursor+1)%e.count;let n=t*3;if(s===`ring`){let e=Math.random()*Math.PI*2;Br.set(Math.cos(e),Math.sin(e),Q(-.15,.15))}else s===`cone`&&c?Br.set(c[0]+Q(-l,l),c[1]+Q(-l,l),c[2]+Q(-l,l)):Br.set(Q(-1,1),Q(-1,1),Q(-1,1));Br.normalize().multiplyScalar(Q(p[0],p[1])),u&&Br.add({x:u[0],y:u[1],z:u[2]}),ee[n]=g,ee[n+1]=_,ee[n+2]=v,e.velocity[n]=Br.x,e.velocity[n+1]=Br.y,e.velocity[n+2]=Br.z;let r=a?Math.random():0;y[n]=(Z.r+((a?zr.r:Z.r)-Z.r)*r)*o,y[n+1]=(Z.g+((a?zr.g:Z.g)-Z.g)*r)*o,y[n+2]=(Z.b+((a?zr.b:Z.b)-Z.b)*r)*o;let i=Q(m[0],m[1]);e.life[t]=i,e.maxLife[t]=i,e.baseSize[t]=Q(h[0],h[1]),e.gravity[t]=d,e.drag[t]=f}e.color.needsUpdate=!0,e.alive=e.count}function qr(){let e=Vr[_t()]??Vr.high,{geometry:t,sim:n}=(0,W.useMemo)(()=>Gr(e),[e]),r=(0,W.useMemo)(()=>new O({uniforms:{uPixelRatio:{value:1}},vertexShader:Hr,fragmentShader:Ur,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),[]);return(0,W.useEffect)(()=>Rr(e=>Kr(n,e)),[n]),(0,W.useEffect)(()=>()=>t.dispose(),[t]),(0,W.useEffect)(()=>()=>r.dispose(),[r]),A((e,t)=>{if(r.uniforms.uPixelRatio.value=e.gl.getPixelRatio(),R.getState().status===H.PAUSED||n.alive===0)return;let i=Math.min(t,.05),a=n.position.array,o=n.alpha.array,s=n.size.array,c=0;for(let e=0;e<n.count;e++){if(n.life[e]<=0){o[e]!==0&&(o[e]=0,s[e]=0);continue}c++;let t=e*3;n.life[e]-=i;let r=Math.exp(-n.drag[e]*i);n.velocity[t]*=r,n.velocity[t+1]=n.velocity[t+1]*r+n.gravity[e]*i,n.velocity[t+2]*=r,a[t]+=n.velocity[t]*i,a[t+1]+=n.velocity[t+1]*i,a[t+2]+=n.velocity[t+2]*i;let l=Math.max(0,n.life[e]/n.maxLife[e]);o[e]=l*l,s[e]=n.baseSize[e]*(.35+.65*l)}n.alive=c,n.position.needsUpdate=!0,n.alpha.needsUpdate=!0,n.size.needsUpdate=!0}),(0,G.jsx)(`points`,{geometry:t,material:r,frustumCulled:!1})}var Jr=`
  attribute float aT;
  attribute float aSide;
  varying float vT;
  varying float vSide;
  void main() {
    vT = aT;
    vSide = aSide;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,Yr=`
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uSurgeA;
  uniform vec3 uSurgeB;
  uniform float uIntensity;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uSpeed;
  uniform float uSurge;
  varying float vT;
  varying float vSide;
  void main() {
    float edge = 1.0 - pow(abs(vSide), 2.2);
    float fade = pow(1.0 - vT, 1.6);
    vec3 col = mix(mix(uColorA, uColorB, vT), mix(uSurgeA, uSurgeB, vT), uSurge);
    float flicker = 0.88 + 0.12 * sin(uTime * 45.0 - vT * 32.0);
    float energy = uIntensity * (1.1 + uSpeed * 2.4 + uSurge * 3.2) * flicker;
    float a = fade * edge * uOpacity;
    if (a <= 0.002) discard;
    gl_FragColor = vec4(col * energy, a);
  }
`,Xr=1/60,Zr=8;function Qr({getAnchor:e,getOpacity:t=()=>1,segments:n=26,width:i=.4,colorA:a=`#ff2bd6`,colorB:s=`#7b2bff`,surgeA:c=`#ffffff`,surgeB:l=`#ffcf5a`,intensity:u=1}){let d=(0,W.useRef)(new D),f=(0,W.useRef)(Array.from({length:n},()=>new D)),p=(0,W.useRef)(0),m=(0,W.useRef)(!1),h=(0,W.useMemo)(()=>({tan:new D,toCam:new D,side:new D}),[]),g=(0,W.useMemo)(()=>{let e=new x,t=n*2,i=new r(new Float32Array(t*3),3);i.setUsage(o);let a=new Float32Array(t),s=new Float32Array(t);for(let e=0;e<n;e++)a[e*2]=a[e*2+1]=e/(n-1),s[e*2]=-1,s[e*2+1]=1;let c=[];for(let e=0;e<n-1;e++){let t=e*2;c.push(t,t+1,t+2,t+1,t+3,t+2)}return e.setAttribute(`position`,i),e.setAttribute(`aT`,new r(a,1)),e.setAttribute(`aSide`,new r(s,1)),e.setIndex(c),e},[n]),v=(0,W.useMemo)(()=>new O({uniforms:{uColorA:{value:new _(a)},uColorB:{value:new _(s)},uSurgeA:{value:new _(c)},uSurgeB:{value:new _(l)},uIntensity:{value:u},uOpacity:{value:0},uTime:F.uTime,uSpeed:F.uSpeed,uSurge:F.uSurge},vertexShader:Jr,fragmentShader:Yr,transparent:!0,depthWrite:!1,side:2,blending:2,toneMapped:!1}),[a,s,c,l,u]);return(0,W.useEffect)(()=>()=>g.dispose(),[g]),(0,W.useEffect)(()=>()=>v.dispose(),[v]),A(({camera:n},r)=>{let a=f.current,o=e(d.current),s=o?t():0;if(v.uniforms.uOpacity.value=s,(!o||!m.current||d.current.distanceTo(a[0])>Zr)&&(a.forEach(e=>e.copy(d.current)),m.current=o,!o))return;for(p.current+=Math.min(r,.1);p.current>=Xr;){p.current-=Xr;for(let e=a.length-1;e>0;e--)a[e].copy(a[e-1])}if(a[0].copy(d.current),s<=.001)return;let c=g.attributes.position.array,{tan:l,toCam:u,side:_}=h;for(let e=0;e<a.length;e++){let t=a[Math.max(0,e-1)],r=a[Math.min(a.length-1,e+1)];l.subVectors(t,r),l.lengthSq()<1e-6&&l.set(0,0,-1),u.subVectors(n.position,a[e]),_.crossVectors(l,u).normalize();let o=(1-e/(a.length-1))**.7;_.multiplyScalar(i*o);let s=e*6;c[s]=a[e].x-_.x,c[s+1]=a[e].y-_.y,c[s+2]=a[e].z-_.z,c[s+3]=a[e].x+_.x,c[s+4]=a[e].y+_.y,c[s+5]=a[e].z+_.z}g.attributes.position.needsUpdate=!0}),(0,G.jsx)(`mesh`,{geometry:g,material:v,frustumCulled:!1})}var $r=()=>{let e=R.getState().status;return e===H.PLAYING||e===H.PAUSED},ei=()=>{let e=Ge.getState();return R.getState().status===H.START&&e.vaultOpen&&e.vaultTab===Ie.TRAIL},ti=(e,t)=>{let n=performance.now()/1e3*2.4+t;e.set(Math.sin(n)*1.6,.9+Math.sin(n*2)*.35,Math.sin(n)*Math.cos(n)*2.2)},ni=e=>{if(ei())return ti(e,0),!0;let t=L.playerPosition;return e.set(t.x,t.y+.42-(L.playerMode===`SLIDE`?.25:0),t.z+.55),$r()},ri=e=>t=>{if(ei())return ti(t,e*.35),t.y+=.25,!0;let n=L.playerPosition,r=L.playerMode===`GLIDE`?.95:.75;return t.set(n.x+e*r,n.y+.5,n.z+.15),$r()},ii=()=>{if(ei())return 1;let e=+(L.playerMode===`GLIDE`),t=k.clamp((I.speedFactor-.55)*2.2,0,1);return Math.max(e,t,I.surge)},ai=ri(-1),oi=ri(1);function si(){let e=_t(),{trail:t}=dn(),n=(0,W.useRef)(0),r=(0,W.useRef)(0);return A((t,i)=>{if(R.getState().status!==H.PLAYING)return;let a=Math.min(i,.05),o=L.playerPosition,s=e===`high`?1:.45,c=(25+I.speedFactor*90+I.surge*160)*s;n.current+=c*a;let l=Math.floor(n.current);if(l>0){n.current-=l;let e=I.surge>.5,[t,r]=fn().trail.sparks;X.emit({position:[o.x+k.randFloatSpread(.3),o.y+.4,o.z+.6],count:l,color:e?`#ffffff`:t,colorB:e?`#ffcf5a`:r,intensity:2+I.speedFactor*2+I.surge*2,speed:[.3,1.4],life:[.25,.6],size:[.06,.16],drag:3})}let u=L.playerMode;if(u===`GRIND`||u===`WALLRUN`){r.current+=120*s*a;let e=Math.floor(r.current);if(e>0){r.current-=e;let t=u===`WALLRUN`;X.emit({position:t?[o.x+L.wallSide*.45,o.y,o.z+.2]:[o.x,o.y-.45,o.z+.1],count:e,color:t?`#22f3ff`:`#ffd23f`,colorB:`#ffffff`,intensity:3.5,shape:`cone`,direction:t?[-L.wallSide*.4,.6,1]:[0,.8,1],spread:.6,speed:[3,8],life:[.2,.45],size:[.05,.1],gravity:-18,drag:1})}}}),(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)(Qr,{getAnchor:ni,width:.38*t.width,segments:e===`high`?30:18,colorA:t.ribbon[0],colorB:t.ribbon[1]}),[ai,oi].map((n,r)=>(0,G.jsx)(Qr,{getAnchor:n,getOpacity:ii,width:.09*t.width,segments:e===`high`?22:12,colorA:t.wingRibbon[0],colorB:t.wingRibbon[1]},r))]})}var ci=12,li=-80,ui=new ae,di=[new _(`#22f3ff`),new _(`#ff2bd6`),new _(`#ffffff`)];function fi(){let e=_t()===`high`?90:40,t=(0,W.useRef)(),n=(0,W.useRef)(),r=(0,W.useMemo)(()=>Array.from({length:e},()=>pi({},!0)),[e]),i=(0,W.useMemo)(()=>new h(1,1,1),[]),a=(0,W.useMemo)(()=>new T({color:new _(2.5,2.5,2.5),transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1}),[]);return(0,W.useEffect)(()=>()=>{i.dispose(),a.dispose()},[i,a]),(0,W.useEffect)(()=>{r.forEach((e,t)=>n.current.setColorAt(t,di[t%di.length])),n.current.instanceColor.needsUpdate=!0},[r]),A((e,i)=>{let o=mi(.35,1,I.speedFactor)*.5+I.surge*.9;if(a.opacity=Math.min(1,o),!t.current||(t.current.visible=o>.01,!t.current.visible))return;let s=L.playerPosition;t.current.position.set(s.x*.5,s.y,s.z);let c=Math.min(i,.05),l=L.speed*(1.2+I.surge*.8);r.forEach((e,t)=>{e.z+=l*e.speedMul*c,e.z>ci&&pi(e,!1),ui.position.set(Math.cos(e.angle)*e.radius,Math.sin(e.angle)*e.radius*.7+1.2,e.z),ui.scale.set(e.thickness,e.thickness,e.length*(1+I.surge)),ui.updateMatrix(),n.current.setMatrixAt(t,ui.matrix)}),n.current.instanceMatrix.needsUpdate=!0}),(0,G.jsx)(`group`,{ref:t,visible:!1,children:(0,G.jsx)(`instancedMesh`,{ref:n,args:[i,a,e],frustumCulled:!1})})}function pi(e,t){return e.angle=Math.random()*Math.PI*2,e.radius=3.5+Math.random()*7,e.z=t?li+Math.random()*92:li-Math.random()*15,e.length=3+Math.random()*7,e.thickness=.015+Math.random()*.025,e.speedMul=.7+Math.random()*.6,e}function mi(e,t,n){let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)}var hi=(e,t,n,r)=>e+(t-e)*(1-Math.exp(-n*r)),gi=new Float32Array(8),$=e=>[0,0,-L.speed*e];function _i(){return A((e,t)=>{let n=Math.min(t,.05),{status:r,boosting:i}=R.getState(),a=r===H.PLAYING,o=i&&a?1:0;if(I.surge=hi(I.surge,o,o>I.surge?6:1.8,n),I.speedFactor=hi(I.speedFactor,a||r===H.PAUSED?L.speedFactor:0,3,n),r!==H.PAUSED&&(I.trauma=Math.max(0,I.trauma-n*1.4),I.hit=Math.max(0,I.hit-n*2.5),I.pickup=Math.max(0,I.pickup-n*4),I.fovPunch=hi(I.fovPunch,0,4,n)),!Be.getBands(gi)){let t=e.clock.elapsedTime;for(let e=0;e<8;e++)gi[e]=.35+.3*Math.sin(t*(2+e*.7)+e)*Math.sin(t*.9+e*1.3)}F.uTime.value=e.clock.elapsedTime,F.uSpeed.value=I.speedFactor,F.uSurge.value=I.surge,F.uHit.value=I.hit;let s=F.uBands.value;for(let e=0;e<8;e++)s[e]=hi(s[e],gi[e],18,n)}),K(U.JUMP,({position:e})=>{X.emit({position:[e[0],e[1]-.4,e[2]],count:10,color:`#7b2bff`,colorB:`#22f3ff`,shape:`ring`,speed:[1.5,3],life:[.25,.45],size:[.08,.16],velocity:$(.5),drag:4})}),K(U.DOUBLE_JUMP,({position:e})=>{Je(2.5),X.emit({position:e,count:26,color:`#22f3ff`,colorB:`#ffffff`,intensity:3.5,shape:`ring`,speed:[3,5],life:[.3,.5],size:[.08,.18],velocity:$(.6),drag:3})}),K(U.WALL_JUMP,({position:e,side:t})=>{ze(.15),X.emit({position:[e[0]+t*.4,e[1],e[2]],count:22,color:`#ff2bd6`,colorB:`#22f3ff`,shape:`cone`,direction:[-t,.3,.3],spread:.7,speed:[3,7],life:[.3,.6],velocity:$(.5)})}),K(U.LAND,({impact:e,position:t})=>{e<6||(ze(Math.min(.25,e*.012)),X.emit({position:[t[0],t[1]-.4,t[2]],count:Math.min(30,Math.floor(e*1.6)),color:`#7b2bff`,colorB:`#ff2bd6`,shape:`ring`,speed:[2,4.5],life:[.25,.5],size:[.08,.2],velocity:$(.6),drag:4}))}),K(U.SLAM_LAND,({position:e})=>{ze(.45),Je(-4),X.emit({position:[e[0],e[1]-.4,e[2]],count:50,color:`#ff2bd6`,colorB:`#ffd23f`,intensity:3.5,shape:`ring`,speed:[5,10],life:[.3,.6],size:[.1,.25],velocity:$(.7),drag:3})}),K(U.GRIND_START,({position:e})=>{ze(.1),X.emit({position:e,count:24,color:`#ffd23f`,colorB:`#ffffff`,intensity:4,shape:`cone`,direction:[0,1,.6],spread:.9,speed:[3,7],life:[.2,.5],size:[.05,.12],gravity:-20})}),K(U.PICKUP,({variant:e,position:t})=>{let n=e===`prism`;I.pickup=1,X.emit({position:t,count:n?36:14,color:n?`#ff2bd6`:`#22f3ff`,colorB:`#ffffff`,intensity:n?4:3,speed:[2,n?6:4],life:[.25,.55],size:[.06,.16],velocity:$(.75),drag:3})}),K(U.HIT,({position:e})=>{I.hit=1,ze(.6),X.emit({position:e,count:44,color:`#ff3355`,colorB:`#ffd23f`,intensity:3.5,speed:[4,9],life:[.3,.7],size:[.08,.22],gravity:-12,velocity:$(.3)})}),K(U.SMASH,({position:e})=>{ze(.2),X.emit({position:e,count:34,color:`#ffcf5a`,colorB:`#ffffff`,intensity:4,speed:[6,12],life:[.3,.6],size:[.08,.2],gravity:-10,velocity:$(.5)})}),K(U.SURGE_START,()=>{ze(.45),Je(12);let e=L.playerPosition;X.emit({position:[e.x,e.y+.4,e.z],count:90,color:`#ffcf5a`,colorB:`#ff2bd6`,intensity:4.5,shape:`ring`,speed:[8,14],life:[.4,.8],size:[.1,.26],velocity:$(.8),drag:2.5})}),K(U.SPEED_UP,()=>Je(3)),null}function vi(){let e=R(e=>e.runId),t=R(e=>e.setVfxQuality),[n,r]=(0,W.useState)(()=>Math.min(1.5,window.devicePixelRatio));return(0,G.jsxs)(M,{className:`nv-game-canvas`,dpr:n,gl:{antialias:!1,powerPreference:`high-performance`,stencil:!1},camera:{fov:60,near:.1,far:800,position:[0,3.2,7.5]},children:[(0,G.jsx)(de,{onIncline:()=>r(Math.min(2,window.devicePixelRatio)),onDecline:()=>r(1),flipflops:3,onFallback:()=>{r(1),t(`low`)}}),(0,G.jsx)(`color`,{attach:`background`,args:[V.background]}),(0,G.jsx)(`fog`,{attach:`fog`,args:[V.fog,30,190]}),(0,G.jsx)(_i,{}),(0,G.jsx)(on,{}),(0,G.jsx)(un,{}),(0,G.jsx)(sn,{}),(0,G.jsx)(an,{}),(0,G.jsx)(Ut,{}),(0,G.jsxs)(`group`,{children:[(0,G.jsx)(Ir,{}),(0,G.jsx)(Hn,{})]},e),(0,G.jsx)(_n,{}),(0,G.jsx)(si,{}),(0,G.jsx)(qr,{}),(0,G.jsx)(fi,{}),(0,G.jsx)(bt,{}),(0,G.jsx)(zt,{}),(0,G.jsx)(xt,{})]})}function yi(){return(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)(vi,{}),(0,G.jsx)(nt,{containerStyles:{position:`absolute`,background:`#07020f`},barStyles:{background:`#ff2bd6`}})]})}export{yi as default};