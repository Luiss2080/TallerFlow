<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de TallerFlow" />
  <h1>TallerFlow</h1>
  <p><b>Fotos de ingreso, presupuesto aprobado desde el celular y aviso del próximo servicio.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="Estado: en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo" />
  <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite" />
  <img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/TallerFlow" alt="Último commit" />
  <img src="https://img.shields.io/badge/PRs-bienvenidos-brightgreen.svg" alt="PRs bienvenidos" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**TallerFlow** es una app móvil (Android e iOS, con vista web para pruebas) para talleres de autos y motos, hecha con Expo y React Native. Funciona **sin conexión**: los datos quedan en una base SQLite del teléfono, una por taller. Incluye órdenes de trabajo con cliente y vehículo, fotos de ingreso, presupuesto con repuestos y mano de obra que el cliente aprueba con nombre y firma, tablero por estado, aviso por WhatsApp, cobros con comprobante en PDF, próximos servicios, catálogo de precios, historial, estadísticas, equipo con roles (Dueño y Mecánico) y respaldo. **No** hay servidor ni sincronización, y todavía no se probó en un teléfono real (ver [limitaciones](#-lo-que-todavía-no-existe)).

## 🎬 Vista rápida

<p align="center">
  <img src="docs/screenshots/inicio.png" width="85%" alt="Inicio de TallerFlow con el saldo por cobrar de Bs 5.204,60, cifras de órdenes en proceso, listas y por aprobar, accesos rápidos y las órdenes en el taller" />
</p>

<sub>Capturas reales de la app ejecutada en su vista web (`npx expo start --web`, Chromium headless, 1440×900 y, las móviles, 390×844 a doble resolución) con los datos de demostración del taller «Arteaga», que solo existen en desarrollo.</sub>

| Tablero por estado | Próximos servicios |
|---|---|
| <img src="docs/screenshots/tablero.png" alt="Tablero con las órdenes agrupadas en Recibido, En proceso, Listo para entregar y Entregados, con placa, cliente y monto en Bs" /> | <img src="docs/screenshots/proximos.png" alt="Próximos servicios con pestañas Todos, Vencidos, Esta semana, Programados y Contactados, y recordatorios por fecha o kilometraje" /> |
| **Estadísticas del taller** | **Recibir vehículo** |
| <img src="docs/screenshots/estadisticas.png" alt="Estadísticas con facturado y cobrado en Bs, órdenes recibidas, días promedio hasta entregar y gráfica por mes" /> | <img src="docs/screenshots/nuevo.png" alt="Formulario para recibir un vehículo, con falla, kilometraje, combustible, observaciones y presupuesto de repuestos y mano de obra" /> |
| **Catálogo de precios** | |
| <img src="docs/screenshots/catalogo.png" alt="Catálogo de 28 repuestos y servicios con filtros por tipo y categoría y precios en Bs" /> | |

**Versión móvil (390×844)**

| Inicio | Detalle de una orden | Inicio de sesión |
|---|---|---|
| <img src="docs/screenshots/movil-inicio.png" width="260" alt="Inicio en celular con el saldo por cobrar, cifras del taller y accesos rápidos" /> | <img src="docs/screenshots/movil-orden.png" width="260" alt="Orden OT-0008 de una vagoneta lista para entregar, con total Bs 210,00, saldo y botones para entregar, cobrar y avisar" /> | <img src="docs/screenshots/movil-login.png" width="260" alt="Inicio de sesión en celular con usuario, contraseña y acceso rápido de prueba por rol" /> |

Flujo principal:

```text
Recibir (placa, falla, km, fotos) → presupuesto (repuestos y mano de obra) → aprobación con nombre y firma
   → Tablero: Recibido → Proceso → Listo → Entregado → aviso por WhatsApp
   → cobro con comprobante en PDF → próximo servicio (fecha o kilometraje)
```

## ✨ Características

| Característica | Detalle |
|---|---|
| Recepción | Búsqueda por placa o alta de cliente y vehículo, falla, kilometraje, combustible, observaciones y fotos de ingreso. |
| Presupuesto | Repuestos y mano de obra (del catálogo o a mano), descuento en % y total en Bs; aprobación con nombre y firma. |
| Tablero y estados | Recibido, Proceso, Listo y Entregado; aviso al cliente por WhatsApp. |
| Cobros | Pagos con saldo por cobrar y comprobante en PDF para compartir. |
| Próximos servicios | Recordatorios por fecha o kilometraje, con estados Vencido, Esta semana y Programado. |
| Clientes y vehículos | Fichas con favoritos, saldo por cobrar y órdenes asociadas. |
| Catálogo | Repuestos y servicios con categorías y precios en Bs (28 en la demo). |
| Estadísticas e historial | Facturado y cobrado por mes, órdenes por estado y mejores clientes. |
| Cuentas y equipo | Roles Dueño y Mecánico, varios talleres en el mismo teléfono, datos del taller y respaldo/restauración. |

### 📝 Cómo se usa

1. Inicia sesión (o **Crear taller**) y, en **Inicio**, toca **Recibir** para abrir una orden.
2. Agrega el presupuesto y pide al cliente su aprobación con nombre y firma.
3. Avanza la orden en el **Tablero** (mantén presionada una orden), avisa por WhatsApp y cobra.
4. Programa el próximo servicio y consúltalo en **Próximos**.

### Reglas que aplica la app

- El total de la orden es la suma de cantidad × precio de cada trabajo o repuesto, menos el descuento.
- Cada orden nueva queda como «Recibido» y se avanza desde el tablero.
- Los datos se guardan solo en el dispositivo: no hay servidor ni copia automática (el respaldo es manual).

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Pruebas | Jest |

<details>
<summary>Estructura de carpetas</summary>

```text
TallerFlow/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/TallerFlow.git
   cd TallerFlow
   npm install
   ```
2. Levanta la app.
   ```bash
   npx expo start
   ```
3. Escanea el código QR con Expo Go, o abre un emulador desde la misma terminal.

## 🧪 Pruebas

```bash
npm test          # Jest
npm run typecheck # tsc --noEmit
npm run lint      # expo lint
```

Verificado el 02/01/2027: `npm test` → **68 pruebas en 18 suites, todas pasan**; `tsc --noEmit` y `expo lint` terminan sin errores. El CI de GitHub Actions corre `tsc` y las pruebas en cada cambio. No hay pruebas de interfaz.

Cuentas de prueba en [docs/CREDENCIALES.md](docs/CREDENCIALES.md). Vista web: `npm run web` (puerto 8102).

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo, en una base SQLite local por taller. No hay servidor ni sincronización.
- Cuentas con contraseña (sal y SHA-256 en 1.000 rondas) y límite de intentos en el login; roles Dueño y Mecánico.
- Respaldo y restauración desde **Cuenta → Respaldo**.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- Enlace de aprobación abierto desde el teléfono del cliente (requiere servidor): hoy se aprueba en el teléfono del taller con nombre y firma.
- Prueba en un teléfono real y APK: hasta ahora se ejecutó en la versión web.
- Imágenes finales con Codex (las actuales son del generador local).
- Sincronización, cuentas en la nube y copia de seguridad automática.
- Defectos visibles en la vista web ancha: placas y nombres cortados con «…» en las tarjetas de Vehículos y Clientes, y en el inicio de sesión el lema roza la ilustración.

### 🗺️ Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (11 días)
3. Diferenciador (6 días)
4. Piloto y lanzamiento (12 días)

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## 🤝 Contribuir

Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · Fotos de ingreso, presupuesto aprobado desde el celular y aviso del próximo servicio</sub>
</div>
