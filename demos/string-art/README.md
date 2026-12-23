# Generador de string-art

Herramienta personal, sin dependencias: abre `index.html` con cualquier servidor estático.

- `motor.js`: optimizador (Web Worker). Contraste local, luz lineal, añade y quita hilos, y ordena todo en un único hilo continuo.
- `app.js`: encuadre, vista previa, montaje guiado y plantilla PDF 1:1.

Si junto a la página existen `foto.jpg` y `ejemplo.json`, se cargan al abrir. No se versionan porque son fotos personales.
