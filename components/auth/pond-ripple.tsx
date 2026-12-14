'use client'

/**
 * PondRipple: the sign-in page ripples like water under the cursor.
 *
 * One fixed, full-window WebGL canvas (pointer-events: none) sits over the page.
 * - Over the image panel it draws the certificate cover itself, refracted by the water.
 * - Everywhere else it is transparent and only draws soft light rings, so the
 *   form stays readable and every field and button stays clickable.
 *
 * The water is a small wave simulation (about one cell per 6 CSS px) run on the CPU
 * and uploaded as a texture each frame. The loop stops when the water is calm.
 * Nothing renders when the user prefers reduced motion or WebGL is unavailable:
 * the page underneath is unchanged.
 */

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import type { RefObject } from 'react'

export type PondRippleHandle = {
  /** Drop a ripple at a point in viewport (client) coordinates. strength 1 = a cursor stir, 6+ = a splash. */
  splash: (clientX: number, clientY: number, strength?: number) => void
}

type PondRippleProps = {
  /** The element whose box shows the image (the left panel). */
  panelRef: RefObject<HTMLElement | null>
  /** Same image the panel shows with object-fit: cover. */
  imageSrc: string
  /** CSS object-position of that image as fractions: [0.5, 0] = "center top". */
  objectPosition?: [number, number]
}

const CELL = 6 // CSS px per simulation cell
const DAMPING = 0.986
const MAX_DPR = 1.5

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2((aPos.x + 1.0) * 0.5, (1.0 - aPos.y) * 0.5); // top-left origin
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uHeight;
uniform sampler2D uImage;
uniform vec2 uRes;      // canvas size, device px
uniform vec2 uGrid;     // simulation size, cells
uniform vec4 uPanel;    // panel rect: x, y (from top), w, h in device px
uniform vec2 uImgSize;  // image natural size
uniform vec2 uObjPos;   // object-position fractions
uniform float uHasImage;
uniform float uRefract; // refraction strength, device px

float h(vec2 uv) { return texture2D(uHeight, uv).r - 0.5; }

void main() {
  vec2 tx = 1.0 / uGrid;
  float hl = h(vUv - vec2(tx.x, 0.0));
  float hr = h(vUv + vec2(tx.x, 0.0));
  float hu = h(vUv - vec2(0.0, tx.y));
  float hd = h(vUv + vec2(0.0, tx.y));
  vec2 grad = vec2(hr - hl, hd - hu);

  // Light from the top left: one side of each ring catches light, the other falls into shade.
  vec3 n = normalize(vec3(-grad * 6.0, 1.0));
  vec3 l = normalize(vec3(-0.45, -0.6, 1.0));
  float spec = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 60.0);
  float shade = dot(grad, vec2(-0.6, -0.8)) * 6.0;

  vec2 p = vUv * uRes;
  bool inPanel = uHasImage > 0.5 && p.x >= uPanel.x && p.x <= uPanel.x + uPanel.z
              && p.y >= uPanel.y && p.y <= uPanel.y + uPanel.w;

  if (inPanel) {
    vec2 q = p + grad * uRefract;
    vec2 local = clamp((q - uPanel.xy) / uPanel.zw, 0.0, 1.0);
    float panelAspect = uPanel.z / uPanel.w;
    float imgAspect = uImgSize.x / uImgSize.y;
    vec2 scale = imgAspect > panelAspect ? vec2(panelAspect / imgAspect, 1.0) : vec2(1.0, imgAspect / panelAspect);
    vec2 iuv = (1.0 - scale) * uObjPos + local * scale;
    vec3 col = texture2D(uImage, iuv).rgb;
    col += vec3(spec) * 0.55 + shade * 0.10;
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  } else {
    // Transparent over the form: a white-gold glint where light catches, a faint green where it falls away.
    float glint = clamp(spec * 0.5 + max(shade, 0.0) * 0.22, 0.0, 0.55);
    float dip = clamp(max(-shade, 0.0) * 0.10, 0.0, 0.12);
    vec3 glintCol = mix(vec3(1.0), vec3(0.831, 0.686, 0.216), 0.35); // toward #D4AF37
    vec3 dipCol = vec3(0.020, 0.302, 0.251);                          // #054d40
    float a = glint + dip * (1.0 - glint);
    vec3 c = glintCol * glint + dipCol * dip * (1.0 - glint);          // premultiplied
    gl_FragColor = vec4(c, a);
  }
}`

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s)
    return null
  }
  return s
}

export const PondRipple = forwardRef<PondRippleHandle, PondRippleProps>(function PondRipple(
  { panelRef, imageSrc, objectPosition = [0.5, 0] },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const api = useRef<PondRippleHandle['splash']>(() => {})

  useImperativeHandle(ref, () => ({ splash: (x, y, s) => api.current(x, y, s) }), [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
    if (!gl) return

    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) return
    const prog = gl.createProgram()!
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const u = (name: string) => gl.getUniformLocation(prog, name)
    const uRes = u('uRes'), uGrid = u('uGrid'), uPanel = u('uPanel'), uImgSize = u('uImgSize')
    const uObjPos = u('uObjPos'), uHasImage = u('uHasImage'), uRefract = u('uRefract')
    gl.uniform1i(u('uHeight'), 0)
    gl.uniform1i(u('uImage'), 1)
    gl.uniform2f(uObjPos, objectPosition[0], objectPosition[1])
    gl.uniform1f(uHasImage, 0)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)

    const makeTex = (unit: number) => {
      const t = gl.createTexture()!
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      return t
    }
    const heightTex = makeTex(0)
    const imageTex = makeTex(1)

    let disposed = false
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      if (disposed) return
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, imageTex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
      gl.uniform2f(uImgSize, img.naturalWidth, img.naturalHeight)
      gl.uniform1f(uHasImage, 1)
      wake()
    }
    img.src = imageSrc

    // Simulation state
    let gw = 0, gh = 0
    let cur = new Float32Array(0), prev = new Float32Array(0)
    let bytes = new Uint8Array(0)
    let dpr = 1

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      const w = window.innerWidth, h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uRefract, 70 * dpr)
      gw = Math.max(8, Math.ceil(w / CELL))
      gh = Math.max(8, Math.ceil(h / CELL))
      cur = new Float32Array(gw * gh)
      prev = new Float32Array(gw * gh)
      bytes = new Uint8Array(gw * gh).fill(128)
      gl.uniform2f(uGrid, gw, gh)
      wake()
    }

    const disturb = (clientX: number, clientY: number, strength: number) => {
      const cx = clientX / CELL, cy = clientY / CELL
      const r = strength > 3 ? 4 : 2
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        if (y < 1 || y >= gh - 1) continue
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
          if (x < 1 || x >= gw - 1) continue
          const d = Math.hypot(x - cx, y - cy)
          if (d > r) continue
          cur[y * gw + x] -= strength * 0.5 * (1 + Math.cos((Math.PI * d) / r))
        }
      }
      wake()
    }
    api.current = (x, y, s = 6) => disturb(x, y, s)

    const step = () => {
      let energy = 0
      for (let y = 1; y < gh - 1; y++) {
        const row = y * gw
        for (let x = 1; x < gw - 1; x++) {
          const i = row + x
          const v = ((cur[i - 1] + cur[i + 1] + cur[i - gw] + cur[i + gw]) * 0.5 - prev[i]) * DAMPING
          prev[i] = v
          energy += v < 0 ? -v : v
        }
      }
      const t = prev; prev = cur; cur = t
      return energy / (gw * gh)
    }

    const upload = () => {
      for (let i = 0; i < cur.length; i++) {
        const v = 128 + cur[i] * 48
        bytes[i] = v < 0 ? 0 : v > 255 ? 255 : v
      }
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, heightTex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gw, gh, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, bytes)
    }

    const draw = () => {
      const panel = panelRef.current?.getBoundingClientRect()
      if (panel) gl.uniform4f(uPanel, panel.left * dpr, panel.top * dpr, panel.width * dpr, panel.height * dpr)
      else gl.uniform4f(uPanel, 0, 0, 0, 0)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    let raf = 0, running = false, calmFrames = 0
    const loop = () => {
      const energy = step()
      upload()
      draw()
      calmFrames = energy < 0.0004 ? calmFrames + 1 : 0
      if (calmFrames > 30) {
        running = false // calm: the last frame stays on screen
        return
      }
      raf = requestAnimationFrame(loop)
    }
    function wake() {
      calmFrames = 0
      if (!running && !disposed) {
        running = true
        raf = requestAnimationFrame(loop)
      }
    }

    let lastX = -1, lastY = -1
    const onMove = (e: PointerEvent) => {
      if (lastX >= 0) {
        const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY)
        if (dist > 2) disturb(e.clientX, e.clientY, Math.min(1.6, 0.35 + dist * 0.04))
      }
      lastX = e.clientX
      lastY = e.clientY
    }
    const onDown = (e: PointerEvent) => disturb(e.clientX, e.clientY, 3)
    const onScroll = () => wake()

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('scroll', onScroll)
      api.current = () => {}
      // Free GPU resources but keep the context alive: React may mount this again on the same canvas.
      gl.deleteTexture(heightTex)
      gl.deleteTexture(imageTex)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [panelRef, imageSrc, objectPosition[0], objectPosition[1]])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', zIndex: 1, pointerEvents: 'none' }}
    />
  )
})
