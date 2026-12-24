<div align="center">

<img src="docs/assets/logo.svg" alt="TallerFlow" width="96" height="96"/>

# TallerFlow

**Fotos de ingreso, presupuesto aprobado desde el celular y aviso del próximo servicio.**

<p>
<img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo"/>
<img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native"/>
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript"/>
<img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite"/>
<img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT"/>
</p>

[💡 Propuesta](#-propuesta) · [📱 Capturas](#-capturas) · [🚀 Características](#-características) · [📝 Cómo se usa](#-cómo-se-usa) · [🧰 Stack](#-stack) · [📂 Estructura](#-estructura) · [🔧 Configuración](#-configuración) · [🧪 Pruebas](#-pruebas) · [🤝 Contribuir](#-contribuir) · [📄 Licencia](#-licencia)

</div>

---

## 💡 Propuesta

Fotos de ingreso, presupuesto aprobado desde el celular y aviso del próximo servicio.

**Para:** Talleres de autos y motos · **Estado:** en desarrollo (base programada y ejecutada en versión web, sin probar en teléfono)

## 📱 Capturas

| Inicio | Formulario | Detalle |
|:---:|:---:|:---:|
| <img src="docs/screenshots/inicio.png" width="240" alt="Lista de registros de TallerFlow"/> | <img src="docs/screenshots/nuevo.png" width="240" alt="Formulario para registrar orden"/> | <img src="docs/screenshots/detalle.png" width="240" alt="Detalle de un registro de TallerFlow"/> |

Capturas de la app ejecutada en su versión web, a tamaño de teléfono y con datos de ejemplo. En Android o iOS puede verse con pequeñas diferencias.

## 🚀 Características

### Ya programado
- Lista y alta, pantalla de detalle y formularios: órdenes con trabajos, repuestos y total.
- Base de datos local SQLite y validaciones con pruebas.

### Planificado
- [ ] Editar y borrar registros
- [ ] Ficha del vehículo
- [ ] Fotos de ingreso
- [ ] Presupuesto con aprobación (requiere servidor)
- [ ] Estado de la orden
- [ ] Historial
- [ ] Aviso de próximo servicio

## 📝 Cómo se usa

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

## 🧰 Stack

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Pruebas | Jest |

## 🗺️ Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (11 días)
3. Diferenciador (6 días)
4. Piloto y lanzamiento (12 días)

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## 📂 Estructura

```
TallerFlow/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

## 🔧 Configuración

Requisitos: Node.js 20+ y Expo Go o un emulador.

```bash
git clone https://github.com/Luiss2080/TallerFlow.git
cd TallerFlow
npm install
npx expo start
```

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
```

## 🤝 Contribuir

Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

---

<div align="center">

Hecho por [Luiss2080](https://github.com/Luiss2080)

</div>
