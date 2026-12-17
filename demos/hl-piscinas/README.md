# HL Piscinas (Camas) · demo comercial

- Rama: claude/project-thread-12jgmz (desde demo/cloudflare-base). Sitio estático en demo-host/.
- Lead Supabase 330 (script de seguimiento en index.html).
- Datos verificados: Facebook (servicios, teléfono/WhatsApp 696 60 69 65, tecnicopiscinas@hotmail.com, X @HLpiscinas) y ficha de Google (desde 1997, +25 años, C. Antonio Chacón "El Pela", 41900 Camas; cierre 20:00, resto del horario sin confirmar).
- Fotos: logo y 3 fotos de su ficha de Google facilitadas por Jose. La foto de la escalera redonda con destello no se usa (parece de stock). La de la cascada lleva corrección de balance de blancos.

## v2 (2026-12-17): inmersión al hacer scroll
- Rama: claude/project-thread-uswlti (sobre la v1). Portada: cubierta blanca con titular y acciones sobre su foto de la piscina de gresite verde. Al hacer scroll la cubierta se retira, la foto entra en el recuadro de mosaico y se funde con una piscina en WebGL (mismo gresite y recuadro) que cruza la superficie y acaba bajo el agua. GSAP + ScrollTrigger servidos desde assets/js.
- Con reduced-motion o sin WebGL queda la portada estática (cubierta + foto).
- Lo submarino es render, no foto. Para fotorrealismo hacen falta fotos/vídeo bajo el agua de su piscina y una foto exterior horizontal grande.
