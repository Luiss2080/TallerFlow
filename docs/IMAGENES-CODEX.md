# Imágenes para generar con Codex — TallerFlow

> Objetivo: que TallerFlow tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login con
> escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva, curva
> decorativa de las hojas, ilustraciones de bienvenida y de estados vacíos y un catálogo propio (rubros de repuestos y
> tipos de vehículo o equipo).

> **Estado (25/12/2026):** las 44 imágenes son **dibujadas, no de Codex** (ver «Inventario» al final). Reemplazan a las
> provisionales hechas con Pillow; el código no cambió.

## Cómo usar este archivo

1. Cada prompt (bloque de código) se pega tal cual en Codex, seguido de las **restricciones comunes** (sección 1).
2. Se genera con el **tamaño de generación** indicado y se recorta o redimensiona al **tamaño final**.
3. Se guarda con el nombre exacto en `assets/images/<tipo>/` (una subcarpeta por tipo). Cada PNG pesa menos de 500 KB.
4. Se revisa la lista de control del final antes de hacer commit (un commit por imagen: «Imagen: <nombre>»).

## 1. Restricciones comunes (van al final de cada prompt)

```
Restricciones: sin texto, sin letras, sin números, sin placas legibles, sin logos ni marcas reales (tampoco en autos,
motos, herramientas, latas de aceite, cajas ni carteles: todo es genérico con etiquetas lisas de color), sin rostros
realistas identificables, sin marcas de agua, sin el logotipo de ninguna aplicación de mensajería. El verde no debe ser
el color dominante (es el de CrucePass y el de «cobrado»). Alta definición, bordes limpios.
```

## 2. Concepto visual

Un **taller mecánico ordenado** en Bolivia: un auto genérico sobre un elevador o con el capó abierto, una moto al lado,
un tablero de pared con llaves, un carro de herramientas naranja y, en primer plano, una **tablilla con la orden de
trabajo** (hoja con renglones lisos y un check) que representa la orden clara: qué se recibió, qué se arregló y cuánto
cuesta. Luz cálida de mañana entrando por el portón. Las personas, si aparecen, son pequeñas, de espaldas o de perfil,
con overol y gorra, sin rostros.

## 3. Paleta (de `src/theme.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `primario` | `#F97316` | Naranja principal: tablilla, carro de herramientas, brillos |
| `secundario` | `#C2410C` | Naranja profundo: sombras, inicio del degradado |
| `claro` | `#FDBA74` | Brillos y reflejos |
| `suave` | `#FFEDD5` | Cielo claro, fondos suaves |
| `oscuro` | `#431407` | Óxido noche: olas oscuras y siluetas (equivale al petróleo de CrucePass) |
| grafito | `#1F2937` | Neumáticos, herramientas, detalles metálicos |
| `fondo` | `#F8FAFC` | Color al que se funden las curvas inferiores |

## 4. La fórmula CrucePass, adaptada

| Pieza en CrucePass | Medida | Equivalente en TallerFlow |
|---|---|---|
| `logo.png` (bus 3D en cuadrado redondeado, arco verde) | 512×512 | `marca/icon.png`: llave inglesa y engranaje sobre una tablilla naranja con check, arco óxido noche |
| `cabecera_login.png` | 841×535 | `cabeceras/cabecera-login.png` (taller con auto en el elevador a la derecha) |
| `pie_login.png` | 841×255 | `cabeceras/pie-login.png` (ola óxido noche con siluetas de herramientas) |
| `cabecera_estudiante.png` | 841×375 | `cabeceras/cabecera-inicio.png` |
| Ola verde en la esquina de las tarjetas | — | `decor/card-curve.png` (ola naranja) |
| Ilustraciones de bienvenida y vacíos | — | `bienvenida/*`, `ilustraciones/*` y `vacios/*` |
| Catálogo propio | — | `categorias/*` (8 rubros de repuestos) y `tipos/*` (auto, camioneta, moto, equipo) |

**Diferencia con CrucePass:** las imágenes no llevan texto: `NOMBRE` y `ESLOGAN` de `src/theme.ts` los pone el
código, así no hay faltas de ortografía generadas por la IA.

---

## 5. Marca

### 5.1 Ícono de la app — `marca/icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** opaco

```
Ícono de aplicación móvil para "TallerFlow", una app de órdenes de trabajo para talleres mecánicos. Estilo ilustración
3D semirrealista, brillante y limpio, como un ícono premium de iOS/Android.

Composición: cuadrado con esquinas muy redondeadas (radio ~22%) que ocupa todo el lienzo. En primer plano y centrada,
una tablilla con clip naranja #F97316 que sostiene una hoja blanca con renglones lisos (sin texto) y un check grueso
naranja; delante y en diagonal, una llave inglesa plateada genérica cruzada con un engranaje grafito #1F2937.
Reflejos #FDBA74.

Fondo del cuadrado: degradado diagonal de naranja profundo #C2410C (abajo a la izquierda) a naranja #F97316 (arriba a
la derecha), con un brillo suave arriba. Un arco grueso óxido noche #431407 con un filo brillante naranja claro recorre
el borde inferior izquierdo y sube por la derecha, como el arco del logo de CrucePass.

Iluminación de estudio suave desde arriba a la izquierda. Se tiene que entender a 48 px.
```

### 5.2 Primer plano del ícono adaptable (Android) — `marca/adaptive-icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** transparente

```
El mismo símbolo del ícono de TallerFlow: una tablilla con clip naranja #F97316 con hoja blanca de renglones lisos y un
check naranja grueso, con una llave inglesa plateada y un engranaje grafito cruzados delante, estilo 3D brillante.
Fondo completamente transparente (PNG con canal alfa). El símbolo centrado ocupa como máximo el 60% central del lienzo.
```

### 5.3 Pantalla de carga — `marca/splash.png`

- **Generación:** 1024×1536 · **Final:** 1284×2778 · **Fondo:** opaco

```
Pantalla de carga vertical para la app móvil "TallerFlow". Fondo en degradado vertical de naranja profundo #C2410C
(abajo) a naranja #F97316 (arriba), con ondas curvas muy sutiles y un brillo claro en el centro. En el centro exacto,
el ícono de la app (tablilla naranja con check, llave y engranaje) con un halo #FFEDD5 detrás. En el tercio inferior,
la silueta muy tenue de un auto y una moto genéricos y herramientas en un naranja más oscuro que el fondo, y una línea
curva fina óxido noche #431407 que cruza de lado a lado.
```

### 5.4 Favicon (web) — `marca/favicon.png`

No se genera: se deriva del ícono (48×48) con Pillow.

### 5.5 Marca del PDF — `marca/pdf-marca.png`

- **Generación:** 1536×1024 · **Final:** 1200×300 · **Fondo:** transparente
- **Uso:** encabezado de la orden, el presupuesto y el comprobante de cobro en PDF.

```
Franja decorativa horizontal muy ancha para el encabezado de una orden de trabajo impresa. Estilo vectorial limpio y
sobrio. A la izquierda, espacio libre para el nombre del taller. En la mitad derecha, ondas curvas suaves que entran
desde el borde derecho: una naranja #F97316, una naranja profundo #C2410C con transparencia y una línea fina óxido
noche #431407. Detrás, el contorno lineal muy tenue de una llave, un engranaje y una rueda en #FFEDD5. Fondo
transparente. Debe verse bien impreso en blanco y negro.
```

---

## 6. Cabeceras

### 6.1 Cabecera del login — `cabeceras/cabecera-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×977 · **Fondo:** opaco

```
Ilustración de cabecera horizontal para el inicio de sesión de una app de órdenes de trabajo para talleres mecánicos,
estilo fotografía semirrealista muy pulida, como un render publicitario.

Mitad derecha: un taller luminoso y ordenado con un auto sedán genérico (sin marca) sobre un elevador, una moto
genérica al lado, un tablero de pared con llaves y un carro de herramientas naranja #F97316. En primer plano, sobre el
carro, una tablilla naranja con una hoja de orden de trabajo (renglones lisos, sin texto). Luz de mañana por el portón.

Mitad izquierda: casi vacía. Pared clara en degradado de #FFEDD5 a blanco. Zona reservada para el logo, el nombre y el
eslogan: no debe haber objetos ahí.

Parte inferior (25% de la altura): una curva diagonal amplia blanca #FFFFFF que sube de izquierda a derecha y tapa la
base de la escena. Sobre el borde de la curva, una franja fina naranja #F97316 y otra naranja profundo #C2410C.
```

### 6.2 Pie del login — `cabeceras/pie-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×466 · **Fondo:** opaco

```
Banda decorativa horizontal para el pie de una pantalla móvil, estilo gráfico vectorial pulido con volumen suave.
Arriba: color #F8FAFC liso. Desde la izquierda nace una ola amplia que baja y llena la parte inferior con un degradado
de óxido noche #431407 (abajo a la izquierda) a naranja profundo #C2410C (derecha). Sobre el borde superior corren dos
líneas curvas finas y brillantes: una naranja #F97316 y otra naranja claro #FDBA74. Dentro de la ola, a la derecha, la
silueta tenue de herramientas (llave, engranaje, rueda, gato hidráulico) en naranja claro al 20% de opacidad. En el
centro de la zona oscura, un espacio liso. Proporción final muy panorámica (aprox. 3,3:1).
```

### 6.3 Cabecera de Inicio y de las secciones — `cabeceras/cabecera-inicio.png`

- **Generación:** 1536×1024 · **Final:** 1536×685 · **Fondo:** opaco

```
Banner horizontal para la cabecera de la pantalla principal de una app para talleres mecánicos, estilo fotografía
semirrealista muy pulida. Lado derecho (40%): el frente de un auto genérico con el capó abierto, un carro de
herramientas naranja y una llave de cruz. Lado izquierdo y centro (60%): fondo amplio y limpio en degradado de naranja
profundo #C2410C (arriba a la izquierda) a naranja #F97316 hacia la derecha, sin objetos, con contraste para texto
blanco. Borde inferior: una curva suave en #F8FAFC que sube levemente hacia la derecha, con una línea fina #FDBA74.
```

### 6.4 Curva decorativa de las hojas — `decor/card-curve.png`

- **Generación:** 1536×1024 · **Final:** 1000×400 · **Fondo:** transparente

```
Elemento decorativo vectorial: una ola suave que entra desde la esquina inferior derecha y sube en curva hacia la
izquierda, ocupando el cuarto inferior derecho del lienzo. Degradado de naranja #F97316 a naranja claro #FDBA74, con
un borde superior brillante y una segunda ola más fina y transparente detrás. El resto del lienzo transparente.
```

---

## 7. Ilustraciones (800×500, fondo transparente)

```
Ilustración horizontal para una app de órdenes de trabajo para talleres mecánicos, estilo 3D suave de ícono, fondo
completamente transparente (PNG con alfa). Paleta estricta: naranja #F97316, naranja profundo #C2410C, naranja claro
#FDBA74, crema #FFEDD5, óxido noche #431407 y grafito #1F2937 para metal y neumáticos. Composición centrada con margen
del 10%.

Escena: {ESCENA}
```

| Archivo | Escena |
|---|---|
| `ilustraciones/bienvenida-taller.png` | El portón abierto de un taller pequeño con un carro de herramientas naranja y una tablilla con check. Uso: registro de un taller nuevo. |
| `ilustraciones/aprobacion.png` | Un teléfono con una hoja de presupuesto en pantalla y un sello circular con check naranja al lado. Uso: el cliente aprueba el presupuesto. |
| `ilustraciones/aviso-cliente.png` | Un teléfono con dos globos de chat genéricos (sin logos) y una llave de auto. Uso: aviso al cliente. |
| `ilustraciones/respaldo.png` | Una carpeta naranja con hojas entrando en una nube con una flecha y un escudo con check. Uso: respaldo. |
| `ilustraciones/pdf-comprobante.png` | Una hoja de documento con esquina doblada, franja naranja arriba, renglones lisos y un sello con check. Uso: PDF. |
| `ilustraciones/fotos-ingreso.png` | Una cámara de fotos genérica frente a un auto genérico con un pequeño marco de foto y un rayón señalado con un círculo. Uso: fotos de ingreso. |

## 8. Estados vacíos (600×600, fondo transparente)

```
Ilustración de estado vacío para una app móvil de talleres mecánicos, estilo 3D suave de ícono, amigable y simple,
que se lea a 140 px. Fondo completamente transparente (PNG con alfa). Paleta estricta: naranja #F97316, naranja
profundo #C2410C, naranja claro #FDBA74, crema #FFEDD5, óxido noche #431407 y grafito #1F2937. Composición centrada
con 12% de margen.

Escena: {ESCENA}
```

| Archivo | Escena |
|---|---|
| `vacios/vacio-ordenes.png` | Una tablilla naranja con una hoja en blanco, una llave inglesa y un signo «+» suave. |
| `vacios/vacio-clientes.png` | Una agenda abierta con páginas en blanco y siluetas redondeadas de dos personas (sin rostros). |
| `vacios/vacio-vehiculos.png` | Un elevador de taller vacío con un cono naranja. |
| `vacios/vacio-catalogo.png` | Una estantería vacía con una caja de repuesto sin etiqueta. |
| `vacios/vacio-busqueda.png` | Una lupa naranja sobre una rueda con un signo de pregunta suave. |
| `vacios/vacio-pagos.png` | Una alcancía naranja con una moneda y un recibo enrollado. |
| `vacios/vacio-fotos.png` | Una cámara de fotos con un marco de foto vacío. |
| `vacios/vacio-proximos.png` | Una hoja de calendario con una llave inglesa y un reloj pequeño. |
| `vacios/vacio-historial.png` | Una línea de tiempo con tres puntos y una rueda pequeña. |
| `vacios/vacio-usuarios.png` | Un gafete de trabajo naranja con la silueta de una persona con gorra. |
| `vacios/vacio-reporte.png` | Un gráfico de barras vacío con una tablilla cerrada. |
| `vacios/vacio-avisos.png` | Una campanita naranja tranquila con un check pequeño. |
| `vacios/vacio-favoritos.png` | Una estrella naranja grande sobre una caja de herramientas cerrada. |
| `vacios/vacio-ayuda.png` | Un globo de chat naranja con un signo de pregunta suave y una llave inglesa pequeña. |

## 9. Catálogo: rubros de repuestos y servicios (400×400, fondo transparente)

```
Ícono de rubro para el catálogo de repuestos de un taller mecánico, estilo 3D suave brillante, como una familia de
íconos coherente: objetos agrupados sobre un disco crema #FFEDD5 con sombra suave. Todo genérico, sin texto ni marcas.
Fondo transparente fuera del disco. Composición centrada con 10% de margen.

Rubro: {RUBRO}
```

| Archivo | Rubro |
|---|---|
| `categorias/motor.png` | Motor: un pistón, una bujía y una correa. |
| `categorias/frenos.png` | Frenos: un disco de freno con su pinza naranja y pastillas. |
| `categorias/suspension.png` | Suspensión: un amortiguador con resorte naranja. |
| `categorias/electrico.png` | Eléctrico: una batería sin marca, cables y un foco de auto. |
| `categorias/lubricantes.png` | Aceite y filtros: un bidón de aceite liso naranja y un filtro. |
| `categorias/llantas.png` | Llantas: un neumático con aro y una llave de cruz. |
| `categorias/carroceria.png` | Carrocería: una puerta de auto genérica, una pistola de pintura y una lija. |
| `categorias/otros.png` | Otros: una caja de herramientas naranja cerrada. |

## 10. Tipos de vehículo o equipo (400×400, plantilla de la sección 9)

| Archivo | Tipo |
|---|---|
| `tipos/auto.png` | Un auto sedán genérico naranja de tres cuartos. |
| `tipos/camioneta.png` | Una camioneta genérica de carga naranja. |
| `tipos/moto.png` | Una moto genérica naranja. |
| `tipos/equipo.png` | Un generador o motobomba genérico naranja con ruedas. |

## 11. Bienvenida de 3 pasos (800×800, fondo transparente, plantilla de la sección 7)

| Archivo | Escena |
|---|---|
| `bienvenida/bienvenida-recibe.png` | Un auto genérico entrando al taller con una cámara de fotos y una tablilla. Paso 1: recibe y fotografía. |
| `bienvenida/bienvenida-repara.png` | Un motor genérico con una llave inglesa y una hoja de presupuesto con check. Paso 2: diagnostica, presupuesta y repara. |
| `bienvenida/bienvenida-entrega.png` | Una llave de auto sobre un recibo con check y monedas, con un teléfono con globo de chat. Paso 3: avisa, cobra y entrega. |

---

## Lista de control al recibir las imágenes

- [x] Colores de la paleta (naranja, naranja profundo, crema y óxido noche), sin verde dominante.
- [x] Sin texto, placas, logos reales ni marcas de agua (revisar autos, motos, latas y cajas).
- [x] Zonas libres despejadas (izquierda de las cabeceras, centro del pie).
- [x] Los PNG transparentes tienen alfa real; esquinas negras redondeadas → se rellenan.
- [x] Cada archivo pesa menos de 500 KB.
- [x] Un commit por imagen («Imagen: <nombre>»).

## Inventario

Codex respondió, pero sin su herramienta de imágenes, así que con autorización del usuario las 44 imágenes se
dibujaron como ilustraciones vectoriales SVG (planas, con degradados suaves, sombras y volumen, en la paleta naranja y
grafito de la sección 3, sin texto ni marcas) y se convirtieron a PNG con resvg, con la medida final de cada sección y
transparencia real donde corresponde. Un commit por imagen («Imagen: <nombre>»).

| Grupo | Origen | Contenido |
|---|---|---|
| `marca/` (icon, adaptive-icon, splash, favicon, pdf-marca) | Dibujada | Tablilla naranja con check, llave inglesa y engranaje grafito; arco óxido noche |
| `cabeceras/` | Dibujada | Taller con tablero de llaves, auto en el elevador, moto, carro de herramientas y tablilla; ola óxido noche en el pie |
| `decor/card-curve` | Dibujada | Ola naranja |
| `ilustraciones/` (6) | Dibujada | Portón del taller, aprobación, aviso al cliente, respaldo, PDF y fotos de ingreso |
| `bienvenida/` (3) | Dibujada | Recibe, repara y entrega |
| `vacios/` (14) | Dibujada | Una escena propia por estado vacío |
| `categorias/` (8) y `tipos/` (4) | Dibujada | Rubros y vehículos sobre disco crema |

Cuando Codex vuelva a tener su herramienta de imágenes, se pueden regenerar con los prompts de arriba en las mismas
rutas (sin tocar código).
