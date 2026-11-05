import{i as e,t}from"./react-DB-4Zxce.js";import{t as n}from"./jsx-runtime-BtH0gOTJ.js";import{A as r,Er as i,O as a,Tt as o,U as s,Z as c,ar as l,ct as u,io as d,j as f,mr as p,no as m,or as h,pa as g,qa as _,ro as v,ta as y,tr as b,wr as x}from"./three.core-Dp-eO7LC.js";import{a as S,i as C,s as w,t as T}from"./react-three-fiber.esm-Dv5AUgWX.js";import{t as E}from"./extends-CvVTau-c.js";import{t as D}from"./constants-RKoBFUfa.js";import{n as O,t as k}from"./PerformanceMonitor-DR9KGI0J.js";import{n as A,t as j}from"./Instances-8tOCJKqE.js";import{a as ee,c as te,i as ne,n as M,o as N,r as re,s as ie}from"./skyward-explorer-CZaTWQnw.js";var ae=Object.defineProperty,oe=(e,t,n)=>t in e?ae(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,P=(e,t,n)=>(oe(e,typeof t==`symbol`?t:t+``,n),n),se=(()=>{let e={uniforms:{turbidity:{value:2},rayleigh:{value:1},mieCoefficient:{value:.005},mieDirectionalG:{value:.8},sunPosition:{value:new v},up:{value:new v(0,1,0)}},vertexShader:`
      uniform vec3 sunPosition;
      uniform float rayleigh;
      uniform float turbidity;
      uniform float mieCoefficient;
      uniform vec3 up;

      varying vec3 vWorldPosition;
      varying vec3 vSunDirection;
      varying float vSunfade;
      varying vec3 vBetaR;
      varying vec3 vBetaM;
      varying float vSunE;

      // constants for atmospheric scattering
      const float e = 2.71828182845904523536028747135266249775724709369995957;
      const float pi = 3.141592653589793238462643383279502884197169;

      // wavelength of used primaries, according to preetham
      const vec3 lambda = vec3( 680E-9, 550E-9, 450E-9 );
      // this pre-calcuation replaces older TotalRayleigh(vec3 lambda) function:
      // (8.0 * pow(pi, 3.0) * pow(pow(n, 2.0) - 1.0, 2.0) * (6.0 + 3.0 * pn)) / (3.0 * N * pow(lambda, vec3(4.0)) * (6.0 - 7.0 * pn))
      const vec3 totalRayleigh = vec3( 5.804542996261093E-6, 1.3562911419845635E-5, 3.0265902468824876E-5 );

      // mie stuff
      // K coefficient for the primaries
      const float v = 4.0;
      const vec3 K = vec3( 0.686, 0.678, 0.666 );
      // MieConst = pi * pow( ( 2.0 * pi ) / lambda, vec3( v - 2.0 ) ) * K
      const vec3 MieConst = vec3( 1.8399918514433978E14, 2.7798023919660528E14, 4.0790479543861094E14 );

      // earth shadow hack
      // cutoffAngle = pi / 1.95;
      const float cutoffAngle = 1.6110731556870734;
      const float steepness = 1.5;
      const float EE = 1000.0;

      float sunIntensity( float zenithAngleCos ) {
        zenithAngleCos = clamp( zenithAngleCos, -1.0, 1.0 );
        return EE * max( 0.0, 1.0 - pow( e, -( ( cutoffAngle - acos( zenithAngleCos ) ) / steepness ) ) );
      }

      vec3 totalMie( float T ) {
        float c = ( 0.2 * T ) * 10E-18;
        return 0.434 * c * MieConst;
      }

      void main() {

        vec4 worldPosition = modelMatrix * vec4( position, 1.0 );
        vWorldPosition = worldPosition.xyz;

        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        gl_Position.z = gl_Position.w; // set z to camera.far

        vSunDirection = normalize( sunPosition );

        vSunE = sunIntensity( dot( vSunDirection, up ) );

        vSunfade = 1.0 - clamp( 1.0 - exp( ( sunPosition.y / 450000.0 ) ), 0.0, 1.0 );

        float rayleighCoefficient = rayleigh - ( 1.0 * ( 1.0 - vSunfade ) );

      // extinction (absorbtion + out scattering)
      // rayleigh coefficients
        vBetaR = totalRayleigh * rayleighCoefficient;

      // mie coefficients
        vBetaM = totalMie( turbidity ) * mieCoefficient;

      }
    `,fragmentShader:`
      varying vec3 vWorldPosition;
      varying vec3 vSunDirection;
      varying float vSunfade;
      varying vec3 vBetaR;
      varying vec3 vBetaM;
      varying float vSunE;

      uniform float mieDirectionalG;
      uniform vec3 up;

      const vec3 cameraPos = vec3( 0.0, 0.0, 0.0 );

      // constants for atmospheric scattering
      const float pi = 3.141592653589793238462643383279502884197169;

      const float n = 1.0003; // refractive index of air
      const float N = 2.545E25; // number of molecules per unit volume for air at 288.15K and 1013mb (sea level -45 celsius)

      // optical length at zenith for molecules
      const float rayleighZenithLength = 8.4E3;
      const float mieZenithLength = 1.25E3;
      // 66 arc seconds -> degrees, and the cosine of that
      const float sunAngularDiameterCos = 0.999956676946448443553574619906976478926848692873900859324;

      // 3.0 / ( 16.0 * pi )
      const float THREE_OVER_SIXTEENPI = 0.05968310365946075;
      // 1.0 / ( 4.0 * pi )
      const float ONE_OVER_FOURPI = 0.07957747154594767;

      float rayleighPhase( float cosTheta ) {
        return THREE_OVER_SIXTEENPI * ( 1.0 + pow( cosTheta, 2.0 ) );
      }

      float hgPhase( float cosTheta, float g ) {
        float g2 = pow( g, 2.0 );
        float inverse = 1.0 / pow( 1.0 - 2.0 * g * cosTheta + g2, 1.5 );
        return ONE_OVER_FOURPI * ( ( 1.0 - g2 ) * inverse );
      }

      void main() {

        vec3 direction = normalize( vWorldPosition - cameraPos );

      // optical length
      // cutoff angle at 90 to avoid singularity in next formula.
        float zenithAngle = acos( max( 0.0, dot( up, direction ) ) );
        float inverse = 1.0 / ( cos( zenithAngle ) + 0.15 * pow( 93.885 - ( ( zenithAngle * 180.0 ) / pi ), -1.253 ) );
        float sR = rayleighZenithLength * inverse;
        float sM = mieZenithLength * inverse;

      // combined extinction factor
        vec3 Fex = exp( -( vBetaR * sR + vBetaM * sM ) );

      // in scattering
        float cosTheta = dot( direction, vSunDirection );

        float rPhase = rayleighPhase( cosTheta * 0.5 + 0.5 );
        vec3 betaRTheta = vBetaR * rPhase;

        float mPhase = hgPhase( cosTheta, mieDirectionalG );
        vec3 betaMTheta = vBetaM * mPhase;

        vec3 Lin = pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * ( 1.0 - Fex ), vec3( 1.5 ) );
        Lin *= mix( vec3( 1.0 ), pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * Fex, vec3( 1.0 / 2.0 ) ), clamp( pow( 1.0 - dot( up, vSunDirection ), 5.0 ), 0.0, 1.0 ) );

      // nightsky
        float theta = acos( direction.y ); // elevation --> y-axis, [-pi/2, pi/2]
        float phi = atan( direction.z, direction.x ); // azimuth --> x-axis [-pi/2, pi/2]
        vec2 uv = vec2( phi, theta ) / vec2( 2.0 * pi, pi ) + vec2( 0.5, 0.0 );
        vec3 L0 = vec3( 0.1 ) * Fex;

      // composition + solar disc
        float sundisk = smoothstep( sunAngularDiameterCos, sunAngularDiameterCos + 0.00002, cosTheta );
        L0 += ( vSunE * 19000.0 * Fex ) * sundisk;

        vec3 texColor = ( Lin + L0 ) * 0.04 + vec3( 0.0, 0.0003, 0.00075 );

        vec3 retColor = pow( texColor, vec3( 1.0 / ( 1.2 + ( 1.2 * vSunfade ) ) ) );

        gl_FragColor = vec4( retColor, 1.0 );

      #include <tonemapping_fragment>
      #include <${D>=154?`colorspace_fragment`:`encodings_fragment`}>

      }
    `},t=new y({name:`SkyShader`,fragmentShader:e.fragmentShader,vertexShader:e.vertexShader,uniforms:_.clone(e.uniforms),side:1,depthWrite:!1});class n extends l{constructor(){super(new a(1,1,1),t)}}return P(n,`SkyShader`,e),P(n,`material`,t),n})(),F=e(t());function ce(e,t,n=new v){let r=Math.PI*(e-.5),i=2*Math.PI*(t-.5);return n.x=Math.cos(i),n.y=Math.sin(r),n.z=Math.sin(i),n}var le=F.forwardRef(({inclination:e=.6,azimuth:t=.1,distance:n=1e3,mieCoefficient:r=.005,mieDirectionalG:i=.8,rayleigh:a=.5,turbidity:o=10,sunPosition:s=ce(e,t),...c},l)=>{let u=F.useMemo(()=>new v().setScalar(n),[n]),[d]=F.useState(()=>new se);return F.createElement(`primitive`,E({object:d,ref:l,"material-uniforms-mieCoefficient-value":r,"material-uniforms-mieDirectionalG-value":i,"material-uniforms-rayleigh-value":a,"material-uniforms-sunPosition-value":s,"material-uniforms-turbidity-value":o,scale:u},c))}),ue=class extends y{constructor(){super({uniforms:{time:{value:0},pixelRatio:{value:1}},vertexShader:`
        uniform float pixelRatio;
        uniform float time;
        attribute float size;  
        attribute float speed;  
        attribute float opacity;
        attribute vec3 noise;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vOpacity;

        void main() {
          vec4 modelPosition = modelMatrix * vec4(position, 1.0);
          modelPosition.y += sin(time * speed + modelPosition.x * noise.x * 100.0) * 0.2;
          modelPosition.z += cos(time * speed + modelPosition.x * noise.y * 100.0) * 0.2;
          modelPosition.x += cos(time * speed + modelPosition.x * noise.z * 100.0) * 0.2;
          vec4 viewPosition = viewMatrix * modelPosition;
          vec4 projectionPostion = projectionMatrix * viewPosition;
          gl_Position = projectionPostion;
          gl_PointSize = size * 25. * pixelRatio;
          gl_PointSize *= (1.0 / - viewPosition.z);
          vColor = color;
          vOpacity = opacity;
        }
      `,fragmentShader:`
        varying vec3 vColor;
        varying float vOpacity;
        void main() {
          float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
          float strength = 0.05 / distanceToCenter - 0.1;
          gl_FragColor = vec4(vColor, strength * vOpacity);
          #include <tonemapping_fragment>
          #include <${O>=154?`colorspace_fragment`:`encodings_fragment`}>
        }
      `})}get time(){return this.uniforms.time.value}set time(e){this.uniforms.time.value=e}get pixelRatio(){return this.uniforms.pixelRatio.value}set pixelRatio(e){this.uniforms.pixelRatio.value=e}},I=e=>e&&e.constructor===Float32Array,de=e=>[e.r,e.g,e.b],L=e=>e instanceof m||e instanceof v||e instanceof d,R=e=>Array.isArray(e)?e:L(e)?e.toArray():[e,e,e];function z(e,t,n){return F.useMemo(()=>{if(t!==void 0){if(I(t))return t;if(t instanceof s){let n=Array.from({length:e*3},()=>de(t)).flat();return Float32Array.from(n)}if(L(t)||Array.isArray(t)){let n=Array.from({length:e*3},()=>R(t)).flat();return Float32Array.from(n)}return Float32Array.from({length:e},()=>t)}return Float32Array.from({length:e},n)},[t])}var fe=F.forwardRef(({noise:e=1,count:t=100,speed:n=1,opacity:r=1,scale:i=1,size:a,color:o,children:c,...l},u)=>{F.useMemo(()=>C({SparklesImplMaterial:ue}),[]);let d=F.useRef(null),f=w(e=>e.viewport.dpr),p=R(i),m=F.useMemo(()=>Float32Array.from(Array.from({length:t},()=>p.map(b.randFloatSpread)).flat()),[t,...p]),h=z(t,a,Math.random),g=z(t,r),_=z(t,n),v=z(t*3,e),y=z(o===void 0?t*3:t,I(o)?o:new s(o),()=>1);return S(e=>{d.current&&d.current.material&&(d.current.material.time=e.clock.elapsedTime)}),F.useImperativeHandle(u,()=>d.current,[]),F.createElement(`points`,E({key:`particle-${t}-${JSON.stringify(i)}`},l,{ref:d}),F.createElement(`bufferGeometry`,null,F.createElement(`bufferAttribute`,{attach:`attributes-position`,args:[m,3]}),F.createElement(`bufferAttribute`,{attach:`attributes-size`,args:[h,1]}),F.createElement(`bufferAttribute`,{attach:`attributes-opacity`,args:[g,1]}),F.createElement(`bufferAttribute`,{attach:`attributes-speed`,args:[_,1]}),F.createElement(`bufferAttribute`,{attach:`attributes-color`,args:[y,3]}),F.createElement(`bufferAttribute`,{attach:`attributes-noise`,args:[v,3]})),c||F.createElement(`sparklesImplMaterial`,{transparent:!0,pixelRatio:f,depthWrite:!1}))}),B=n(),pe=28;function me({id:e,position:t,color:n,life:i=.9,onDone:a}){let o=(0,F.useRef)(),s=(0,F.useRef)(0),c=(0,F.useRef)(!1),{geometry:l,velocities:u}=(0,F.useMemo)(()=>{let e=new f;e.setAttribute(`position`,new r(new Float32Array(84),3));let t=new Float32Array(84);for(let e=0;e<pe;e++){let n=Math.random()*2-1,r=Math.random()*Math.PI*2,i=Math.sqrt(1-n*n),a=2.5+Math.random()*2.5;t[e*3]=Math.cos(r)*i*a,t[e*3+1]=(Math.abs(n)+.6)*a,t[e*3+2]=Math.sin(r)*i*a}return{geometry:e,velocities:t}},[]);return(0,F.useEffect)(()=>()=>l.dispose(),[l]),S((t,n)=>{if(c.current||!o.current)return;s.current+=Math.min(n,.1);let r=s.current,d=l.attributes.position.array;for(let e=0;e<pe;e++)d[e*3]=u[e*3]*r,d[e*3+1]=u[e*3+1]*r-4.5*r*r,d[e*3+2]=u[e*3+2]*r;l.attributes.position.needsUpdate=!0;let f=r/i;o.current.material.opacity=Math.max(0,1-f*f),o.current.material.size=.22*(1-f*.6),r>=i&&(c.current=!0,a?.(e))}),(0,B.jsx)(`points`,{ref:o,position:t,geometry:l,frustumCulled:!1,children:(0,B.jsx)(`pointsMaterial`,{color:n,size:.22,transparent:!0,opacity:1,blending:2,depthWrite:!1,sizeAttenuation:!0})})}var he=(0,F.memo)(me),ge=new i(1,0),_e=new g(1,12,8),ve=.18,ye=1.6,be=.9,xe=3,V=new x;function Se({color:e,crystals:t,collectedRef:n}){let r=(0,F.useRef)(),i=(0,F.useRef)(),a=(0,F.useRef)(),o=(0,F.useMemo)(()=>({gem:new p({color:e,emissive:e,emissiveIntensity:1.1,roughness:.15,metalness:.1,flatShading:!0,transparent:!0,opacity:.92}),shard:new p({color:e,emissive:e,emissiveIntensity:1.3,flatShading:!0}),halo:new h({color:e,transparent:!0,opacity:.22,blending:2,depthWrite:!1,fog:!1})}),[e]);return S(({clock:e})=>{if(!r.current)return;let s=e.elapsedTime,c=performance.now()/1e3;for(let e=0;e<t.length;e++){let o=t[e],l=s+o.phase,u=n.current.get(o.id),d=u===void 0?0:c-u,f=u===void 0?1:Math.max(0,1-d*xe),p=b.smoothstep(f,0,1),[m,h,g]=o.position,_=h+Math.sin(l*ye)*ve+(1-f)*1.2,v=l*be+d*10;V.position.set(m,_,g),V.rotation.set(0,v,Math.sin(l*.7)*.12),V.scale.set(.32*p,.62*p,.32*p),V.updateMatrix(),r.current.setMatrixAt(e,V.matrix),V.position.set(m+Math.cos(v)*.42*p,_-.25*p,g-Math.sin(v)*.42*p),V.rotation.set(0,v,.5),V.scale.set(.1*p,.2*p,.1*p),V.updateMatrix(),i.current.setMatrixAt(e,V.matrix),V.position.set(m,_,g),V.rotation.set(0,0,0),V.scale.setScalar(.75*(1+Math.sin(l*2.4)*.12)*p),V.updateMatrix(),a.current.setMatrixAt(e,V.matrix)}r.current.instanceMatrix.needsUpdate=!0,i.current.instanceMatrix.needsUpdate=!0,a.current.instanceMatrix.needsUpdate=!0,o.halo.opacity=.22+Math.sin(s*2.4)*.06}),(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(`instancedMesh`,{ref:r,args:[ge,o.gem,t.length],castShadow:!0,frustumCulled:!1}),(0,B.jsx)(`instancedMesh`,{ref:i,args:[ge,o.shard,t.length],frustumCulled:!1}),(0,B.jsx)(`instancedMesh`,{ref:a,args:[_e,o.halo,t.length],frustumCulled:!1,renderOrder:1})]})}function Ce({crystals:e,collectedRef:t}){return(0,F.useMemo)(()=>{let t=new Map;for(let n of e)t.has(n.color)||t.set(n.color,[]),t.get(n.color).push(n);return[...t]},[e]).map(([e,n])=>(0,B.jsx)(Se,{color:e,crystals:n,collectedRef:t},e))}var we=(0,F.memo)(Ce);function Te(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new f,l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let e in d.morphAttributes){if(!i.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;o[e]===void 0&&(o[e]=[]),o[e].push(d.morphAttributes[e])}if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=Ee(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=Ee(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function Ee(e){let t,n,i,a=-1,o=0;for(let r=0;r<e.length;++r){let s=e[r];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(i===void 0&&(i=s.normalized),i!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(a===-1&&(a=s.gpuType),a!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;o+=s.count*n}let s=new t(o),c=new r(s,n,i),l=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=l/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);c.setComponent(t+e,i,n)}}else s.set(r.array,l);l+=r.count*n}return a!==void 0&&(c.gpuType=a),c}function De(e,t,n,r){let i=Math.round(e*1e3)/1e3,a=Math.round(t*1e3)/1e3,o=Math.round(n*1e3)/1e3,s=Math.sin(i*12.9898+a*78.233+o*37.719+r*.1234)*43758.5453;return s-Math.floor(s)}function H(e,t,{radial:n=0,vertical:r=0,keepTopY:i=null,keepBottomY:a=null}){let o=e.attributes.position;for(let e=0;e<o.count;e++){let s=o.getX(e),c=o.getY(e),l=o.getZ(e);if(Math.hypot(s,l)<1e-4)continue;let u=De(s,c,l,t)-.5,d=De(l,s,c,t+17)-.5,f=1+u*n;o.setX(e,s*f),o.setZ(e,l*f),i!==null&&Math.abs(c-i)<1e-4||a!==null&&Math.abs(c-a)<1e-4||o.setY(e,c+d*r)}return o.needsUpdate=!0,e.computeVertexNormals(),e}function Oe(e,t,n={}){let{segments:r=24,grassDepth:i=Math.max(.35,e*.06),dirtDepth:a=Math.max(.6,e*.14),rockDepth:o=e*1.6}=n,s=new u(e,e*.97,i,r,1);s.translate(0,-i/2,0),H(s,t,{radial:.1,vertical:0,keepTopY:0});let l=-i,d=new u(e*.97,e*.82,a,r,2);d.translate(0,l-a/2,0),H(d,t+1,{radial:.16,vertical:a*.12,keepTopY:l});let f=l-a,p=new c(e*.84,o,r,Math.max(3,Math.round(o/1.6)));return p.rotateX(Math.PI),p.translate(0,f-o/2,0),H(p,t+2,{radial:.45,vertical:o*.06,keepTopY:f}),{grass:s,dirt:d,rock:p}}function ke(e){let t=[{radius:N.radius,seed:e.seed,segments:28,rockDepth:N.rockDepth,at:[0,0,0]},...e.platforms.map(e=>({radius:e.radius,seed:e.seed,segments:e.summit?12:9,at:e.position}))],n={grass:[],dirt:[],rock:[]};for(let e of t){let t=Oe(e.radius,e.seed,{segments:e.segments,rockDepth:e.rockDepth});for(let r of Object.keys(n))n[r].push(t[r].translate(...e.at))}let r={};for(let[e,t]of Object.entries(n))if(r[e]=Te(t,!1),t.forEach(e=>e.dispose()),!r[e])throw Error(`Could not merge the ${e} layer`);return r}var U=(e,t={})=>new p({color:e,flatShading:!0,roughness:.9,metalness:0,...t}),W={grass:U(`#79c85a`),dirt:U(`#9a6a43`),rock:U(`#7b7888`),stone:U(`#ddd2b8`,{roughness:.8}),stoneDark:U(`#b9ad92`,{roughness:.85}),instanced:U(`#ffffff`)},G={trunk:[`#7a4d2c`,`#6b4226`],leaves:[`#3f9e4a`,`#57b45a`,`#2f8a52`,`#6cc06a`],leavesTop:[`#62bf5e`,`#7fd16f`,`#4fb07a`,`#8ad975`],boulder:[`#8a8797`,`#7a7686`,`#9a96a6`]},Ae=new u(.14,.22,1,6).translate(0,.5,0),je=new c(1,1,7).translate(0,.5,0),Me=new o(1,0),Ne=new a(1.15,.3,1.15).translate(0,.15,0),Pe=new a(1.05,.26,1.05),Fe=new u(.36,.42,1,8).translate(0,.5,0),Ie=new u(.37,.37,1,8),Le=new u(1,1,.1,12).translate(0,.05,0),Re=new a(1.2,.6,1.2).translate(0,.3,0),K=(e,t)=>e[Math.min(e.length-1,Math.floor(t*e.length))],q={frustumCulled:!1,castShadow:!0,receiveShadow:!0};function ze({world:e}){let t=(0,F.useMemo)(()=>ke(e),[e]);return(0,F.useEffect)(()=>()=>Object.values(t).forEach(e=>e.dispose()),[t]),(0,B.jsxs)(`group`,{children:[(0,B.jsx)(`mesh`,{geometry:t.grass,material:W.grass,receiveShadow:!0,castShadow:!0}),(0,B.jsx)(`mesh`,{geometry:t.dirt,material:W.dirt,receiveShadow:!0,castShadow:!0}),(0,B.jsx)(`mesh`,{geometry:t.rock,material:W.rock,receiveShadow:!0})]})}function Be({trees:e}){return(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(A,{limit:e.length,geometry:Ae,material:W.instanced,...q,children:e.map(e=>(0,B.jsx)(j,{position:e.position,rotation:[e.lean,e.rotationY,e.lean],scale:[1,e.height*.45,1],color:K(G.trunk,e.shade)},e.id))}),(0,B.jsx)(A,{limit:e.length*2,geometry:je,material:W.instanced,...q,children:e.flatMap(e=>{let[t,n,r]=e.position,i=e.height*.35,a=.75+e.height*.18;return[(0,B.jsx)(j,{position:[t,n+i,r],rotation:[e.lean,e.rotationY,e.lean],scale:[a,e.height*.5,a],color:K(G.leaves,e.shade)},`${e.id}-low`),(0,B.jsx)(j,{position:[t,n+i+e.height*.32,r],rotation:[e.lean,e.rotationY+.4,e.lean],scale:[a*.72,e.height*.42,a*.72],color:K(G.leavesTop,e.shade)},`${e.id}-high`)]})})]})}function Ve({rocks:e}){return(0,B.jsx)(A,{limit:e.length,geometry:Me,material:W.instanced,...q,children:e.map(e=>(0,B.jsx)(j,{position:[e.position[0],e.scale[1]*.45,e.position[2]],rotation:e.rotation,scale:e.scale,color:K(G.boulder,e.shade)},e.id))})}function He({pillars:e,rubble:t}){let n=e.filter(e=>!e.broken);return(0,B.jsxs)(`group`,{children:[(0,B.jsx)(`mesh`,{geometry:Le,material:W.stoneDark,scale:[5,1,5],receiveShadow:!0}),(0,B.jsx)(`mesh`,{geometry:Re,material:W.stone,castShadow:!0,receiveShadow:!0}),(0,B.jsx)(A,{limit:e.length,geometry:Ne,material:W.stoneDark,...q,children:e.map(e=>(0,B.jsx)(j,{position:e.position,"rotation-y":e.rotationY},e.id))}),(0,B.jsx)(A,{limit:e.length,geometry:Fe,material:W.stone,...q,children:e.map(e=>(0,B.jsx)(j,{position:[e.position[0],.3,e.position[2]],"rotation-y":e.rotationY,scale:[1,e.height,1]},e.id))}),n.length>0&&(0,B.jsx)(A,{limit:n.length,geometry:Pe,material:W.stoneDark,...q,children:n.map(e=>(0,B.jsx)(j,{position:[e.position[0],.3+e.height+.13,e.position[2]],"rotation-y":e.rotationY},e.id))}),t.length>0&&(0,B.jsx)(A,{limit:t.length,geometry:Ie,material:W.stone,...q,children:t.map(e=>(0,B.jsx)(j,{position:e.position,rotation:[0,e.rotationY,Math.PI/2],scale:[1,e.length,1]},e.id))})]})}function Ue({world:e}){return(0,B.jsxs)(`group`,{children:[(0,B.jsx)(ze,{world:e}),(0,B.jsx)(He,{pillars:e.pillars,rubble:e.rubble}),(0,B.jsx)(Be,{trees:e.trees}),(0,B.jsx)(Ve,{rocks:e.rocks})]})}var We=(0,F.memo)(Ue),J=(e,t={})=>new p({color:e,flatShading:!0,roughness:.75,...t}),Y={brown:J(`#7a5a40`),darkBrown:J(`#5c4230`),black:J(`#23201f`),white:J(`#f4efe6`),red:J(`#e5322d`,{emissive:`#5a0d0b`,emissiveIntensity:.3}),beak:J(`#3b302b`),feet:J(`#c98c5a`),eye:J(`#0d0b0a`,{roughness:.2}),shine:new p({color:`#ffffff`,emissive:`#ffffff`,emissiveIntensity:.8})};function X({geo:e=`ico`,material:t,shadow:n=!1,...r}){return(0,B.jsxs)(`mesh`,{material:t,castShadow:n,...r,children:[e===`ico`&&(0,B.jsx)(`icosahedronGeometry`,{args:[1,0]}),e===`ico1`&&(0,B.jsx)(`icosahedronGeometry`,{args:[1,1]}),e===`cone`&&(0,B.jsx)(`coneGeometry`,{args:[1,1,5]}),e===`box`&&(0,B.jsx)(`boxGeometry`,{args:[1,1,1]}),e===`cyl`&&(0,B.jsx)(`cylinderGeometry`,{args:[1,1,1,5]})]})}function Ge({side:e,wingRef:t}){return(0,B.jsxs)(`group`,{ref:t,position:[e*.3,.62,-.02],children:[(0,B.jsx)(X,{material:Y.darkBrown,shadow:!0,position:[e*.3,0,-.04],scale:[.36,.05,.24]}),(0,B.jsx)(X,{material:Y.brown,position:[e*.52,-.01,-.12],scale:[.2,.04,.16]})]})}function Ke({motion:e}){let t=(0,F.useRef)(),n=(0,F.useRef)(),r=(0,F.useRef)(),i=(0,F.useRef)(),a=(0,F.useRef)({landedAt:-10,wasGrounded:!0,wing:-1.3,squash:0});return S(({clock:o},s)=>{let c=e.current;if(!c||!t.current)return;let l=o.elapsedTime,u=a.current,d=Math.min(s,.1),f=Math.hypot(c.vel[0],c.vel[2]),p=b.clamp(f/7,0,1);c.grounded&&!u.wasGrounded&&(u.landedAt=l),u.wasGrounded=c.grounded;let m=l-u.landedAt,h=m<.25?Math.sin(m/.25*Math.PI)*.18:0,g=c.grounded?Math.abs(Math.sin(l*13))*.07*p:0;t.current.position.y=g,t.current.scale.set(1+h*.6,1-h,1+h*.6);let _=c.gliding?.25:c.grounded?p*.18:b.clamp(-c.vel[1]*.03,-.2,.25);t.current.rotation.x=b.damp(t.current.rotation.x,_,10,d);let v;if(v=c.gliding?-.05+Math.sin(l*3)*.06:!c.grounded&&c.vel[1]>0?-.7+Math.sin(l*34)*.6:c.grounded?-1.3:-.5,u.wing=b.damp(u.wing,v,c.gliding?8:18,d),i.current&&(i.current.rotation.z=u.wing),r.current&&(r.current.rotation.z=-u.wing),n.current){let e=c.grounded&&f<.3;n.current.rotation.y=b.damp(n.current.rotation.y,e?Math.sin(l*.8)*.35:0,4,d)}}),(0,B.jsxs)(`group`,{ref:t,children:[(0,B.jsx)(X,{material:Y.brown,shadow:!0,position:[0,.52,0],scale:[.36,.38,.48]}),(0,B.jsx)(X,{material:Y.white,position:[0,.44,.14],scale:[.29,.3,.34]}),(0,B.jsx)(X,{geo:`box`,material:Y.darkBrown,shadow:!0,position:[0,.5,-.52],"rotation-x":-.45,scale:[.22,.05,.42]}),(0,B.jsx)(X,{material:Y.red,position:[0,.34,-.3],scale:[.13,.08,.13]}),(0,B.jsxs)(`group`,{ref:n,position:[0,.86,.2],children:[(0,B.jsx)(X,{geo:`ico1`,material:Y.black,shadow:!0,scale:.25}),(0,B.jsx)(X,{geo:`cone`,material:Y.black,shadow:!0,position:[0,.3,.02],"rotation-x":.35,scale:[.1,.36,.1]}),(0,B.jsx)(X,{geo:`cone`,material:Y.beak,position:[0,-.03,.29],"rotation-x":Math.PI/2,scale:[.055,.16,.055]}),[-1,1].map(e=>(0,B.jsxs)(`group`,{children:[(0,B.jsx)(X,{material:Y.white,position:[e*.17,-.1,.1],scale:[.07,.08,.09]}),(0,B.jsx)(X,{material:Y.red,position:[e*.2,.02,.04],scale:.055}),(0,B.jsx)(X,{material:Y.eye,position:[e*.13,.05,.19],scale:.045}),(0,B.jsx)(X,{material:Y.shine,position:[e*.14,.07,.225],scale:.014})]},e))]}),(0,B.jsx)(Ge,{side:1,wingRef:i}),(0,B.jsx)(Ge,{side:-1,wingRef:r}),[-1,1].map(e=>(0,B.jsx)(X,{geo:`cyl`,material:Y.feet,position:[e*.12,.08,.04],scale:[.035,.16,.035]},e))]})}var qe=(0,F.memo)(Ke),Z={gravity:24,jumpSpeed:9.5,lowJumpGravity:2.2,runSpeed:7,groundAccel:45,airAccel:14,glideSpeed:9.5,glideGravityScale:.25,glideMaxFall:3,glideAccel:9,staminaDrain:.45,staminaRegen:.65,coyoteTime:.12,jumpBuffer:.14,radius:.35,height:1.05,fallLimit:-22},Je=.93,Ye=.88;function Xe(e){let t=e=>Math.max(.35,e*.06)+Math.max(.6,e*.14),n=[{id:`island`,kind:`land`,x:0,z:0,r:N.radius*Je,top:0,bottom:-(N.grassDepth+N.dirtDepth),walkable:!0},{id:`altar`,kind:`prop`,x:0,z:0,r:.72,top:.6,bottom:-1,walkable:!0}];for(let r of e.platforms){let[e,i,a]=r.position;n.push({id:r.id,kind:`land`,x:e,z:a,r:r.radius*Ye,top:i,bottom:i-t(r.radius),walkable:!0})}for(let t of e.pillars){let[e,,r]=t.position;n.push({id:t.id,kind:`prop`,x:e,z:r,r:.5,top:.3+t.height+(t.broken?0:.26),bottom:-1,walkable:!0})}for(let t of e.rubble)n.push({id:t.id,kind:`prop`,x:t.position[0],z:t.position[2],r:.6,top:.75,bottom:-1,walkable:!0});for(let t of e.trees)n.push({id:t.id,kind:`prop`,x:t.position[0],z:t.position[2],r:.3,top:50,bottom:-1,walkable:!1});for(let t of e.rocks){let[e,r,i]=t.scale;n.push({id:t.id,kind:`prop`,x:t.position[0],z:t.position[2],r:Math.max(e,i)*.8,top:r*1.3,bottom:-1,walkable:!0})}return n}function Ze(e){let[t,n]=te(e);return{position:[t[0],0,t[2]],facing:Math.atan2(n[0]-t[0],n[2]-t[2])}}function Qe(e){return{pos:[...e.position],vel:[0,0,0],facing:e.facing,grounded:!0,groundId:`island`,coyote:0,buffer:0,stamina:1,gliding:!1,checkpoint:[...e.position]}}function $e(e,t,n,r){let i={jumped:!1,landed:!1,glideStart:!1,fell:!1,impact:0},a=e.grounded,o=e.gliding;e.coyote=e.grounded?Z.coyoteTime:Math.max(0,e.coyote-n),e.buffer=t.jumpPressed?Z.jumpBuffer:Math.max(0,e.buffer-n),e.buffer>0&&(e.grounded||e.coyote>0)&&(e.vel[1]=Z.jumpSpeed,e.grounded=!1,e.groundId=null,e.coyote=0,e.buffer=0,i.jumped=!0),e.gliding=!e.grounded&&t.jumpHeld&&e.vel[1]<=.5&&e.stamina>0,e.gliding&&!o&&(i.glideStart=!0),e.gliding?e.stamina=Math.max(0,e.stamina-Z.staminaDrain*n):e.grounded&&(e.stamina=Math.min(1,e.stamina+Z.staminaRegen*n));let s=t.moveX,c=t.moveZ,l=Math.min(1,Math.hypot(s,c));e.gliding&&l<.1&&(s=Math.sin(e.facing)*.6,c=Math.cos(e.facing)*.6);let u=e.gliding?Z.glideSpeed:Z.runSpeed,d=e.grounded?Z.groundAccel:e.gliding?Z.glideAccel:Z.airAccel,f=s*u,p=c*u,m=f-e.vel[0],h=p-e.vel[2],g=Math.hypot(m,h),_=d*n;if(g<=_?(e.vel[0]=f,e.vel[2]=p):(e.vel[0]+=m/g*_,e.vel[2]+=h/g*_),!e.grounded){let r=Z.gravity;e.gliding?r*=Z.glideGravityScale:e.vel[1]>0&&!t.jumpHeld&&(r*=Z.lowJumpGravity),e.vel[1]-=r*n,e.gliding&&(e.vel[1]=Math.max(e.vel[1],-Z.glideMaxFall))}let v=e.pos[1],y=e.pos[0]+e.vel[0]*n,b=e.pos[1]+e.vel[1]*n,x=e.pos[2]+e.vel[2]*n,S=null,C=-1/0,w=r.some(e=>{if(!e.walkable||e.surfaceOnly||e.supportOnly)return!1;let t=Math.hypot(y-e.x,x-e.z);return t<=(e.supportRadius??e.r)&&(e.innerRadius==null||t>=e.innerRadius)});for(let t of r){if(!t.walkable||t.surfaceOnly&&w)continue;let n=Math.hypot(y-t.x,x-t.z);if(n>(t.supportRadius??t.r)||t.innerRadius!=null&&n<t.innerRadius)continue;let r=t.heightAt?t.heightAt(y,x):t.top,i=a&&e.groundId===(t.groundId??t.id)&&e.vel[1]<=0,o=e.vel[1]<=0&&v>=r-.05&&b<=r,s=Math.abs(r-C)<=.15,c=!S||r>C+.15||s&&S.surfaceOnly&&!t.surfaceOnly;(i||o)&&c&&(S=t,C=r)}for(let t of r){if(t===S||t.surfaceOnly||t.supportOnly)continue;let n=Math.hypot(y-t.x,x-t.z),r=t.r+Z.radius;if(n>=r)continue;let i=b<t.top-.05,a=b+Z.height>t.bottom;if(!i||!a)continue;if(v+Z.height<=t.bottom+.05&&e.vel[1]>0){b=t.bottom-Z.height,e.vel[1]=0;continue}let o=n>1e-4?(y-t.x)/n:Math.sin(e.facing),s=n>1e-4?(x-t.z)/n:Math.cos(e.facing);y=t.x+o*r,x=t.z+s*r;let c=e.vel[0]*o+e.vel[2]*s;c<0&&(e.vel[0]-=c*o,e.vel[2]-=c*s)}return S?(a||(i.landed=!0,i.impact=Math.max(0,-e.vel[1])),b=C,e.vel[1]=0,e.grounded=!0,e.groundId=S.groundId??S.id,e.gliding=!1,S.kind===`land`&&(e.checkpoint=S.id===`island`?et(y,x,S.r*.7,S.top):[S.x,S.heightAt?S.heightAt(S.x,S.z):C,S.z])):(e.grounded=!1,e.groundId=null),e.pos[0]=y,e.pos[1]=b,e.pos[2]=x,Math.hypot(e.vel[0],e.vel[2])>.4&&(e.facing=Math.atan2(e.vel[0],e.vel[2])),b<Z.fallLimit&&(e.pos=[...e.checkpoint],e.vel=[0,0,0],e.grounded=!0,e.gliding=!1,e.groundId=null,i.fell=!0),i}function et(e,t,n,r){let i=Math.hypot(e,t);return i<=n?[e,r,t]:[e/i*n,r,t/i*n]}function tt(e,t,n){let r=Math.sin(n),i=Math.cos(n);return{moveX:e*i-t*r,moveZ:-e*r-t*i}}var nt=1,Q={pitch:.38,distance:8.5,minPitch:.06,maxPitch:1.2,minDistance:4.5,maxDistance:16},rt=1/30;function it(e){let t=w(e=>e.gl);(0,F.useEffect)(()=>{let n=t.domElement,r=null,i=0,a=0,o=e=>{r===null&&(r=e.pointerId,i=e.clientX,a=e.clientY,n.setPointerCapture?.(e.pointerId))},s=t=>{if(t.pointerId!==r)return;let n=e.current;n.yaw-=(t.clientX-i)*.006,n.pitch=b.clamp(n.pitch+(t.clientY-a)*.004,Q.minPitch,Q.maxPitch),i=t.clientX,a=t.clientY},c=e=>{e.pointerId===r&&(r=null)},l=t=>{t.preventDefault();let n=e.current;n.distance=b.clamp(n.distance*(1+Math.sign(t.deltaY)*.1),Q.minDistance,Q.maxDistance)};return n.addEventListener(`pointerdown`,o),n.addEventListener(`pointermove`,s),n.addEventListener(`pointerup`,c),n.addEventListener(`pointercancel`,c),n.addEventListener(`wheel`,l,{passive:!1}),()=>{n.removeEventListener(`pointerdown`,o),n.removeEventListener(`pointermove`,s),n.removeEventListener(`pointerup`,c),n.removeEventListener(`pointercancel`,c),n.removeEventListener(`wheel`,l)}},[t,e])}function at({world:e,colliders:t,input:n,active:r,crystals:i,collectedRef:a,onCollect:o,live:s}){let c=(0,F.useMemo)(()=>Ze(e),[e]),l=(0,F.useRef)(null);l.current||=Qe(c);let u=(0,F.useRef)(),d=w(e=>e.camera),f=(0,F.useRef)({yaw:c.facing+Math.PI,pitch:Q.pitch,distance:Q.distance}),p=(0,F.useRef)({ready:!1,look:new v,want:new v,desired:new v}),m=(0,F.useRef)(n.jumpPresses),h=(0,F.useRef)(r);return h.current=r,it(f),S((e,r)=>{let c=l.current,g=Math.min(r,.1),_=h.current,v=f.current;v.yaw+=re(n)*2.2*g;let y=_?ee(n):{right:0,forward:0},b=tt(y.right,y.forward,v.yaw),x=_&&n.jumpPresses!==m.current;m.current=n.jumpPresses;let S={...b,jumpHeld:_&&ne(n),jumpPressed:x},C=g,w=S.jumpPressed;for(;C>1e-6;){let e=Math.min(rt,C);C-=e;let n=$e(c,{...S,jumpPressed:w},e,t);w=!1,n.jumped&&M.jump(),n.glideStart&&M.glide(),n.landed&&M.land(n.impact),n.fell&&(M.fall(),p.current.ready=!1)}let T=u.current;if(T){T.position.set(c.pos[0],c.pos[1],c.pos[2]);let e=c.facing-T.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e)),T.rotation.y+=e*(1-Math.exp(-14*g))}if(_){let e=c.pos[0],t=c.pos[1]+.55,n=c.pos[2];for(let r of i){if(a.current.has(r.id))continue;let[i,s,c]=r.position;Math.abs(i-e)>2||Math.abs(c-n)>2||Math.hypot(i-e,s-t,c-n)<nt&&o(r)}}s.stamina=c.stamina,s.gliding=c.gliding,s.focus=c.pos;let E=p.current,D=E.want.set(c.pos[0],c.pos[1]+1.1,c.pos[2]),O=Math.cos(v.pitch)*v.distance,k=E.desired.set(D.x+Math.sin(v.yaw)*O,D.y+Math.sin(v.pitch)*v.distance,D.z+Math.cos(v.yaw)*O);E.ready?(d.position.lerp(k,1-Math.exp(-10*g)),E.look.lerp(D,1-Math.exp(-14*g))):(d.position.copy(k),E.look.copy(D),E.ready=!0),d.lookAt(E.look)}),(0,B.jsx)(`group`,{ref:u,position:c.position,"rotation-y":c.facing,children:(0,B.jsx)(qe,{motion:l})})}var ot=(0,F.memo)(at),$=new v(.55,.75,.35).normalize(),st=`#cfe5f4`,ct=35,lt=130,ut=2.5,dt={high:{dpr:[1,1.5],shadowMap:2048,shadowBox:22,sparkles:!0},low:{dpr:1,shadowMap:1024,shadowBox:16,sparkles:!1}};function ft(){if(typeof window>`u`)return`high`;let e=window.matchMedia?.(`(max-width: 768px)`).matches,t=(navigator.deviceMemory??8)<=4,n=(navigator.hardwareConcurrency??8)<=4;return e||t||n?`low`:`high`}function pt({live:e,quality:t}){let n=(0,F.useRef)(),r=(0,F.useMemo)(()=>new x,[]);return(0,F.useEffect)(()=>{let e=n.current;if(!e)return;let r=t.shadowBox;e.shadow.mapSize.set(t.shadowMap,t.shadowMap),Object.assign(e.shadow.camera,{left:-r,right:r,top:r,bottom:-r}),e.shadow.camera.updateProjectionMatrix(),e.shadow.map?.dispose(),e.shadow.map=null},[t]),S(()=>{let i=n.current;if(!i)return;let[a,o,s]=e.focus??[0,0,0],c=t.shadowBox*2/t.shadowMap,l=Math.round(a/c)*c,u=Math.round(o/c)*c,d=Math.round(s/c)*c;r.position.set(l,u,d),r.updateMatrixWorld(),i.position.set(l+$.x*40,u+$.y*40,d+$.z*40)}),(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(`primitive`,{object:r}),(0,B.jsx)(`directionalLight`,{ref:n,target:r,intensity:2.1,color:`#fff3dc`,castShadow:!0,"shadow-mapSize":[t.shadowMap,t.shadowMap],"shadow-camera-left":-t.shadowBox,"shadow-camera-right":t.shadowBox,"shadow-camera-top":t.shadowBox,"shadow-camera-bottom":-t.shadowBox,"shadow-camera-near":5,"shadow-camera-far":90,"shadow-bias":-4e-4,"shadow-normalBias":.04})]})}function mt({live:e,quality:t}){return(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(`hemisphereLight`,{args:[`#e3f3ff`,`#6d8f58`,.85]}),(0,B.jsx)(`ambientLight`,{intensity:.15}),(0,B.jsx)(pt,{live:e,quality:t})]})}function ht({running:e,live:t,onTimeUp:n}){let r=(0,F.useRef)(e);r.current=e;let i=(0,F.useRef)(!1);return S((e,a)=>{r.current&&!i.current&&(t.timeLeft=Math.max(0,t.timeLeft-Math.min(a,.1)),t.timeLeft===0&&(i.current=!0,n?.()))}),null}var gt=(0,F.memo)(function({seed:e,status:t,input:n,live:r,onCollect:i,onTimeUp:a}){let o=(0,F.useMemo)(()=>ie(e),[e]),s=(0,F.useMemo)(()=>Xe(o),[o]),c=t===`playing`,l=(0,F.useRef)(new Map),[u,d]=(0,F.useState)([]),f=(0,F.useRef)({count:-1,at:-1/0}),p=(0,F.useCallback)(e=>{if(l.current.has(e.id))return;let t=performance.now()/1e3;l.current.set(e.id,t);let n=f.current;n.count=t-n.at<ut?n.count+1:0,n.at=t,M.crystal(n.count),d(t=>[...t,{id:`${e.id}-burst`,position:e.position,color:e.color}]),i?.(l.current.size,o.crystals.length)},[i,o.crystals.length]),m=(0,F.useCallback)(e=>d(t=>t.filter(t=>t.id!==e)),[]);return(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(We,{world:o}),(0,B.jsx)(we,{crystals:o.crystals,collectedRef:l}),u.map(e=>(0,B.jsx)(he,{id:e.id,position:e.position,color:e.color,onDone:m},e.id)),(0,B.jsx)(ot,{world:o,colliders:s,input:n,active:c,crystals:o.crystals,collectedRef:l,onCollect:p,live:r}),(0,B.jsx)(ht,{running:c,live:r,onTimeUp:a})]})});function _t({seed:e=7,status:t=`ready`,paused:n=!1,input:r,live:i,onCollect:a,onTimeUp:o,className:s=``}){let[c,l]=(0,F.useState)(ft),u=dt[c];return(0,B.jsxs)(T,{className:s,shadows:`percentage`,dpr:u.dpr,frameloop:n?`never`:`always`,resize:{scroll:!1},camera:{position:[24,14,24],fov:55,near:.1,far:200},gl:{antialias:!0,powerPreference:`high-performance`},children:[(0,B.jsx)(k,{onDecline:()=>l(`low`),onIncline:()=>l(`high`),onFallback:()=>l(`low`),flipflops:3}),(0,B.jsx)(`color`,{attach:`background`,args:[st]}),(0,B.jsx)(`fog`,{attach:`fog`,args:[st,ct,lt]}),(0,B.jsx)(le,{distance:45e4,sunPosition:$.toArray(),turbidity:3,rayleigh:1.4,mieCoefficient:.004,mieDirectionalG:.85}),u.sparkles&&(0,B.jsx)(fe,{count:70,scale:[60,24,60],position:[0,6,0],size:3,speed:.25,opacity:.55,color:`#fff6d5`}),(0,B.jsx)(mt,{live:i,quality:u}),(0,B.jsx)(gt,{seed:e,status:t,input:r,live:i,onCollect:a,onTimeUp:o})]})}var vt=(0,F.memo)(_t);export{dt as QUALITY,vt as default};