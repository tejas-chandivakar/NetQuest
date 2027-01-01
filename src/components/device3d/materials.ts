import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

function canvas(w: number, h: number) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  return { el, ctx: el.getContext('2d')! }
}

/** Disposes the texture when the component using it goes away. */
function useDisposable<T extends THREE.Texture>(texture: T): T {
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

/**
 * Normal map of fine horizontal streaks — the anisotropic scratch pattern
 * that makes a rack panel read as brushed aluminium rather than flat paint.
 */
export function useBrushedMetal(repeat = 6) {
  const texture = useMemo(() => {
    const { el, ctx } = canvas(512, 512)
    ctx.fillStyle = 'rgb(128,128,255)'
    ctx.fillRect(0, 0, 512, 512)

    for (let i = 0; i < 2600; i++) {
      const y = Math.random() * 512
      const len = 40 + Math.random() * 180
      const x = Math.random() * 512
      const tilt = (Math.random() - 0.5) * 22
      ctx.strokeStyle = `rgb(${128 + tilt},128,255)`
      ctx.lineWidth = Math.random() < 0.8 ? 1 : 2
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + len, y)
      ctx.stroke()
    }

    const t = new THREE.CanvasTexture(el)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(repeat, repeat)
    return t
  }, [repeat])

  return useDisposable(texture)
}

/**
 * Alpha mask of punched ventilation holes, used on a black plane laid just
 * over the chassis so the holes read as depth without extra geometry.
 */
export function useVentMask(cols = 30, rows = 6) {
  const texture = useMemo(() => {
    const w = 512
    const h = Math.max(64, Math.round((512 / cols) * rows))
    const { el, ctx } = canvas(w, h)

    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, w, h)

    const stepX = w / cols
    const stepY = h / rows
    const r = Math.min(stepX, stepY) * 0.26

    ctx.fillStyle = '#fff'
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = stepX * (col + 0.5) + (row % 2 ? stepX * 0.5 : 0)
        const y = stepY * (row + 0.5)
        ctx.beginPath()
        ctx.arc(x % w, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    return new THREE.CanvasTexture(el)
  }, [cols, rows])

  return useDisposable(texture)
}

/** Silkscreen lettering for the panel, drawn once into a transparent strip. */
export function useSilkscreen(text: string, color = '#9aa3ad') {
  const texture = useMemo(() => {
    const w = 1024
    const h = 96
    const { el, ctx } = canvas(w, h)

    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = color
    ctx.font = '600 44px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, w / 2, h / 2, w * 0.94)

    const t = new THREE.CanvasTexture(el)
    t.anisotropy = 4
    return t
  }, [text, color])

  return useDisposable(texture)
}
