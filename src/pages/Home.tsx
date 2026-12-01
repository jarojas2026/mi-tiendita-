import { Link } from 'react-router-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import { config } from '../config'
import { imgUrl, useStore } from '../store'
import { Grid, ProductCard, Rail, Section, SkeletonGrid } from '../components/ui'
import { Icon } from '../components/icons'
import { enDestacada } from '../lib/format'
import { iconoCat } from '../lib/categorias'
import { paraVos, useFavs, useVistos } from '../lib/memory'
import type { Product } from '../types'
import { useSeo } from '../lib/seo'

// Selección determinística (cambia cada día)
const seeded = (s: string, day: number) => {
  let h = day
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return h >>> 0
}

const TONOS: Record<string, string> = {
  navidad: 'from-[#7a1f1f] via-[#a8322a] to-[#d4572f]',
  finca: 'from-brand-800 via-brand-700 to-[#4f7a2a]',
  escolar: 'from-[#1f3f7a] via-[#2c5aa8] to-[#3f86c9]',
}

function Hero({ fotos }: { fotos: Record<string, Product[]> }) {
  const [i, setI] = useState(0)
  const [pausa, setPausa] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  const n = config.banners.length
  const ir = (k: number) => {
    const el = track.current; if (!el) return
    el.scrollTo({ left: el.clientWidth * k, behavior: 'smooth' })
  }
  useEffect(() => {
    if (pausa) return
    const t = setInterval(() => ir((i + 1) % n), 6000)
    return () => clearInterval(t)
  }, [i, pausa, n])
  return (
    <section aria-roledescription="carrusel" aria-label="Novedades de la tienda" className="relative" onMouseEnter={() => setPausa(true)} onMouseLeave={() => setPausa(false)} onTouchStart={() => setPausa(true)}>
      <div ref={track} onScroll={(e) => { const el = e.currentTarget; setI(Math.round(el.scrollLeft / el.clientWidth)) }}
        className="no-scrollbar snap-x-mandatory flex overflow-x-auto rounded-3xl shadow-card">
        {config.banners.map((b, k) => {
          const imgs = (fotos[b.id] ?? []).slice(0, 3)
          return (
            <div key={b.id} role="group" aria-roledescription="diapositiva" aria-label={`${k + 1} de ${n}: ${b.titulo}`} data-testid={b.id === 'navidad' ? 'banner-navidad' : `banner-${b.id}`}
              className={`relative flex min-h-[240px] w-full shrink-0 snap-start overflow-hidden bg-gradient-to-br p-5 pb-9 text-white sm:min-h-[280px] sm:p-8 ${TONOS[b.tono]}`}>
              {'foto' in b && b.foto ? <img src={imgUrl(b.foto)} alt="" aria-hidden="true" loading={k === 0 ? 'eager' : 'lazy'} className="absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity" /> : null}
              <svg className="absolute -right-10 -bottom-16 h-72 w-72 opacity-15" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="90" fill="none" stroke="white" strokeWidth="18" /><circle cx="100" cy="100" r="50" fill="white" /></svg>
              <div className="relative z-10 flex flex-col sm:max-w-[55%]">
                <span className="w-fit rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase backdrop-blur">{b.icono} {b.id === 'finca' ? 'Hecho en Pérez Zeledón' : b.id === 'navidad' ? 'Temporada' : 'Regreso a clases'}</span>
                <h3 className="mt-2 font-display text-[26px] leading-[1.05] font-bold sm:text-4xl">{b.titulo}</h3>
                <p className="mt-2 line-clamp-3 max-w-[30rem] text-[13.5px] text-white/90 sm:text-base">{b.texto}</p>
                <Link to={b.link} className="mt-4 w-fit rounded-full bg-white px-4 py-2 text-sm font-extrabold text-earth-900 shadow transition hover:scale-105">{b.cta} →</Link>
              </div>
              <div className="absolute right-4 bottom-8 z-0 flex items-center sm:top-1/2 sm:right-10 sm:bottom-auto sm:-translate-y-1/2" aria-hidden="true">
                {imgs.length ? imgs.map((p, j) => (
                  <img key={p.id} src={imgUrl(p.miniatura!)} alt="" loading={k === 0 ? 'eager' : 'lazy'}
                    className={`h-[72px] w-[72px] rounded-2xl bg-white object-cover shadow-xl ring-[3px] ring-white/80 sm:h-36 sm:w-36 sm:ring-4 ${j === 0 ? 'relative z-20 -rotate-3' : j === 1 ? '-ml-5 rotate-6 sm:-ml-14 sm:translate-y-10' : 'hidden sm:block sm:-ml-14 sm:-translate-y-10 sm:-rotate-6'}`} />
                )) : (
                  <div className="flex gap-1.5 text-3xl sm:grid sm:grid-cols-2 sm:gap-2 sm:text-7xl">
                    {config.finca.slice(0, 4).map((f) => <span key={f.id} className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur sm:h-24 sm:w-24">{f.icono}</span>)}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {n > 1 && <>
        <button onClick={() => ir((i - 1 + n) % n)} aria-label="Anterior" data-testid="carrusel-prev" className="absolute top-1/2 left-2 z-20 hidden sm:flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-xl font-bold text-white backdrop-blur hover:bg-black/50">‹</button>
        <button onClick={() => ir((i + 1) % n)} aria-label="Siguiente" data-testid="carrusel-next" className="absolute top-1/2 right-2 z-20 hidden sm:flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-xl font-bold text-white backdrop-blur hover:bg-black/50">›</button>
      </>}
      <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
        {config.banners.map((b, k) => (
          <button key={b.id} onClick={() => ir(k)} aria-label={`Ver ${b.titulo}`} aria-current={i === k}
            className={`h-2 rounded-full transition-all ${i === k ? 'w-6 bg-white' : 'w-2 bg-white/50'}`} />
        ))}
      </div>
    </section>
  )
}

/** Portada simple: quiénes somos, qué hay y dos accesos directos. Textos tomados de la información ya publicada de la tienda. */
function HeroSimple() {
  return (
    <section aria-label="Bienvenida" data-testid="hero-simple" className="overflow-hidden rounded-3xl bg-gradient-to-br from-accent-50 via-earth-50 to-brand-50 ring-1 ring-earth-200/70 dark:from-earth-900 dark:via-earth-900 dark:to-brand-900 dark:ring-earth-800">
      <div className="grid items-center gap-0 md:grid-cols-[1.1fr_1fr]">
        <div className="order-2 p-5 sm:p-8 md:order-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[11px] font-bold tracking-wide text-brand-800 uppercase ring-1 ring-brand-100 dark:bg-black/30 dark:text-brand-200 dark:ring-brand-800"><Icon name="pin" size={13} /> Pérez Zeledón · Costa Rica</span>
          <h1 className="mt-3 text-[30px] leading-[1.05] font-bold text-earth-900 sm:text-5xl dark:text-earth-50">Pulpería y bazar, <span className="text-brand-700 dark:text-brand-300">con entrega a tu casa</span></h1>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-earth-700 dark:text-earth-200">Huevos y lácteos de nuestra finca y más de 1.000 productos. Pagás por SINPE Móvil o en efectivo.</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link to="/catalogo" data-testid="hero-ver-catalogo" className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-brand-700 hover:shadow-md active:scale-[0.98]">Ver catálogo <Icon name="chevron" size={16} /></Link>
            <Link to="/catalogo?cat=finca" className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-brand-800 ring-1 ring-brand-200 transition hover:ring-brand-400 active:scale-[0.98] dark:bg-black/30 dark:text-brand-100 dark:ring-brand-700">🌱 De la finca</Link>
          </div>
        </div>
        <figure className="relative order-1 h-40 sm:h-56 md:order-2 md:h-full md:min-h-[320px]">
          <picture>
            <source srcSet={imgUrl('img/finca/granja.webp')} type="image/webp" />
            <img src={imgUrl('img/finca/granja.jpg')} alt="Gallinas en el corral de Granja Palmital, Pérez Zeledón" loading="eager" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          </picture>
          <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur">🚚 Envío gratis por lanzamiento · jueves y sábado</span>
        </figure>
      </div>
    </section>
  )
}

const BENEFICIOS: { icono: string; t: string; s: string; destacado?: boolean; href?: string }[] = [
  { icono: '🚚', t: 'Envío gratis por lanzamiento', s: 'Entregas jueves y sábado en Pérez Zeledón', destacado: true },
  { icono: '📱', t: 'SINPE o efectivo', s: 'Pagás al recibir o por SINPE' },
  { icono: '🏡', t: 'Retiro gratis', s: 'En la tienda, Palmital de Rivas' },
  { icono: '💬', t: 'Pedí por WhatsApp', s: `Te atendemos al ${config.whatsappVisible}`, href: `https://wa.me/${config.whatsapp}` },
]

export default function Home() {
  useSeo()
  const { products, categorias, loading, misPedidos } = useStore()
  const favs = useFavs()
  const vistosIds = useVistos()
  const visibles = useMemo(() => products.filter((p) => !p.oculto), [products])
  const byId = useMemo(() => new Map(visibles.map((p) => [p.id, p])), [visibles])
  const finca = useMemo(() => visibles.filter((p) => p.finca), [visibles])
  const ofertas = visibles.filter((p) => p.oferta)
  const vistos = vistosIds.map((id) => byId.get(id)).filter((p): p is Product => !!p).slice(0, 12)
  const recomendados = useMemo(() => paraVos(visibles, misPedidos, favs, vistosIds, 12), [visibles, misPedidos, favs, vistosIds])
  const [day] = useState(() => Math.floor(Date.now() / 86400000))
  const novedades = useMemo(() => visibles.filter((p) => !p.finca && p.precio != null)
    .sort((a, b) => seeded(a.id, day) - seeded(b.id, day)).slice(0, 12), [visibles, day])

  const destacadas = useMemo(() => config.destacadas.map((d) => {
    const ps = visibles.filter((p) => enDestacada(p, d))
    const top = [...ps].sort((a, b) => Number(a.precio == null) - Number(b.precio == null) || seeded(a.id, day) - seeded(b.id, day)).slice(0, 10)
    return { ...d, total: ps.length, top, portada: top.find((p) => p.miniatura)?.miniatura }
  }).filter((d) => d.total > 0), [visibles, day])

  const fotosBanner = useMemo(() => Object.fromEntries(config.banners.map((b) => [b.id, b.id === 'finca' ? finca.filter((p) => p.miniatura) : destacadas.find((d) => d.id === b.fotos)?.top.filter((p) => p.miniatura) ?? []])), [destacadas, finca])

  return (
    <div>
      <HeroSimple />

      {/* Beneficios */}
      <div className="no-scrollbar -mx-3 mt-5 flex gap-2.5 overflow-x-auto px-3 sm:grid sm:grid-cols-4" data-testid="beneficios">
        {BENEFICIOS.map((b) => {
          const cls = `flex min-w-[220px] items-center gap-3 rounded-2xl p-3.5 ring-1 sm:min-w-0 ${b.destacado ? 'bg-accent-50 ring-accent-200 dark:bg-accent-700/20 dark:ring-accent-700' : 'bg-surface ring-line/70 dark:ring-line'}`
          const body = (<>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xl" aria-hidden="true">{b.icono}</span>
            <span className="leading-tight"><b className="block text-sm">{b.t}</b><span className="text-xs text-muted">{b.s}</span></span>
          </>)
          return b.href
            ? <a key={b.t} href={b.href} target="_blank" rel="noreferrer" data-testid="beneficio-whatsapp" className={`${cls} hover:ring-brand-500`}>{body}</a>
            : <div key={b.t} className={cls}>{body}</div>
        })}
      </div>

      {/* Chips de categoría */}
      <nav aria-label="Categorías" className="no-scrollbar -mx-3 mt-6 flex gap-2 overflow-x-auto px-3 pb-1">
        <Link to="/catalogo?cat=finca" className="flex shrink-0 items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-sm font-bold text-white shadow-sm">🌱 Productos de finca</Link>
        {categorias.map((c) => (
          <Link key={c.id} to={`/catalogo?cat=${c.id}`} className="flex shrink-0 items-center gap-1.5 rounded-full bg-surface px-4 py-2 text-sm font-semibold shadow-sm ring-1 ring-line/70 transition hover:ring-brand-400 dark:ring-line">
            <span aria-hidden="true">{iconoCat(c.id)}</span>{c.nombre}
          </Link>
        ))}
      </nav>

      <Section title="Temporada" sub="Novedades y promociones de la tienda">
        <Hero fotos={fotosBanner} />
      </Section>

      <Section title="Lo más buscado" sub="Lo que más piden los vecinos esta temporada">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6" data-testid="destacadas">
          {destacadas.map((d) => (
            <Link key={d.id} to={`/catalogo?dest=${d.id}`} className="group flex flex-col items-center rounded-3xl bg-surface p-3 text-center shadow-card ring-1 ring-line/70 transition hover:-translate-y-0.5 hover:shadow-lift dark:ring-line">
              <span className="h-20 w-20 overflow-hidden rounded-full sm:h-24 sm:w-24 bg-surface-2 ring-2 ring-accent-200 dark:ring-accent-700">
                {d.portada && <img src={imgUrl(d.portada)} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-110" />}
              </span>
              <span className="mt-1.5 text-[12.5px] leading-tight font-bold text-ink">{d.titulo}</span>{' '}
              <span className="text-[10.5px] text-muted">· {d.total} productos</span>
            </Link>
          ))}
        </div>
      </Section>

      {/* De nuestra granja */}
      <section id="finca" aria-label="De nuestra granja" data-testid="seccion-granja" className="mt-10 overflow-hidden rounded-3xl bg-gradient-to-br from-earth-100 via-earth-50 to-brand-50 ring-1 ring-earth-200 dark:from-earth-900 dark:via-earth-900 dark:to-brand-900 dark:ring-earth-800">
        <div className="grid md:grid-cols-[1fr_1.15fr]">
          <figure className="relative min-h-56 overflow-hidden md:min-h-full">
            <picture>
              <source srcSet={imgUrl('img/finca/gallinas.webp')} type="image/webp" />
              <img src={imgUrl('img/finca/gallinas.jpg')} alt="Gallinas de Granja Palmital sueltas en el corral, Pérez Zeledón" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            </picture>
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-xs font-semibold text-white">🐔 Nuestras gallinas en Granja Palmital · cerca de 170 gallinas criadas en el campo</figcaption>
          </figure>
          <div className="space-y-4 p-4 sm:p-6">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-white uppercase"><Icon name="leaf" size={14} /> Productos de finca</span>
              <h2 className="mt-2 text-[28px] leading-tight font-bold text-earth-900 dark:text-earth-50">De nuestra granja a tu mesa</h2>
              <p className="mt-2 max-w-xl text-sm text-earth-700 dark:text-earth-200">Huevos Palmital frescos —cartón de 15 a {'₡'}1.500, bolsa de 20 a {'₡'}1.500 o cartón de 30 a {'₡'}2.500— y lácteos de la lechería de la familia. Sin intermediarios, directo de Pérez Zeledón.</p>
            </div>
            <ul className="flex flex-wrap gap-2 text-sm text-earth-800 dark:text-earth-100">
              <li className="rounded-full bg-white/70 px-3 py-1 dark:bg-black/20">🥚 Recogidos cada día</li>
              <li className="rounded-full bg-white/70 px-3 py-1 dark:bg-black/20">🧀 Lácteos frescos</li>
              <li className="rounded-full bg-white/70 px-3 py-1 dark:bg-black/20">✅ CVO de SENASA</li>
            </ul>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">{loading ? null : finca.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          </div>
        </div>
      </section>

      {recomendados.length > 0 && (
        <Section title="Para vos" sub="Según lo que compraste, guardaste y viste">
          <Rail>{recomendados.map((p) => <ProductCard key={p.id} p={p} />)}</Rail>
        </Section>
      )}

      {vistos.length > 0 && (
        <Section title="Vistos recientemente">
          <Rail>{vistos.map((p) => <ProductCard key={p.id} p={p} />)}</Rail>
        </Section>
      )}

      {ofertas.length > 0 && (
        <Section title="🔥 Ofertas" link="/catalogo?oferta=1">
          <Rail>{ofertas.slice(0, 12).map((p) => <ProductCard key={p.id} p={p} />)}</Rail>
        </Section>
      )}

      {destacadas.map((d) => (
        <Section key={d.id} title={d.titulo} link={`/catalogo?dest=${d.id}`}>
          {loading ? <SkeletonGrid n={4} /> : <Rail>{d.top.map((p) => <ProductCard key={p.id} p={p} />)}</Rail>}
        </Section>
      ))}

      <Section title="Novedades del bazar" link="/catalogo">
        {loading ? <SkeletonGrid /> : <Grid>{novedades.map((p) => <ProductCard key={p.id} p={p} />)}</Grid>}
      </Section>

      <Section title="¿Cómo funciona?">
        <ol className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {[
            ['🛒', 'Armá tu carrito', 'Elegí zona, fecha y hora. Podés marcar tu casa en el mapa.'],
            ['💬', 'Confirmamos por WhatsApp', `Lo bajo pedido lleva ${config.adelantoPct}% de adelanto.`],
            ['🚚', 'Te lo llevamos', 'O lo retirás gratis en Palmital. En San Isidro centro el envío es gratis.'],
          ].map(([i, t, s], k) => (
            <li key={t} className="flex gap-3 rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line/70 dark:ring-line">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xl dark:bg-brand-900" aria-hidden="true">{i}</span>
              <span><b className="block text-sm">{k + 1}. {t}</b><span className="text-sm text-muted">{s}</span></span>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  )
}
