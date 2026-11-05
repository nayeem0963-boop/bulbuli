import{i as e,t}from"./react-DB-4Zxce.js";import{t as n}from"./jsx-runtime-BtH0gOTJ.js";import{D as r,o as i}from"./arcade-entry-LPkCMtsT.js";import{E as a,Lt as o,Pt as s,U as c,an as l,ar as u,do as d,fa as f,io as p,ir as m,jn as h,jr as g,kt as _,mo as v,no as y,on as b,pn as x,qa as S,ra as C,ro as w,sr as ee,ta as te,tr as ne}from"./three.core-Dp-eO7LC.js";import{n as T}from"./three.module-YpfcwfJj.js";import{a as E,s as D,t as O}from"./react-three-fiber.esm-Dv5AUgWX.js";import{t as k}from"./extends-CvVTau-c.js";import{t as A}from"./useCursor-CSO3d9w4.js";import{t as j}from"./constants-RKoBFUfa.js";import{t as re}from"./BufferGeometryUtils-By1S_hpq.js";import{t as ie}from"./OrbitControls-C4nv1lxr.js";import{t as M}from"./PerspectiveCamera-CpHlc9V_.js";import{n as N,t as ae}from"./Instances-8tOCJKqE.js";import{n as oe}from"./math-master-Drp2cwBb.js";import{t as se}from"./SceneReady-oGMuWvMN.js";var ce=j>=125?`uv1`:`uv2`,le={uniforms:{tDiffuse:{value:null},h:{value:1/512}},vertexShader:`
      varying vec2 vUv;

      void main() {

        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

      }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float h;

    varying vec2 vUv;

    void main() {

    	vec4 sum = vec4( 0.0 );

    	sum += texture2D( tDiffuse, vec2( vUv.x - 4.0 * h, vUv.y ) ) * 0.051;
    	sum += texture2D( tDiffuse, vec2( vUv.x - 3.0 * h, vUv.y ) ) * 0.0918;
    	sum += texture2D( tDiffuse, vec2( vUv.x - 2.0 * h, vUv.y ) ) * 0.12245;
    	sum += texture2D( tDiffuse, vec2( vUv.x - 1.0 * h, vUv.y ) ) * 0.1531;
    	sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y ) ) * 0.1633;
    	sum += texture2D( tDiffuse, vec2( vUv.x + 1.0 * h, vUv.y ) ) * 0.1531;
    	sum += texture2D( tDiffuse, vec2( vUv.x + 2.0 * h, vUv.y ) ) * 0.12245;
    	sum += texture2D( tDiffuse, vec2( vUv.x + 3.0 * h, vUv.y ) ) * 0.0918;
    	sum += texture2D( tDiffuse, vec2( vUv.x + 4.0 * h, vUv.y ) ) * 0.051;

    	gl_FragColor = sum;

    }
  `},ue={uniforms:{tDiffuse:{value:null},v:{value:1/512}},vertexShader:`
    varying vec2 vUv;

    void main() {

      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

    }
  `,fragmentShader:`

  uniform sampler2D tDiffuse;
  uniform float v;

  varying vec2 vUv;

  void main() {

    vec4 sum = vec4( 0.0 );

    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 4.0 * v ) ) * 0.051;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 3.0 * v ) ) * 0.0918;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 2.0 * v ) ) * 0.12245;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 1.0 * v ) ) * 0.1531;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y ) ) * 0.1633;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 1.0 * v ) ) * 0.1531;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 2.0 * v ) ) * 0.12245;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 3.0 * v ) ) * 0.0918;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 4.0 * v ) ) * 0.051;

    gl_FragColor = sum;

  }
  `},de=new a,P=new w,fe=class extends l{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type=`LineSegmentsGeometry`,this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute(`position`,new o([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute(`uv`,new o([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new b(t,6,1);return this.setAttribute(`instanceStart`,new x(n,3,0)),this.setAttribute(`instanceEnd`,new x(n,3,3)),this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e,t=3){let n;e instanceof Float32Array?n=e:Array.isArray(e)&&(n=new Float32Array(e));let r=new b(n,t*2,1);return this.setAttribute(`instanceColorStart`,new x(r,t,0)),this.setAttribute(`instanceColorEnd`,new x(r,t,t)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new v(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new a);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),de.setFromBufferAttribute(t),this.boundingBox.union(de))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new f),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let r=0;for(let i=0,a=e.count;i<a;i++)P.fromBufferAttribute(e,i),r=Math.max(r,n.distanceToSquared(P)),P.fromBufferAttribute(t,i),r=Math.max(r,n.distanceToSquared(P));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.`,this)}}toJSON(){}applyMatrix(e){return console.warn(`THREE.LineSegmentsGeometry: applyMatrix() has been renamed to applyMatrix4().`),this.applyMatrix4(e)}},pe=class extends fe{constructor(){super(),this.isLineGeometry=!0,this.type=`LineGeometry`}setPositions(e){let t=e.length-3,n=new Float32Array(2*t);for(let r=0;r<t;r+=3)n[2*r]=e[r],n[2*r+1]=e[r+1],n[2*r+2]=e[r+2],n[2*r+3]=e[r+3],n[2*r+4]=e[r+4],n[2*r+5]=e[r+5];return super.setPositions(n),this}setColors(e,t=3){let n=e.length-t,r=new Float32Array(2*n);if(t===3)for(let i=0;i<n;i+=t)r[2*i]=e[i],r[2*i+1]=e[i+1],r[2*i+2]=e[i+2],r[2*i+3]=e[i+3],r[2*i+4]=e[i+4],r[2*i+5]=e[i+5];else for(let i=0;i<n;i+=t)r[2*i]=e[i],r[2*i+1]=e[i+1],r[2*i+2]=e[i+2],r[2*i+3]=e[i+3],r[2*i+4]=e[i+4],r[2*i+5]=e[i+5],r[2*i+6]=e[i+6],r[2*i+7]=e[i+7];return super.setColors(r,t),this}fromLine(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}},me=class extends te{constructor(e){super({type:`LineMaterial`,uniforms:S.clone(S.merge([T.common,T.fog,{worldUnits:{value:1},linewidth:{value:1},resolution:{value:new y(1,1)},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}}])),vertexShader:`
				#include <common>
				#include <fog_pars_vertex>
				#include <logdepthbuf_pars_vertex>
				#include <clipping_planes_pars_vertex>

				uniform float linewidth;
				uniform vec2 resolution;

				attribute vec3 instanceStart;
				attribute vec3 instanceEnd;

				#ifdef USE_COLOR
					#ifdef USE_LINE_COLOR_ALPHA
						varying vec4 vLineColor;
						attribute vec4 instanceColorStart;
						attribute vec4 instanceColorEnd;
					#else
						varying vec3 vLineColor;
						attribute vec3 instanceColorStart;
						attribute vec3 instanceColorEnd;
					#endif
				#endif

				#ifdef WORLD_UNITS

					varying vec4 worldPos;
					varying vec3 worldStart;
					varying vec3 worldEnd;

					#ifdef USE_DASH

						varying vec2 vUv;

					#endif

				#else

					varying vec2 vUv;

				#endif

				#ifdef USE_DASH

					uniform float dashScale;
					attribute float instanceDistanceStart;
					attribute float instanceDistanceEnd;
					varying float vLineDistance;

				#endif

				void trimSegment( const in vec4 start, inout vec4 end ) {

					// trim end segment so it terminates between the camera plane and the near plane

					// conservative estimate of the near plane
					float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
					float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
					float nearEstimate = - 0.5 * b / a;

					float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

					end.xyz = mix( start.xyz, end.xyz, alpha );

				}

				void main() {

					#ifdef USE_COLOR

						vLineColor = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

					#endif

					#ifdef USE_DASH

						vLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;
						vUv = uv;

					#endif

					float aspect = resolution.x / resolution.y;

					// camera space
					vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
					vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

					#ifdef WORLD_UNITS

						worldStart = start.xyz;
						worldEnd = end.xyz;

					#else

						vUv = uv;

					#endif

					// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
					// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
					// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
					// perhaps there is a more elegant solution -- WestLangley

					bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

					if ( perspective ) {

						if ( start.z < 0.0 && end.z >= 0.0 ) {

							trimSegment( start, end );

						} else if ( end.z < 0.0 && start.z >= 0.0 ) {

							trimSegment( end, start );

						}

					}

					// clip space
					vec4 clipStart = projectionMatrix * start;
					vec4 clipEnd = projectionMatrix * end;

					// ndc space
					vec3 ndcStart = clipStart.xyz / clipStart.w;
					vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

					// direction
					vec2 dir = ndcEnd.xy - ndcStart.xy;

					// account for clip-space aspect ratio
					dir.x *= aspect;
					dir = normalize( dir );

					#ifdef WORLD_UNITS

						// get the offset direction as perpendicular to the view vector
						vec3 worldDir = normalize( end.xyz - start.xyz );
						vec3 offset;
						if ( position.y < 0.5 ) {

							offset = normalize( cross( start.xyz, worldDir ) );

						} else {

							offset = normalize( cross( end.xyz, worldDir ) );

						}

						// sign flip
						if ( position.x < 0.0 ) offset *= - 1.0;

						float forwardOffset = dot( worldDir, vec3( 0.0, 0.0, 1.0 ) );

						// don't extend the line if we're rendering dashes because we
						// won't be rendering the endcaps
						#ifndef USE_DASH

							// extend the line bounds to encompass  endcaps
							start.xyz += - worldDir * linewidth * 0.5;
							end.xyz += worldDir * linewidth * 0.5;

							// shift the position of the quad so it hugs the forward edge of the line
							offset.xy -= dir * forwardOffset;
							offset.z += 0.5;

						#endif

						// endcaps
						if ( position.y > 1.0 || position.y < 0.0 ) {

							offset.xy += dir * 2.0 * forwardOffset;

						}

						// adjust for linewidth
						offset *= linewidth * 0.5;

						// set the world position
						worldPos = ( position.y < 0.5 ) ? start : end;
						worldPos.xyz += offset;

						// project the worldpos
						vec4 clip = projectionMatrix * worldPos;

						// shift the depth of the projected points so the line
						// segments overlap neatly
						vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
						clip.z = clipPose.z * clip.w;

					#else

						vec2 offset = vec2( dir.y, - dir.x );
						// undo aspect ratio adjustment
						dir.x /= aspect;
						offset.x /= aspect;

						// sign flip
						if ( position.x < 0.0 ) offset *= - 1.0;

						// endcaps
						if ( position.y < 0.0 ) {

							offset += - dir;

						} else if ( position.y > 1.0 ) {

							offset += dir;

						}

						// adjust for linewidth
						offset *= linewidth;

						// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
						offset /= resolution.y;

						// select end
						vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

						// back to clip space
						offset *= clip.w;

						clip.xy += offset;

					#endif

					gl_Position = clip;

					vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

					#include <logdepthbuf_vertex>
					#include <clipping_planes_vertex>
					#include <fog_vertex>

				}
			`,fragmentShader:`
				uniform vec3 diffuse;
				uniform float opacity;
				uniform float linewidth;

				#ifdef USE_DASH

					uniform float dashOffset;
					uniform float dashSize;
					uniform float gapSize;

				#endif

				varying float vLineDistance;

				#ifdef WORLD_UNITS

					varying vec4 worldPos;
					varying vec3 worldStart;
					varying vec3 worldEnd;

					#ifdef USE_DASH

						varying vec2 vUv;

					#endif

				#else

					varying vec2 vUv;

				#endif

				#include <common>
				#include <fog_pars_fragment>
				#include <logdepthbuf_pars_fragment>
				#include <clipping_planes_pars_fragment>

				#ifdef USE_COLOR
					#ifdef USE_LINE_COLOR_ALPHA
						varying vec4 vLineColor;
					#else
						varying vec3 vLineColor;
					#endif
				#endif

				vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

					float mua;
					float mub;

					vec3 p13 = p1 - p3;
					vec3 p43 = p4 - p3;

					vec3 p21 = p2 - p1;

					float d1343 = dot( p13, p43 );
					float d4321 = dot( p43, p21 );
					float d1321 = dot( p13, p21 );
					float d4343 = dot( p43, p43 );
					float d2121 = dot( p21, p21 );

					float denom = d2121 * d4343 - d4321 * d4321;

					float numer = d1343 * d4321 - d1321 * d4343;

					mua = numer / denom;
					mua = clamp( mua, 0.0, 1.0 );
					mub = ( d1343 + d4321 * ( mua ) ) / d4343;
					mub = clamp( mub, 0.0, 1.0 );

					return vec2( mua, mub );

				}

				void main() {

					#include <clipping_planes_fragment>

					#ifdef USE_DASH

						if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

						if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

					#endif

					float alpha = opacity;

					#ifdef WORLD_UNITS

						// Find the closest points on the view ray and the line segment
						vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
						vec3 lineDir = worldEnd - worldStart;
						vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

						vec3 p1 = worldStart + lineDir * params.x;
						vec3 p2 = rayEnd * params.y;
						vec3 delta = p1 - p2;
						float len = length( delta );
						float norm = len / linewidth;

						#ifndef USE_DASH

							#ifdef USE_ALPHA_TO_COVERAGE

								float dnorm = fwidth( norm );
								alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

							#else

								if ( norm > 0.5 ) {

									discard;

								}

							#endif

						#endif

					#else

						#ifdef USE_ALPHA_TO_COVERAGE

							// artifacts appear on some hardware if a derivative is taken within a conditional
							float a = vUv.x;
							float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
							float len2 = a * a + b * b;
							float dlen = fwidth( len2 );

							if ( abs( vUv.y ) > 1.0 ) {

								alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

							}

						#else

							if ( abs( vUv.y ) > 1.0 ) {

								float a = vUv.x;
								float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
								float len2 = a * a + b * b;

								if ( len2 > 1.0 ) discard;

							}

						#endif

					#endif

					vec4 diffuseColor = vec4( diffuse, alpha );
					#ifdef USE_COLOR
						#ifdef USE_LINE_COLOR_ALPHA
							diffuseColor *= vLineColor;
						#else
							diffuseColor.rgb *= vLineColor;
						#endif
					#endif

					#include <logdepthbuf_fragment>

					gl_FragColor = diffuseColor;

					#include <tonemapping_fragment>
					#include <${j>=154?`colorspace_fragment`:`encodings_fragment`}>
					#include <fog_fragment>
					#include <premultiplied_alpha_fragment>

				}
			`,clipping:!0}),this.isLineMaterial=!0,this.onBeforeCompile=function(){this.transparent?this.defines.USE_LINE_COLOR_ALPHA=`1`:delete this.defines.USE_LINE_COLOR_ALPHA},Object.defineProperties(this,{color:{enumerable:!0,get:function(){return this.uniforms.diffuse.value},set:function(e){this.uniforms.diffuse.value=e}},worldUnits:{enumerable:!0,get:function(){return`WORLD_UNITS`in this.defines},set:function(e){e===!0?this.defines.WORLD_UNITS=``:delete this.defines.WORLD_UNITS}},linewidth:{enumerable:!0,get:function(){return this.uniforms.linewidth.value},set:function(e){this.uniforms.linewidth.value=e}},dashed:{enumerable:!0,get:function(){return`USE_DASH`in this.defines},set(e){!!e!=`USE_DASH`in this.defines&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH=``:delete this.defines.USE_DASH}},dashScale:{enumerable:!0,get:function(){return this.uniforms.dashScale.value},set:function(e){this.uniforms.dashScale.value=e}},dashSize:{enumerable:!0,get:function(){return this.uniforms.dashSize.value},set:function(e){this.uniforms.dashSize.value=e}},dashOffset:{enumerable:!0,get:function(){return this.uniforms.dashOffset.value},set:function(e){this.uniforms.dashOffset.value=e}},gapSize:{enumerable:!0,get:function(){return this.uniforms.gapSize.value},set:function(e){this.uniforms.gapSize.value=e}},opacity:{enumerable:!0,get:function(){return this.uniforms.opacity.value},set:function(e){this.uniforms.opacity.value=e}},resolution:{enumerable:!0,get:function(){return this.uniforms.resolution.value},set:function(e){this.uniforms.resolution.value.copy(e)}},alphaToCoverage:{enumerable:!0,get:function(){return`USE_ALPHA_TO_COVERAGE`in this.defines},set:function(e){!!e!=`USE_ALPHA_TO_COVERAGE`in this.defines&&(this.needsUpdate=!0),e===!0?(this.defines.USE_ALPHA_TO_COVERAGE=``,this.extensions.derivatives=!0):(delete this.defines.USE_ALPHA_TO_COVERAGE,this.extensions.derivatives=!1)}}}),this.setValues(e)}},he=new p,ge=new w,_e=new w,F=new p,I=new p,L=new p,ve=new w,ye=new m,R=new h,be=new w,z=new a,B=new f,V=new p,H,U;function xe(e,t,n){return V.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),V.multiplyScalar(1/V.w),V.x=U/n.width,V.y=U/n.height,V.applyMatrix4(e.projectionMatrixInverse),V.multiplyScalar(1/V.w),Math.abs(Math.max(V.x,V.y))}function Se(e,t){let n=e.matrixWorld,r=e.geometry,i=r.attributes.instanceStart,a=r.attributes.instanceEnd,o=Math.min(r.instanceCount,i.count);for(let r=0,s=o;r<s;r++){R.start.fromBufferAttribute(i,r),R.end.fromBufferAttribute(a,r),R.applyMatrix4(n);let o=new w,s=new w;H.distanceSqToSegment(R.start,R.end,s,o),s.distanceTo(o)<U*.5&&t.push({point:s,pointOnLine:o,distance:H.origin.distanceTo(s),object:e,face:null,faceIndex:r,uv:null,[ce]:null})}}function Ce(e,t,n){let r=t.projectionMatrix,i=e.material.resolution,a=e.matrixWorld,o=e.geometry,s=o.attributes.instanceStart,c=o.attributes.instanceEnd,l=Math.min(o.instanceCount,s.count),u=-t.near;H.at(1,L),L.w=1,L.applyMatrix4(t.matrixWorldInverse),L.applyMatrix4(r),L.multiplyScalar(1/L.w),L.x*=i.x/2,L.y*=i.y/2,L.z=0,ve.copy(L),ye.multiplyMatrices(t.matrixWorldInverse,a);for(let t=0,o=l;t<o;t++){if(F.fromBufferAttribute(s,t),I.fromBufferAttribute(c,t),F.w=1,I.w=1,F.applyMatrix4(ye),I.applyMatrix4(ye),F.z>u&&I.z>u)continue;if(F.z>u){let e=F.z-I.z,t=(F.z-u)/e;F.lerp(I,t)}else if(I.z>u){let e=I.z-F.z,t=(I.z-u)/e;I.lerp(F,t)}F.applyMatrix4(r),I.applyMatrix4(r),F.multiplyScalar(1/F.w),I.multiplyScalar(1/I.w),F.x*=i.x/2,F.y*=i.y/2,I.x*=i.x/2,I.y*=i.y/2,R.start.copy(F),R.start.z=0,R.end.copy(I),R.end.z=0;let o=R.closestPointToPointParameter(ve,!0);R.at(o,be);let l=ne.lerp(F.z,I.z,o),d=l>=-1&&l<=1,f=ve.distanceTo(be)<U*.5;if(d&&f){R.start.fromBufferAttribute(s,t),R.end.fromBufferAttribute(c,t),R.start.applyMatrix4(a),R.end.applyMatrix4(a);let r=new w,i=new w;H.distanceSqToSegment(R.start,R.end,i,r),n.push({point:i,pointOnLine:r,distance:H.origin.distanceTo(i),object:e,face:null,faceIndex:t,uv:null,[ce]:null})}}}var we=class extends u{constructor(e=new fe,t=new me({color:Math.random()*16777215})){super(e,t),this.isLineSegments2=!0,this.type=`LineSegments2`}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,n=e.attributes.instanceEnd,r=new Float32Array(2*t.count);for(let e=0,i=0,a=t.count;e<a;e++,i+=2)ge.fromBufferAttribute(t,e),_e.fromBufferAttribute(n,e),r[i]=i===0?0:r[i-1],r[i+1]=r[i]+ge.distanceTo(_e);let i=new b(r,2,1);return e.setAttribute(`instanceDistanceStart`,new x(i,1,0)),e.setAttribute(`instanceDistanceEnd`,new x(i,1,1)),this}raycast(e,t){let n=this.material.worldUnits,r=e.camera;r===null&&!n&&console.error(`LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.`);let i=e.params.Line2===void 0?0:e.params.Line2.threshold||0;H=e.ray;let a=this.matrixWorld,o=this.geometry,s=this.material;U=s.linewidth+i,o.boundingSphere===null&&o.computeBoundingSphere(),B.copy(o.boundingSphere).applyMatrix4(a);let c;if(c=n?U*.5:xe(r,Math.max(r.near,B.distanceToPoint(H.origin)),s.resolution),B.radius+=c,H.intersectsSphere(B)===!1)return;o.boundingBox===null&&o.computeBoundingBox(),z.copy(o.boundingBox).applyMatrix4(a);let l;l=n?U*.5:xe(r,Math.max(r.near,z.distanceToPoint(H.origin)),s.resolution),z.expandByScalar(l),H.intersectsBox(z)!==!1&&(n?Se(this,t):Ce(this,r,t))}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(he),this.material.uniforms.resolution.value.set(he.z,he.w))}},Te=class extends we{constructor(e=new pe,t=new me({color:Math.random()*16777215})){super(e,t),this.isLine2=!0,this.type=`Line2`}},W=e(t()),G=W.forwardRef(function({points:e,color:t=16777215,vertexColors:n,linewidth:r,lineWidth:i,segments:a,dashed:o,...s},l){var u;let d=D(e=>e.size),f=W.useMemo(()=>a?new we:new Te,[a]),[m]=W.useState(()=>new me),h=(n==null||(u=n[0])==null?void 0:u.length)===4?4:3,g=W.useMemo(()=>{let r=a?new fe:new pe,i=e.map(e=>{let t=Array.isArray(e);return e instanceof w||e instanceof p?[e.x,e.y,e.z]:e instanceof y?[e.x,e.y,0]:t&&e.length===3?[e[0],e[1],e[2]]:t&&e.length===2?[e[0],e[1],0]:e});if(r.setPositions(i.flat()),n){t=16777215;let e=n.map(e=>e instanceof c?e.toArray():e);r.setColors(e.flat(),h)}return r},[e,a,n,h]);return W.useLayoutEffect(()=>{f.computeLineDistances()},[e,f]),W.useLayoutEffect(()=>{o?m.defines.USE_DASH=``:delete m.defines.USE_DASH,m.needsUpdate=!0},[o,m]),W.useEffect(()=>()=>{g.dispose(),m.dispose()},[g]),W.createElement(`primitive`,k({object:f,ref:l},s),W.createElement(`primitive`,{object:g,attach:`geometry`}),W.createElement(`primitive`,k({object:m,attach:`material`,color:t,vertexColors:!!n,resolution:[d.width,d.height],linewidth:r??i??1,dashed:o,transparent:h===4},s)))}),K=W.forwardRef(({threshold:e=15,geometry:t,...n},r)=>{let i=W.useRef(null);W.useImperativeHandle(r,()=>i.current,[]);let a=W.useMemo(()=>[0,0,0,1,0,0],[]),o=W.useRef(null),s=W.useRef(null);return W.useLayoutEffect(()=>{let n=i.current.parent,r=t??n?.geometry;if(!r||o.current===r&&s.current===e)return;o.current=r,s.current=e;let a=new _(r,e).attributes.position.array;i.current.geometry.setPositions(a),i.current.geometry.attributes.instanceStart.needsUpdate=!0,i.current.geometry.attributes.instanceEnd.needsUpdate=!0,i.current.computeLineDistances()}),W.createElement(G,k({segments:!0,points:a,ref:i,raycast:()=>null},n))}),q=1e-5;function Ee(e,t,n){let r=new C,i=n-q;return r.absarc(q,q,q,-Math.PI/2,-Math.PI,!0),r.absarc(q,t-i*2,q,Math.PI,Math.PI/2,!0),r.absarc(e-i*2,t-i*2,q,Math.PI/2,0,!0),r.absarc(e-i*2,q,q,0,-Math.PI/2,!0),r}var De=W.forwardRef(function({args:[e=1,t=1,n=1]=[],radius:r=.05,steps:i=1,smoothness:a=4,bevelSegments:o=4,creaseAngle:s=.4,children:c,...l},u){return W.createElement(`mesh`,k({ref:u},l),W.createElement(Oe,{args:[e,t,n],radius:r,steps:i,smoothness:a,bevelSegments:o,creaseAngle:s}),c)}),Oe=W.forwardRef(function({args:[e=1,t=1,n=1]=[],radius:r=.05,steps:i=1,smoothness:a=4,bevelSegments:o=4,creaseAngle:s=.4,...c},l){let u=W.useMemo(()=>Ee(e,t,r),[e,t,r]),d=W.useMemo(()=>({depth:n-r*2,bevelEnabled:!0,bevelSegments:o*2,steps:i,bevelSize:r-q,bevelThickness:r,curveSegments:a}),[n,r,a,o,i]),f=W.useRef(null);return W.useLayoutEffect(()=>{f.current&&(f.current.center(),re(f.current,s))},[u,d,s]),W.useImperativeHandle(l,()=>f.current),W.createElement(`extrudeGeometry`,k({ref:f,args:[u,d]},c))}),ke=W.forwardRef(({scale:e=10,frames:t=1/0,opacity:n=1,width:r=1,height:i=1,blur:a=1,near:o=0,far:s=10,resolution:l=512,smooth:f=!0,color:p=`#000000`,depthWrite:m=!1,renderOrder:h,..._},v)=>{let y=W.useRef(null),b=D(e=>e.scene),x=D(e=>e.gl),S=W.useRef(null);r*=Array.isArray(e)?e[0]:e||1,i*=Array.isArray(e)?e[1]:e||1;let[C,w,ne,T,O,A,j]=W.useMemo(()=>{let e=new d(l,l),t=new d(l,l);t.texture.generateMipmaps=e.texture.generateMipmaps=!1;let n=new g(r,i).rotateX(Math.PI/2),a=new u(n),o=new ee;o.depthTest=o.depthWrite=!1,o.onBeforeCompile=e=>{e.uniforms={...e.uniforms,ucolor:{value:new c(p)}},e.fragmentShader=e.fragmentShader.replace(`void main() {`,`uniform vec3 ucolor;
           void main() {
          `),e.fragmentShader=e.fragmentShader.replace(`vec4( vec3( 1.0 - fragCoordZ ), opacity );`,`vec4( ucolor * fragCoordZ * 2.0, ( 1.0 - fragCoordZ ) * 1.0 );`)};let s=new te(le),f=new te(ue);return f.depthTest=s.depthTest=!1,[e,n,o,a,s,f,t]},[l,r,i,e,p]),re=e=>{T.visible=!0,T.material=O,O.uniforms.tDiffuse.value=C.texture,O.uniforms.h.value=e*1/256,x.setRenderTarget(j),x.render(T,S.current),T.material=A,A.uniforms.tDiffuse.value=j.texture,A.uniforms.v.value=e*1/256,x.setRenderTarget(C),x.render(T,S.current),T.visible=!1},ie=0,M,N;return E(()=>{S.current&&(t===1/0||ie<t)&&(ie++,M=b.background,N=b.overrideMaterial,y.current.visible=!1,b.background=null,b.overrideMaterial=ne,x.setRenderTarget(C),x.render(b,S.current),re(a),f&&re(a*.4),x.setRenderTarget(null),y.current.visible=!0,b.overrideMaterial=N,b.background=M)}),W.useImperativeHandle(v,()=>y.current,[]),W.createElement(`group`,k({"rotation-x":Math.PI/2},_,{ref:y}),W.createElement(`mesh`,{renderOrder:h,geometry:w,scale:[1,-1,1],rotation:[-Math.PI/2,0,0]},W.createElement(`meshBasicMaterial`,{transparent:!0,map:C.texture,opacity:n,depthWrite:m})),W.createElement(`orthographicCamera`,{ref:S,args:[-r/2,r/2,i/2,-i/2,o,s]}))}),J=n(),Ae=new c(`#4fe39a`),je=new c(`#ffb04f`),Me=[{kind:`icosahedron`,position:[-6.4,2.6,-4.5],size:.9,speed:.12},{kind:`octahedron`,position:[6.2,2.9,-4.2],size:.85,speed:-.15},{kind:`dodecahedron`,position:[-4.2,4.3,-7.5],size:.8,speed:.1},{kind:`tetrahedron`,position:[4.6,4.6,-7.2],size:.9,speed:.18},{kind:`torus`,position:[.4,5.4,-9],size:.8,speed:-.08},{kind:`box`,position:[-7.6,-.4,-6.5],size:.7,speed:.14}];function Ne({kind:e,size:t}){switch(e){case`icosahedron`:return(0,J.jsx)(`icosahedronGeometry`,{args:[t,0]});case`octahedron`:return(0,J.jsx)(`octahedronGeometry`,{args:[t,0]});case`dodecahedron`:return(0,J.jsx)(`dodecahedronGeometry`,{args:[t,0]});case`tetrahedron`:return(0,J.jsx)(`tetrahedronGeometry`,{args:[t,0]});case`torus`:return(0,J.jsx)(`torusGeometry`,{args:[t,t*.3,8,20]});default:return(0,J.jsx)(`boxGeometry`,{args:[t*1.3,t*1.3,t*1.3]})}}function Pe({kind:e,position:t,size:n,speed:r,color:i,reducedMotion:a}){let o=(0,W.useRef)();return E((e,t)=>{!a&&o.current&&(o.current.rotation.x+=t*r,o.current.rotation.y+=t*r*1.4)}),(0,J.jsxs)(`mesh`,{ref:o,position:t,rotation:[.4,.6,0],children:[(0,J.jsx)(Ne,{kind:e,size:n}),(0,J.jsx)(`meshBasicMaterial`,{color:i,wireframe:!0,transparent:!0,opacity:.28})]})}function Fe({reducedMotion:e}){let t=(0,W.useRef)(),n=(0,W.useMemo)(()=>{let e=7,t=()=>(e=e*16807%2147483647,e/2147483647),n=new Float32Array(480);for(let e=0;e<160;e+=1)n[e*3]=(t()-.5)*22,n[e*3+1]=t()*9-2,n[e*3+2]=-t()*9-1.5;return n},[]);return E((n,r)=>{!e&&t.current&&(t.current.rotation.y+=r*.01)}),(0,J.jsxs)(`points`,{ref:t,children:[(0,J.jsx)(`bufferGeometry`,{children:(0,J.jsx)(`bufferAttribute`,{attach:`attributes-position`,args:[n,3]})}),(0,J.jsx)(`pointsMaterial`,{color:`#cfe0ff`,size:.05,sizeAttenuation:!0,transparent:!0,opacity:.55,depthWrite:!1})]})}function Ie({color:e,feedback:t,reducedMotion:n}){let r=(0,W.useRef)(),i=(0,W.useRef)({amount:0,color:Ae}),a=(0,W.useMemo)(()=>new c(e),[e]),o=D(e=>e.invalidate);return(0,W.useEffect)(()=>{i.current=t?{amount:1,color:t.kind===`correct`?Ae:je}:{amount:0,color:Ae},o()},[t,o]),E((e,t)=>{let o=r.current;if(!o)return;let s=i.current;n||(s.amount=Math.max(0,s.amount-t*.8)),o.color.copy(a).lerp(s.color,Math.min(1,s.amount*1.2))}),(0,J.jsxs)(`mesh`,{position:[0,-1.585,0],rotation:[Math.PI/2,0,0],children:[(0,J.jsx)(`torusGeometry`,{args:[3.42,.04,8,96]}),(0,J.jsx)(`meshBasicMaterial`,{ref:r,color:e,toneMapped:!1})]})}function Le({color:e,feedback:t,reducedMotion:n}){return(0,J.jsxs)(`group`,{children:[(0,J.jsxs)(`mesh`,{position:[0,-1.76,0],receiveShadow:!0,children:[(0,J.jsx)(`cylinderGeometry`,{args:[3.7,3.95,.34,6]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#141c42`,roughness:.55,metalness:.35})]}),(0,J.jsxs)(`mesh`,{position:[0,-1.6,0],children:[(0,J.jsx)(`cylinderGeometry`,{args:[3.45,3.45,.02,6]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#1c2756`,roughness:.7,metalness:.2})]}),(0,J.jsx)(`polarGridHelper`,{args:[3.25,6,4,72,`#3a4c8f`,`#2a3972`],position:[0,-1.585,0]}),(0,J.jsx)(Ie,{color:e,feedback:t,reducedMotion:n}),Me.map(t=>(0,J.jsx)(Pe,{...t,color:e,reducedMotion:n},t.kind)),(0,J.jsx)(Fe,{reducedMotion:n})]})}function Re(){let e=new Map,t=new Map,n=new Set,r=[],i=null,a=()=>{r=[...e.entries()],n.forEach(e=>e())};return{set(t,n){e.set(t,n),a()},remove(n){e.delete(n),t.delete(n),a()},subscribe(e){return n.add(e),()=>n.delete(e)},getSnapshot:()=>r,labels:e,elements:t,attach(e,n){t.set(e,n),i?.()},detach(e){t.delete(e)},setInvalidate(e){i=e}}}var ze=(0,W.createContext)(null);function Y({position:e,children:t,tone:n=``,size:r=``}){let i=(0,W.useContext)(ze),a=(0,W.useRef)(null),o=(0,W.useId)();return(0,W.useEffect)(()=>{if(i&&a.current)return i.set(o,{object:a.current,text:t,tone:n,size:r}),()=>i.remove(o)},[i,o,t,n,r]),(0,J.jsx)(`group`,{ref:a,position:e})}var X=new w;function Be({store:e}){let t=D(e=>e.invalidate);return(0,W.useEffect)(()=>(e.setInvalidate(t),()=>e.setInvalidate(null)),[e,t]),E(({camera:t,size:n})=>{for(let[r,i]of e.labels){let a=e.elements.get(r);if(!a||!i.object)continue;i.object.getWorldPosition(X).project(t);let o=(X.x*.5+.5)*n.width,s=(-X.y*.5+.5)*n.height;a.style.transform=`translate(${o.toFixed(1)}px, ${s.toFixed(1)}px) translate(-50%, -50%)`,a.style.visibility=X.z>1?`hidden`:`visible`}}),null}function Ve({store:e}){let t=(0,W.useSyncExternalStore)(e.subscribe,e.getSnapshot,e.getSnapshot);return(0,J.jsx)(`div`,{className:`mm-labels`,"aria-hidden":`true`,children:t.map(([t,n])=>(0,J.jsx)(`span`,{ref:n=>{n?e.attach(t,n):e.detach(t)},className:`mm-tag ${n.tone?`is-${n.tone}`:``} ${n.size?`is-${n.size}`:``}`,children:n.text},t))})}var Z=`#e9f0ff`,He=`#8ea0cf`,Ue=12;function We({color:e,glyph:t,reducedMotion:n}){let r=(0,W.useRef)(),i=(0,W.useRef)();return E((e,t)=>{n||(r.current&&(r.current.rotation.y+=t*.35),i.current&&(i.current.rotation.y-=t*.18,i.current.rotation.x+=t*.07))}),(0,J.jsxs)(`group`,{position:[0,.2,0],children:[(0,J.jsxs)(`mesh`,{ref:r,rotation:[.35,0,.2],castShadow:!0,children:[(0,J.jsx)(`icosahedronGeometry`,{args:[1.05,0]}),(0,J.jsx)(`meshStandardMaterial`,{color:e,roughness:.32,metalness:.25,flatShading:!0,emissive:e,emissiveIntensity:.12})]}),(0,J.jsxs)(`mesh`,{ref:i,children:[(0,J.jsx)(`icosahedronGeometry`,{args:[1.55,1]}),(0,J.jsx)(`meshBasicMaterial`,{color:Z,wireframe:!0,transparent:!0,opacity:.16})]}),t&&(0,J.jsx)(Y,{position:[0,1.95,0],tone:`glyph`,children:t})]})}function Ge({visual:e,color:t}){let{cols:n,rows:r,filled:i}=e,a=Math.min(4.8/n,3.4/r),o=a*.84,s=[];for(let e=0;e<r;e+=1)for(let t=0;t<n;t+=1){let o=e*n+t;s.push({index:o,on:o<i,position:[(t-(n-1)/2)*a,((r-1)/2-e)*a+.55,0]})}return(0,J.jsx)(`group`,{children:(0,J.jsxs)(N,{limit:s.length,children:[(0,J.jsx)(`boxGeometry`,{args:[o,o,.22]}),(0,J.jsx)(`meshStandardMaterial`,{roughness:.45,metalness:.1}),s.map(e=>(0,J.jsx)(ae,{position:e.position,color:e.on?t:`#6b7bb8`,scale:e.on?1:[1,1,.45]},e.index))]})})}function Ke({visual:e,color:t}){let{n}=e,r=2.6/n,i=r*.92,a=new c(t),o=[];for(let e=0;e<n;e+=1)for(let t=0;t<n;t+=1)for(let i=0;i<n;i+=1){let s=a.clone().offsetHSL(0,0,(t-(n-1)/2)*.08);o.push({key:`${e}-${t}-${i}`,position:[(e-(n-1)/2)*r,(t-(n-1)/2)*r+.15,(i-(n-1)/2)*r],color:`#${s.getHexString()}`})}return(0,J.jsxs)(`group`,{rotation:[.35,-.6,0],children:[(0,J.jsxs)(N,{limit:o.length,castShadow:!0,children:[(0,J.jsx)(`boxGeometry`,{args:[i,i,i]}),(0,J.jsx)(`meshStandardMaterial`,{roughness:.4,metalness:.15}),o.map(e=>(0,J.jsx)(ae,{position:e.position,color:e.color},e.key))]}),(0,J.jsx)(Y,{position:[0,-1.4,1.5],tone:`soft`,children:`${n} × ${n} × ${n}`})]})}function qe({visual:e,color:t}){let n=Math.max(e.left.length,e.right.length),r=n>14?`sm`:n>8?`md`:``,i=[{x:-2.15,text:e.left},{x:2.15,text:e.right}];return(0,J.jsxs)(`group`,{position:[0,-.1,0],children:[(0,J.jsxs)(`mesh`,{position:[0,-1.38,0],children:[(0,J.jsx)(`cylinderGeometry`,{args:[.85,1,.16,32]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#2b3a74`,roughness:.5,metalness:.4})]}),(0,J.jsxs)(`mesh`,{position:[0,-.32,0],children:[(0,J.jsx)(`boxGeometry`,{args:[.18,2,.18]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#3c4f94`,roughness:.45,metalness:.4})]}),(0,J.jsxs)(`mesh`,{position:[0,.82,0],children:[(0,J.jsx)(`coneGeometry`,{args:[.3,.42,3]}),(0,J.jsx)(`meshStandardMaterial`,{color:t,roughness:.35,metalness:.3})]}),(0,J.jsxs)(`mesh`,{position:[0,1.07,0],castShadow:!0,children:[(0,J.jsx)(`boxGeometry`,{args:[5,.12,.26]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#c9d6ff`,roughness:.3,metalness:.55})]}),i.map(e=>(0,J.jsxs)(`group`,{position:[e.x,0,0],children:[(0,J.jsx)(G,{points:[[0,1.05,0],[-.62,.02,0]],color:He,lineWidth:1.2}),(0,J.jsx)(G,{points:[[0,1.05,0],[.62,.02,0]],color:He,lineWidth:1.2}),(0,J.jsxs)(`mesh`,{position:[0,0,0],castShadow:!0,children:[(0,J.jsx)(`cylinderGeometry`,{args:[.78,.66,.1,40]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#9fb2ec`,roughness:.3,metalness:.6})]}),(0,J.jsxs)(`mesh`,{position:[0,.25,0],children:[(0,J.jsx)(`boxGeometry`,{args:[1.3,.4,.4]}),(0,J.jsx)(`meshStandardMaterial`,{color:t,roughness:.4,metalness:.1})]}),(0,J.jsx)(Y,{position:[0,.78,0],tone:`plate`,size:r,children:e.text})]},e.x)),(0,J.jsx)(Y,{position:[0,1.5,0],tone:`soft`,children:`=`})]})}function Je(e){let t=(0,W.useRef)(null);return(0,W.useMemo)(()=>({onPointerDown:e=>{e.stopPropagation(),t.current={x:e.clientX,y:e.clientY,id:e.pointerId}},onPointerUp:n=>{n.stopPropagation();let r=t.current;t.current=null,r&&r.id===n.pointerId&&(Math.hypot(n.clientX-r.x,n.clientY-r.y)>Ue||e?.())},onPointerCancel:()=>{t.current=null}}),[e])}function Ye({point:e,position:t,color:n,pickable:r,state:i,onPick:a}){let[o,s]=(0,W.useState)(!1),c=r&&!e.fixed;A(o&&c);let l=Je(c?()=>a(e.label):null),u=i===`right`?`right`:i===`wrong`?`wrong`:e.fixed?`fixed`:``,d=i===`right`?`#4fe39a`:i===`wrong`?`#ffb04f`:e.fixed?`#ffffff`:n;return(0,J.jsxs)(`group`,{position:t,children:[(0,J.jsxs)(`mesh`,{scale:o&&c?1.35:1,children:[(0,J.jsx)(`sphereGeometry`,{args:[.12,20,14]}),(0,J.jsx)(`meshStandardMaterial`,{color:d,emissive:d,emissiveIntensity:.35,roughness:.3})]}),c&&(0,J.jsxs)(`mesh`,{...l,onPointerOver:e=>{e.stopPropagation(),s(!0)},onPointerOut:()=>s(!1),children:[(0,J.jsx)(`sphereGeometry`,{args:[.36,10,8]}),(0,J.jsx)(`meshBasicMaterial`,{transparent:!0,opacity:0,depthWrite:!1})]}),(0,J.jsx)(Y,{position:[.32,.3,0],tone:u||`point`,children:e.label})]})}function Q(e,t,n){let r=[];for(let i=Math.ceil(e/n)*n;i<=t+1e-9;i+=n)r.push(Math.round(i*1e3)/1e3);return r}function Xe({m:e,b:t},[n,r],[i,a]){let o=n,s=r;if(e!==0){let c=(i-t)/e,l=(a-t)/e;o=Math.max(n,Math.min(c,l)),s=Math.min(r,Math.max(c,l))}return o<s?[[o,e*o+t],[s,e*s+t]]:null}function Ze({visual:e,color:t,pickable:n,onPick:r,reveal:i}){let{x:a,y:o}=e,s={x:e.step?.x??1,y:e.step?.y??1},c=5.4/(a[1]-a[0]),l=3.9/(o[1]-o[0]);e.step||(c=l=Math.min(c,l));let u=(a[0]+a[1])/2,d=(o[0]+o[1])/2,f=(e,t,n=.03)=>[(e-u)*c,(t-d)*l+.35,n],p=(a[1]-a[0])*c,m=(o[1]-o[0])*l,h=[];for(let e of Q(a[0],a[1],s.x))h.push(...f(e,o[0],.01),...f(e,o[1],.01));for(let e of Q(o[0],o[1],s.y))h.push(...f(a[0],e,.01),...f(a[1],e,.01));let g=new Float32Array(h),_=Q(a[0],a[1],s.x).filter((e,t,n)=>e!==0&&(n.length<=13||t%2==0)),v=Q(o[0],o[1],s.y).filter((e,t,n)=>e!==0&&(n.length<=13||t%2==0)),y=o[0]<=0&&o[1]>=0,b=a[0]<=0&&a[1]>=0,x=y?0:o[0],S=b?0:a[0],C=[t,`#ffd25e`,`#ff7cc4`],w=e=>i?e===i.answer?`right`:e===i.chosen?`wrong`:null:null;return(0,J.jsxs)(`group`,{children:[(0,J.jsxs)(`mesh`,{position:[0,.35,-.06],children:[(0,J.jsx)(`boxGeometry`,{args:[p+.7,m+.7,.08]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#101839`,roughness:.6,metalness:.2,transparent:!0,opacity:.92})]}),(0,J.jsxs)(`lineSegments`,{children:[(0,J.jsx)(`bufferGeometry`,{children:(0,J.jsx)(`bufferAttribute`,{attach:`attributes-position`,args:[g,3]})}),(0,J.jsx)(`lineBasicMaterial`,{color:`#33447e`})]}),(0,J.jsx)(G,{points:[f(a[0],x),f(a[1],x)],color:Z,lineWidth:2}),(0,J.jsx)(G,{points:[f(S,o[0]),f(S,o[1])],color:Z,lineWidth:2}),(0,J.jsx)(Y,{position:f(a[1],x,.05).map((e,t)=>t===0?e+.22:e),tone:`axis`,children:`x`}),(0,J.jsx)(Y,{position:f(S,o[1],.05).map((e,t)=>t===1?e+.22:e),tone:`axis`,children:`y`}),_.map(e=>(0,J.jsx)(Y,{position:f(e,x).map((e,t)=>t===1?e-.2:e),tone:`tick`,children:String(e).replace(`-`,`−`)},`x${e}`)),v.map(e=>(0,J.jsx)(Y,{position:f(S,e).map((e,t)=>t===0?e-.24:e),tone:`tick`,children:String(e).replace(`-`,`−`)},`y${e}`)),(e.lines??[]).map((e,t)=>{let n=Xe(e,a,o);return n?(0,J.jsxs)(`group`,{children:[(0,J.jsx)(G,{points:[f(...n[0],.04),f(...n[1],.04)],color:C[t%3],lineWidth:3}),e.label&&(0,J.jsx)(Y,{position:f(n[1][0],n[1][1],.06).map((e,t)=>t===0?e-.25:t===1?e-.1:e),tone:`line`,children:e.label})]},e.label??t):null}),(e.points??[]).map(e=>(0,J.jsx)(Ye,{point:e,position:f(e.x,e.y,.08),color:t,pickable:n,state:w(e.label),onPick:r},e.label))]})}function Qe({visual:e,color:t}){let n=(0,W.useMemo)(()=>{let t=[],n=[];for(let r of e.polygons??[])for(let[e,i]of r.points)t.push(e),n.push(i);for(let[r,i,a,o]of e.segments??[])t.push(r,a),n.push(i,o);for(let r of e.circles??[])t.push(r.x-r.r,r.x+r.r),n.push(r.y-r.r,r.y+r.r);let r=Math.min(...t),i=Math.max(...t),a=Math.min(...n),o=Math.max(...n),s=Math.min(4.6/(i-r||1),3.3/(o-a||1));return{scale:s,cx:(r+i)/2,cy:(a+o)/2,width:(i-r)*s,height:(o-a)*s}},[e]),{scale:r,cx:i,cy:a}=n,o=(e,t,n=.02)=>[(e-i)*r,(t-a)*r+.35,n],s=(0,W.useMemo)(()=>(e.polygons??[]).map(e=>{let t=new C;return e.points.forEach(([e,n],o)=>{let[s,c]=[(e-i)*r,(n-a)*r+.35];o===0?t.moveTo(s,c):t.lineTo(s,c)}),t.closePath(),t}),[e,i,a,r]),c={a:t,b:`#ffd25e`};return(0,J.jsxs)(`group`,{children:[(0,J.jsxs)(`mesh`,{position:[0,.35,-.08],children:[(0,J.jsx)(`boxGeometry`,{args:[n.width+1.6,n.height+1.4,.08]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#101839`,roughness:.6,metalness:.2,transparent:!0,opacity:.9})]}),(e.polygons??[]).map((e,n)=>{let r=c[e.tone]??t,i=[...e.points,e.points[0]].map(([e,t])=>o(e,t,.03));return(0,J.jsxs)(`group`,{children:[(0,J.jsxs)(`mesh`,{children:[(0,J.jsx)(`shapeGeometry`,{args:[s[n]]}),(0,J.jsx)(`meshStandardMaterial`,{color:r,transparent:!0,opacity:.38,side:2,roughness:.5})]}),(0,J.jsx)(G,{points:i,color:r,lineWidth:2.6})]},n)}),(e.circles??[]).map((e,n)=>{let i=Array.from({length:73},(t,n)=>{let r=n/72*Math.PI*2;return o(e.x+e.r*Math.cos(r),e.y+e.r*Math.sin(r),.03)});return(0,J.jsxs)(`group`,{children:[(0,J.jsxs)(`mesh`,{position:o(e.x,e.y,0),children:[(0,J.jsx)(`circleGeometry`,{args:[e.r*r,64]}),(0,J.jsx)(`meshStandardMaterial`,{color:t,transparent:!0,opacity:.3,roughness:.5})]}),(0,J.jsx)(G,{points:i,color:t,lineWidth:2.6}),(0,J.jsxs)(`mesh`,{position:o(e.x,e.y,.04),children:[(0,J.jsx)(`circleGeometry`,{args:[.06,16]}),(0,J.jsx)(`meshBasicMaterial`,{color:Z})]})]},`c${n}`)}),(e.segments??[]).map(([t,n,r,i],a)=>(0,J.jsx)(G,{points:[o(t,n,.04),o(r,i,.04)],color:Z,lineWidth:2,dashed:(e.dashed??[]).includes(a),dashSize:.12,gapSize:.08},`s${a}`)),(e.labels??[]).map((e,t)=>(0,J.jsx)(Y,{position:o(e.x,e.y,.08),children:e.text},`l${t}`))]})}function $({color:e,opacity:t=.92}){return(0,J.jsx)(`meshStandardMaterial`,{color:e,roughness:.35,metalness:.15,transparent:t<1,opacity:t,depthWrite:t>=.9})}function $e({size:e,labels:t,color:n}){let r=3.1/Math.max(e.l,e.w,e.h),[i,a,o]=[e.l*r,e.h*r,e.w*r];return(0,J.jsxs)(`group`,{rotation:[.28,-.55,0],position:[0,.5,0],children:[(0,J.jsxs)(`mesh`,{castShadow:!0,children:[(0,J.jsx)(`boxGeometry`,{args:[i,a,o]}),(0,J.jsx)($,{color:n}),(0,J.jsx)(K,{color:Z})]}),t?.l&&(0,J.jsx)(Y,{position:[0,-a/2-.25,o/2+.2],children:t.l}),t?.w&&(0,J.jsx)(Y,{position:[i/2+.45,-a/2-.1,-o/4],children:t.w}),t?.h&&(0,J.jsx)(Y,{position:[-i/2-.5,0,o/2],children:t.h})]})}function et({size:e,color:t}){let n=(0,W.useMemo)(()=>{let t=3.2/Math.max(e.base,e.height,e.length),n=new C;n.moveTo(-e.base/2*t,0),n.lineTo(e.base/2*t,0),n.lineTo(0,e.height*t),n.closePath();let r=new s(n,{depth:e.length*t,bevelEnabled:!1});return r.center(),r},[e]);return(0,J.jsx)(`group`,{rotation:[.3,-.75,0],position:[0,.6,0],children:(0,J.jsxs)(`mesh`,{geometry:n,castShadow:!0,children:[(0,J.jsx)($,{color:t,opacity:.82}),(0,J.jsx)(K,{color:Z,threshold:15})]})})}function tt({size:e,labels:t,color:n}){let r=3.2/Math.max(e.r*2,e.h),i=e.r*r,a=e.h*r;return(0,J.jsxs)(`group`,{rotation:[.22,0,0],position:[0,.25,0],children:[(0,J.jsxs)(`mesh`,{castShadow:!0,children:[(0,J.jsx)(`cylinderGeometry`,{args:[i,i,a,48]}),(0,J.jsx)($,{color:n,opacity:.85}),(0,J.jsx)(K,{color:Z,threshold:15})]}),(0,J.jsx)(G,{points:[[0,a/2+.01,0],[i,a/2+.01,0]],color:Z,lineWidth:2.4}),(0,J.jsx)(G,{points:[[i+.25,-a/2,0],[i+.25,a/2,0]],color:Z,lineWidth:1.6,dashed:!0,dashSize:.1,gapSize:.07}),t?.r&&(0,J.jsx)(Y,{position:[i/2,a/2+.3,0],children:t.r}),t?.h&&(0,J.jsx)(Y,{position:[i+.7,0,0],children:t.h})]})}function nt({labels:e,color:t}){let n=1.55;return(0,J.jsxs)(`group`,{position:[0,.3,0],children:[(0,J.jsxs)(`mesh`,{castShadow:!0,children:[(0,J.jsx)(`sphereGeometry`,{args:[n,40,28]}),(0,J.jsx)($,{color:t,opacity:.5})]}),(0,J.jsxs)(`mesh`,{rotation:[Math.PI/2,0,0],children:[(0,J.jsx)(`torusGeometry`,{args:[n,.012,6,80]}),(0,J.jsx)(`meshBasicMaterial`,{color:Z,transparent:!0,opacity:.6})]}),(0,J.jsxs)(`mesh`,{children:[(0,J.jsx)(`sphereGeometry`,{args:[.06,12,8]}),(0,J.jsx)(`meshBasicMaterial`,{color:Z})]}),(0,J.jsx)(G,{points:[[0,0,0],[n,0,0]],color:Z,lineWidth:2.4}),e?.r&&(0,J.jsx)(Y,{position:[n/2,.28,0],children:e.r})]})}function rt({size:e,labels:t,color:n}){let r=Math.sqrt(e.slant**2-e.r**2),i=3.2/Math.max(e.r*2,r),a=e.r*i,o=r*i;return(0,J.jsxs)(`group`,{rotation:[.18,0,0],position:[0,.2,0],children:[(0,J.jsxs)(`mesh`,{castShadow:!0,children:[(0,J.jsx)(`coneGeometry`,{args:[a,o,48]}),(0,J.jsx)($,{color:n,opacity:.82}),(0,J.jsx)(K,{color:Z,threshold:15})]}),(0,J.jsx)(G,{points:[[0,o/2,0],[a,-o/2,0]],color:Z,lineWidth:2.4}),(0,J.jsx)(G,{points:[[0,-o/2+.01,0],[-a,-o/2+.01,0]],color:Z,lineWidth:2.4}),t?.slant&&(0,J.jsx)(Y,{position:[a/2+.45,.1,0],children:t.slant}),t?.r&&(0,J.jsx)(Y,{position:[-a/2,-o/2-.3,0],children:t.r})]})}function it({visual:e,color:t}){switch(e.shape){case`cuboid`:return(0,J.jsx)($e,{size:e.size,labels:e.labels,color:t});case`prism`:return(0,J.jsx)(et,{size:e.size,color:t});case`cylinder`:return(0,J.jsx)(tt,{size:e.size,labels:e.labels,color:t});case`sphere`:return(0,J.jsx)(nt,{labels:e.labels,color:t});case`cone`:return(0,J.jsx)(rt,{size:e.size,labels:e.labels,color:t});default:return null}}function at({visual:e,color:t,reducedMotion:n}){let r=(0,W.useRef)(),i=(0,W.useRef)(+!!n),a=Math.max(...e.data.map(e=>e.value)),o=Math.min(1.1,5/e.data.length),s=e=>e/a*2.7;return E((e,t)=>{i.current>=1||!r.current||(i.current=Math.min(1,i.current+t*1.8),r.current.scale.y=1-(1-i.current)**3)}),(0,J.jsxs)(`group`,{position:[0,-1.25,0],rotation:[0,-.2,0],children:[(0,J.jsxs)(`mesh`,{position:[0,-.06,0],receiveShadow:!0,children:[(0,J.jsx)(`boxGeometry`,{args:[o*e.data.length+.4,.12,1.1]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#26336a`,roughness:.6})]}),(0,J.jsx)(`group`,{ref:r,scale:[1,n?1:.001,1],children:e.data.map((n,r)=>{let i=(r-(e.data.length-1)/2)*o,a=s(n.value);return(0,J.jsxs)(`mesh`,{position:[i,a/2,0],castShadow:!0,children:[(0,J.jsx)(`boxGeometry`,{args:[o*.6,a,.6]}),(0,J.jsx)(`meshStandardMaterial`,{color:t,roughness:.35,metalness:.1})]},n.label)})}),e.data.map((t,n)=>{let r=(n-(e.data.length-1)/2)*o;return(0,J.jsxs)(`group`,{children:[(0,J.jsx)(Y,{position:[r,s(t.value)+.25,0],tone:`value`,children:t.value}),(0,J.jsx)(Y,{position:[r,-.32,.55],tone:`tick`,children:t.label})]},`l${t.label}`)})]})}var ot=[[0,-1.6,0],[.62,-1.45,0],[-.31,-1.45,.54],[-.31,-1.45,-.54],[-.62,-1.45,0],[.31,-1.45,.54],[.31,-1.45,-.54],[.2,-.95,.15],[-.25,-.95,.2],[.02,-.95,-.3],[1.15,-1.1,.3],[-1.15,-1.1,-.3]];function st({visual:e}){let t=[],n=e.groups.map(e=>e.count);for(;n.some(e=>e>0);)e.groups.forEach((e,r)=>{n[r]>0&&(t.push(e.color),--n[r])});return(0,J.jsxs)(`group`,{position:[0,.75,0],children:[(0,J.jsxs)(`mesh`,{children:[(0,J.jsx)(`sphereGeometry`,{args:[1.95,40,20,0,Math.PI*2,Math.PI/2,Math.PI/2]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#bcd4ff`,transparent:!0,opacity:.18,roughness:.1,metalness:.1,side:2,depthWrite:!1})]}),(0,J.jsxs)(`mesh`,{rotation:[Math.PI/2,0,0],children:[(0,J.jsx)(`torusGeometry`,{args:[1.95,.03,8,80]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#d5e3ff`,roughness:.2})]}),t.slice(0,ot.length).map((e,t)=>(0,J.jsxs)(`mesh`,{position:ot[t],castShadow:!0,children:[(0,J.jsx)(`sphereGeometry`,{args:[.29,24,16]}),(0,J.jsx)(`meshStandardMaterial`,{color:e,roughness:.15,metalness:.1})]},t)),(0,J.jsx)(Y,{position:[0,-2.25,0],tone:`legend`,children:e.groups.map(e=>(0,J.jsxs)(`span`,{children:[(0,J.jsx)(`i`,{style:{background:e.color}}),e.count,` `,e.name]},e.name))})]})}var ct={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]},lt=[{value:1,normal:[0,0,1],u:[1,0,0],v:[0,1,0]},{value:6,normal:[0,0,-1],u:[-1,0,0],v:[0,1,0]},{value:2,normal:[0,1,0],u:[1,0,0],v:[0,0,-1]},{value:5,normal:[0,-1,0],u:[1,0,0],v:[0,0,1]},{value:3,normal:[1,0,0],u:[0,0,-1],v:[0,1,0]},{value:4,normal:[-1,0,0],u:[0,0,1],v:[0,1,0]}];function ut({position:e,rotation:t}){let n=1.1,r=(0,W.useMemo)(()=>lt.flatMap(e=>ct[e.value].map(([t,r])=>[0,1,2].map(i=>e.normal[i]*.555+(e.u[i]*t+e.v[i]*r)*n*.25))),[]);return(0,J.jsxs)(`group`,{position:e,rotation:t,children:[(0,J.jsx)(De,{args:[n,n,n],radius:.12,smoothness:3,castShadow:!0,children:(0,J.jsx)(`meshStandardMaterial`,{color:`#f5f7ff`,roughness:.35})}),(0,J.jsxs)(N,{limit:21,children:[(0,J.jsx)(`sphereGeometry`,{args:[.085,12,8]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#1b2a49`,roughness:.5}),r.map((e,t)=>(0,J.jsx)(ae,{position:e},t))]})]})}function dt({visual:e}){let t=[];e.coin&&t.push(`coin`);for(let n=0;n<e.dice;n+=1)t.push(`die${n}`);return(0,J.jsx)(`group`,{position:[0,.1,0],children:t.map((e,n)=>{let r=(n-(t.length-1)/2)*2.1;return e===`coin`?(0,J.jsxs)(`group`,{position:[r,0,0],rotation:[Math.PI/2-.35,0,.2],children:[(0,J.jsxs)(`mesh`,{castShadow:!0,children:[(0,J.jsx)(`cylinderGeometry`,{args:[.72,.72,.1,48]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#ffc93c`,roughness:.3,metalness:.7})]}),(0,J.jsxs)(`mesh`,{position:[0,.06,0],rotation:[Math.PI/2,0,0],children:[(0,J.jsx)(`torusGeometry`,{args:[.55,.03,8,48]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#e2a92a`,roughness:.3,metalness:.7})]})]},e):(0,J.jsx)(ut,{position:[r,0,0],rotation:[.5+n*.3,.7-n*.5,.1]},e)})})}function ft({visual:e}){let t=1.15,n=e.squares,r=[];for(let e=0;e<n;e+=1){let i=(e-(n-1)/2)*t;r.push({position:[i,t/2,0],rotation:[0,0,Math.PI/2]}),r.push({position:[i,-1.15/2,0],rotation:[0,0,Math.PI/2]})}for(let e=0;e<=n;e+=1)r.push({position:[(e-n/2)*t,0,0],rotation:[0,0,0]});return(0,J.jsxs)(`group`,{position:[0,.75,0],rotation:[-.25,0,0],children:[r.map((e,n)=>(0,J.jsxs)(`group`,{position:e.position,rotation:e.rotation,children:[(0,J.jsxs)(`mesh`,{castShadow:!0,children:[(0,J.jsx)(`boxGeometry`,{args:[.07,t*.9,.07]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#e8c48f`,roughness:.7})]}),(0,J.jsxs)(`mesh`,{position:[0,t*.45,0],children:[(0,J.jsx)(`sphereGeometry`,{args:[.07,10,8]}),(0,J.jsx)(`meshStandardMaterial`,{color:`#ff5f6d`,roughness:.6})]})]},n)),(0,J.jsx)(Y,{position:[0,-1.15/2-.45,0],tone:`soft`,children:`${n} squares · ${3*n+1} matches`})]})}function pt({visual:e,color:t,glyph:n,reducedMotion:r,pickable:i,onPick:a,reveal:o}){if(!e)return(0,J.jsx)(We,{color:t,glyph:n,reducedMotion:r});switch(e.type){case`tiles`:return(0,J.jsx)(Ge,{visual:e,color:t});case`cubes`:return(0,J.jsx)(Ke,{visual:e,color:t});case`balance`:return(0,J.jsx)(qe,{visual:e,color:t});case`coords`:return(0,J.jsx)(Ze,{visual:e,color:t,pickable:i,onPick:a,reveal:o});case`flat`:return(0,J.jsx)(Qe,{visual:e,color:t});case`solid`:return(0,J.jsx)(it,{visual:e,color:t});case`bars`:return(0,J.jsx)(at,{visual:e,color:t,reducedMotion:r});case`marbles`:return(0,J.jsx)(st,{visual:e});case`dice`:return(0,J.jsx)(dt,{visual:e});case`matches`:return(0,J.jsx)(ft,{visual:e});default:return(0,J.jsx)(We,{color:t,glyph:n,reducedMotion:r})}}var mt=(0,W.memo)(pt),ht=38,gt=9.6,_t=9;function vt(e){return document.addEventListener(`visibilitychange`,e),()=>document.removeEventListener(`visibilitychange`,e)}var yt=()=>document.visibilityState!==`hidden`;function bt(){let e=D(e=>e.size),t=e.width/Math.max(1,e.height),n=2*Math.atan(_t/2/(gt*t))*180/Math.PI;return(0,J.jsx)(M,{makeDefault:!0,position:[0,2.1,gt],fov:Math.min(70,Math.max(ht,n)),near:.1,far:60})}var xt=e=>1+2.2*(e-1)**3+1.2*(e-1)**2;function St({children:e,feedback:t,reducedMotion:n}){let r=(0,W.useRef)(),i=(0,W.useRef)({appear:+!!n,hop:0,hopVelocity:0,shake:0,phase:0});return(0,W.useEffect)(()=>{t&&!n&&(t.kind===`correct`?i.current.hopVelocity=4.2:i.current.shake=1)},[t,n]),E((e,t)=>{let a=r.current;if(!a)return;let o=i.current;if(n){a.scale.setScalar(1),a.position.set(0,0,0);return}let s=Math.min(t,1/30);o.appear=Math.min(1,o.appear+s*2.6),o.hopVelocity+=(-60*o.hop-7*o.hopVelocity)*s,o.hop+=o.hopVelocity*s,o.shake=Math.max(0,o.shake-s*2.4);let c=e.clock.elapsedTime;a.scale.setScalar(Math.max(.001,xt(o.appear))),a.position.set(Math.sin(c*42)*o.shake*.09,Math.sin(c*1.3+o.phase)*.05+Math.max(0,o.hop)*.18,0)}),(0,J.jsx)(`group`,{ref:r,children:e})}function Ct({resetKey:e,controls:t}){let n=D(e=>e.invalidate);return(0,W.useEffect)(()=>{t.current?.reset(),n()},[e,t,n]),null}var wt=class extends W.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}componentDidCatch(e){console.error(`[Math Master] 3D view could not start (WebGL unavailable?)`,e)}render(){return this.state.failed?this.props.fallback:this.props.children}};function Tt({level:e,visual:t,figureKey:n,feedback:a,pickable:o,onPick:s,reveal:c,fallback:l,loadingLabel:u}){let d=r(),f=(0,W.useSyncExternalStore)(vt,yt,()=>!0),[p,m]=(0,W.useState)(!1),[h]=(0,W.useState)(Re),g=(0,W.useCallback)(()=>m(!0),[]),_=(0,W.useRef)(),v=oe(t);return(0,J.jsxs)(wt,{fallback:l,children:[(0,J.jsxs)(O,{className:`mm-canvas`,frameloop:f?d?`demand`:`always`:`never`,dpr:[1,1.75],gl:{antialias:!0,alpha:!0,powerPreference:`high-performance`},children:[(0,J.jsx)(bt,{}),(0,J.jsx)(`hemisphereLight`,{args:[`#dfe8ff`,`#141a3a`,.75]}),(0,J.jsx)(`ambientLight`,{intensity:.3}),(0,J.jsx)(`directionalLight`,{position:[4,7,6],intensity:1.7,color:`#fff4e2`}),(0,J.jsx)(`directionalLight`,{position:[-5,3,-4],intensity:.9,color:e.color}),(0,J.jsx)(Le,{color:e.color,feedback:a,reducedMotion:d}),(0,J.jsx)(ze.Provider,{value:h,children:(0,J.jsx)(St,{feedback:a,reducedMotion:d,children:(0,J.jsx)(mt,{visual:t,color:e.color,glyph:e.glyph,reducedMotion:d,pickable:o,onPick:s,reveal:c})},n)}),(0,J.jsx)(Be,{store:h}),(0,J.jsx)(ke,{position:[0,-1.57,0],scale:7,blur:2.4,opacity:.55,far:4,resolution:256,color:`#000010`}),(0,J.jsx)(ie,{ref:_,makeDefault:!0,enablePan:!1,enableDamping:!d,dampingFactor:.08,rotateSpeed:.7,minDistance:6,maxDistance:13,target:[0,.35,0],minPolarAngle:Math.PI/3.6,maxPolarAngle:Math.PI/1.85,minAzimuthAngle:v?-.55:-1/0,maxAzimuthAngle:v?.55:1/0}),(0,J.jsx)(Ct,{resetKey:n,controls:_}),(0,J.jsx)(se,{onReady:g})]}),(0,J.jsx)(Ve,{store:h}),!p&&(0,J.jsx)(i,{label:u,tone:`dark`,fill:!0,delayMs:0})]})}var Et=(0,W.memo)(Tt);export{Et as default};