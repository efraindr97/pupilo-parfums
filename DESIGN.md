# DESIGN.md — Pupilo Parfums (Impeccable Editorial Standard)

Este documento define las reglas de diseño inspiradas en `pbakaus/impeccable` para mantener una estética de **alta perfumería editorial** libre de clichés genéricos de IA (*anti-AI slop*).

## 1. Principios Rectores (Anti-AI Slop)
- **Editorial sobre SaaS:** Nunca anidar tarjetas dentro de tarjetas ni encerrar cada bloque en bordes redondeados idénticos (`rounded-2xl`). Preferir **aire negativo, asimetría deliberada y líneas divisorias finas de `1px` (*hairlines*)**.
- **Un único CTA dominante por pantalla:** El botón principal (WhatsApp de Ventas / Asesoría) lleva el acabado **Oro Metálico Degradado**; las acciones secundarias son enlaces tipográficos limpios o botones *hairline* discretos que no compiten por atención.
- **Cero sopa de badges:** Máximo 1 micro-etiqueta editorial por fragancia. Los metadatos secundarios se comunican mediante tipografía, alineación y barras proporcionales sobrias.
- **Sin verde corporativo:** El color verde queda totalmente eliminado. Toda la marca vive en **Negro Obsidiana + Blanco Marfil + Oro Metálico Degradado**.

## 2. Sistema Cromático (Degradado Oro Metálico Exacto)
Muestreado directamente de la referencia metálica del cliente:
- `0%` `#F0C900` · `28%` `#E0B000` · `46%` `#E9C62F` · `68%` `#FDF781` · `82%` `#FCEC6C` · `100%` `#FBD936`
- **Tinta sobre oro metálico:** `#0E0D0A` (contraste WCAG AAA > 11:1).
- **Modo Claro (Marfil `#FAF8F4`):** Acentos de texto/línea en bronce-oro profundo (`#855E00`) para garantizar contraste >= 4.5:1.
- **Modo Oscuro (Obsidiana `#09090B`):** Acentos luminosos (`#F0C900` / `#FBD936`) con superficies sobrias (`#111114`, `#17171B`).

## 3. Tipografía y Ritmo
- **Display:** `Cinzel` (misma personalidad romana grabada del logotipo `PUPILO`).
- **UI y Cuerpo:** `Montserrat` (mismo carácter geométrico limpio de `PARFUMS`).
- **Geometría arquitectónica:** Radios sobrios (`2px`–`8px`) en lugar de burbujas infladas; botones CTA con proporciones limpias y objetivos táctiles `>= 48px`.

## 4. Movimiento, 3D y Accesibilidad
- **Cargador de Frasco de Perfume (`2,0 s`):** `0–1,25 s` escenario 3D y lectura cómoda de frase olfativa + barra fina dorada; `1,25–1,60 s` destape *pop-in* y vapor dorado; `1,60–2,00 s` enfoque de lente hacia adelante.
- **3D Editorial Fluido:** Inclinación `perspective(1200px)` con `rotateX/rotateY` acotados (`±7deg`), capas `translateZ` y reflejo especular dorado reactivo al cursor (60 fps, desactivado automáticamente en `prefers-reduced-motion: reduce` y pantallas táctiles).
- **CTA Reluciente de WhatsApp:** Ícono oficial de WhatsApp + barrido especular diagonal suave cada `4,5 s` (sin parpadeos bruscos, WCAG 2.3.1).
