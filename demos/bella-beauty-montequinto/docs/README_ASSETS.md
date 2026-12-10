# Bella Beauty · huecos de fotos

Cada hueco es un `<figure data-slot="...">` en `demo-host/index.html`. Para rellenarlo, poner la imagen en `demo-host/assets/img/<carpeta>/` y meter un `<img>` dentro del figure (o usar `window.hallmarkSlots({...})`). El rótulo "Foto" desaparece solo cuando hay imagen.

| Hueco | Dónde | Formato |
| --- | --- | --- |
| facial-1-a, facial-1-b, facial-1-c | Tratamiento facial 1 (a = grande) | a: vertical o cuadrada ≥ 900 px; b, c: cuadradas ≥ 500 px |
| facial-2-*, facial-3-* | Tratamientos faciales 2 y 3 | igual |
| corporal-1-*, corporal-2-*, corporal-3-* | Tratamientos corporales 1 a 3 | igual |
| estefi | Retrato de Estefi (se recorta en círculo) | cuadrada ≥ 900 px, cara centrada |
| centro-1 a centro-4 | Entrada, recepción, cabina, detalle | vertical 4:5 ≥ 800 px |

Reglas: las fotos de un tratamiento solo van en su galería, nunca mezcladas. Si hay más o menos de 3 tratamientos por categoría se añaden o quitan bloques `<article class="treat">`.
