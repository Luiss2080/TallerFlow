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

**TallerFlow** es una app móvil para Android e iOS que funciona sin conexión: los datos quedan en el teléfono.

**Para:** Talleres de autos y motos · **Estado:** en desarrollo (base programada y ejecutada en versión web, sin probar en teléfono)

## 🎬 Vista rápida

<table>
  <tr>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/inicio.png"><img src="docs/screenshots/inicio.png" width="100%" alt="Lista de registros de TallerFlow" /></a><br /><sub>Inicio</sub></td>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/nuevo.png"><img src="docs/screenshots/nuevo.png" width="100%" alt="Formulario para registrar orden" /></a><br /><sub>Formulario</sub></td>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/detalle.png"><img src="docs/screenshots/detalle.png" width="100%" alt="Detalle de un registro de TallerFlow" /></a><br /><sub>Detalle</sub></td>
  </tr>
</table>

Capturas de la app ejecutada en su versión web, a tamaño de teléfono y con datos de ejemplo. En Android o iOS puede verse con pequeñas diferencias.

Flujo principal:

```text
Inicio (lista) → Registrar → Detalle → agregar datos y ver el resumen
```

## ✨ Características

| Característica | Detalle |
|---|---|
| Lista y alta, pantalla de detalle y formularios | Órdenes con trabajos, repuestos y total |
| Base de datos local SQLite y validaciones con pruebas | Programado |

### 📝 Cómo se usa

1. En **Inicio**, toca **Registrar orden** y completa el formulario.
2. Toca un registro de la lista para volver a abrirlo; al guardar uno nuevo se abre solo.
3. En el detalle se ve **total de la orden** y se agregan: trabajos y repuestos.

### Datos que registra

**Orden**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Cliente | Texto | Sí |
| Teléfono | Texto | No |
| Placa | Texto | Sí |
| Modelo | Texto | No |
| Diagnóstico | Texto | No |

**Trabajos y repuestos**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Descripción | Texto | Sí |
| Cantidad | Número mayor que cero | Sí |
| Precio unitario (Bs) | Número mayor que cero | Sí |

### Reglas que aplica la app

- El total de la orden es la suma de cantidad × precio de cada trabajo o repuesto.
- Cada orden nueva queda como «recibido»; la app todavía no permite cambiar ese estado.
- Los datos se guardan solo en el dispositivo: no hay cuentas, servidor ni copia de seguridad.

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
npm test
npx tsc --noEmit
npx expo lint
```

Cuentas de prueba en [docs/CREDENCIALES.md](docs/CREDENCIALES.md). Vista web: `npx expo start --web --port 8102`.

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo, en una base SQLite local por taller. No hay servidor ni sincronización.
- Cuentas con contraseña (sal y SHA-256 en 1.000 rondas) y límite de intentos en el login; roles Dueño y Mecánico.
- Respaldo y restauración desde **Cuenta → Respaldo**.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- Enlace de aprobación abierto desde el teléfono del cliente (requiere servidor): hoy se aprueba en el teléfono del taller con nombre y firma.
- Prueba en un teléfono real y APK: hasta ahora se ejecutó en la versión web.
- Imágenes finales con Codex (las actuales son del generador local).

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
