# Guía de Correcciones de Marca y Metadatos Publicados

Checklist práctico para corregir manualmente desde tus cuentas los problemas detectados en la auditoría del **30 de diciembre de 2026**.

---

## 1. Unificar nombre y handle en las 4 redes

### Estado actual detectado
| Plataforma | Nombre visible | Handle / URL actual | Problema |
|---|---|---|---|
| YouTube | `Aprende Rápido` | `@AprendeRápido-d7v` | Sufijo aleatorio `-d7v` y tilde en el handle |
| TikTok | `Aprende Rapido` | `@aprende.rapido7` | Sin tilde y número `7` al final |
| Instagram | `@aprenderapido_yt` | `instagram.com/aprenderapido_yt` | Lleva `_yt` en Instagram |
| Facebook | `Aprenderapidoyt` | `/people/Aprenderapidoyt/61598416283247/` | Nombre pegado con `yt`, URL numérica y banner con `"¡SHORTS DIARIOS!"` |

### Acción recomendada
1. Elige **1 solo handle limpio** disponible en las 4 plataformas (sin `-d7v`, sin `_yt`, sin números). Opciones sugeridas:
   - `@aprenderapido.lab`
   - `@aprenderapidohq`
   - `@aprenderapido.tech`
   - `@aprenderapido.oficial`
2. Cambia el **nombre** de la página de Facebook a **`Aprende Rápido`** y configura su nombre de usuario personalizado para eliminar el enlace numérico.
3. Cambia el **banner de Facebook** por una versión limpia sin el botón rojo `"¡SHORTS DIARIOS!"`.

---

## 2. Bios unificadas (100% nicho técnico, sin "trucos del hogar")

### YouTube — Descripción (Información)
```text
Descubre la ingeniería oculta detrás de las cosas cotidianas en menos de 60 segundos.

En Aprende Rápido vamos sin rodeos: misterios de ingeniería, física, aviación, tecnología y diseño explicados visualmente paso a paso. Cero relleno.

Un video nuevo cada día. Suscríbete para ver el mundo por dentro.
```
- Configurar **País** en YouTube Studio → Personalización / Configuración.
- Añadir **enlaces** a TikTok, Instagram y Facebook en la sección de Información.

### TikTok e Instagram — Bio corta
```text
Ingeniería, física y tecnología cotidiana explicada en <60 s ⚡
Cero relleno · 1 misterio técnico nuevo cada día 👇
```

### Facebook — Intro
```text
En Aprende Rápido explicamos la ingeniería y ciencia oculta de las cosas cotidianas en menos de 60 segundos. Cero relleno, un video nuevo cada día.
```
- Añadir enlaces a YouTube y TikTok además de Instagram.

---

## 3. Correcciones en descripciones de videos YA publicados

### Video 2 · `El truco oculto de la barra espaciadora` (YouTube Studio)
- **Problema:** tenía `#Reels` en YouTube y no tenía pregunta para comentarios.
- **Reemplazar por:**
```text
Si corriges texto tocando la pantalla, estás tardando el triple. Pruébalo ahora mismo.

¿Ya conocías este atajo o seguías tocando letra por letra?

#Shorts #Productividad #Teclado #Tecnologia #AprendeRapido
```

### Video 3 · `La verdadera razón por la que los aviones son blancos` (YouTube Studio)
- **Problema:** tenía `#TikTokEducativo` en YouTube y sin pregunta para comentarios.
- **Reemplazar por** el bloque `platforms.youtube` actualizado en [`videos/video-03-aviones-blancos/packaging.json`](videos/video-03-aviones-blancos/packaging.json).

### Video 4 · `¿Para qué sirve el agujero de la ventana del avión?` (YouTube Studio + Facebook)
- **Problema:** el caption actual spoileaba la respuesta completa (*"No es para dejar pasar aire: es el único fusible..."*) y no tenía pregunta para comentarios.
- **Reemplazar por** el bloque `platforms.youtube` (en YouTube) y `platforms.instagram_facebook` (en Facebook) actualizados en [`videos/video-04-agujero-ventana-avion/packaging.json`](videos/video-04-agujero-ventana-avion/packaging.json).

### Video extra · `Cómo enfriar una bebida caliente en minutos` (YouTube Studio)
- **Problema:** quedó pegado el texto literal `"Hashtags:"` en la descripción y sin pregunta para comentarios.
- **Reemplazar por:**
```text
El truco de física más simple para salir de un apuro. Guárdalo para la próxima.

¿Cuánto tardó en enfriarse la última vez que lo probaste?

#Shorts #Fisica #CienciaCotidiana #DatosCuriosos #AprendeRapido
```

---

## 4. Cadencia de publicación (evitar bloqueo semilla)

- Subir **1 video al día** (máximo 2 separados por ≥ 10–12 horas).
- **No subir 4–5 videos el mismo día** en un canal nuevo: en la auditoría de YouTube del 29 dic 2026 los 3 primeros recibieron ~653–689 vistas y los 2 últimos quedaron congelados en 2–3 vistas.
- Programa **`video-05-barras-de-carga`** (y los futuros lotes del `video-06` al `video-10`) a razón de **1 por día**, usando siempre los bloques separados por plataforma de su `packaging.json` v2.
