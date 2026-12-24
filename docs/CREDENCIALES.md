# Credenciales de prueba

Las cuentas de demostración se crean solas la primera vez que se abre la app en modo desarrollo (`__DEV__`). En el login, la fila **«Acceso rápido de prueba»** completa el usuario y la contraseña con un toque (después se toca **Iniciar sesión**). Esa fila no aparece en la versión publicada.

| Usuario | Contraseña | Nombre | Rol | Taller | Para probar |
|---|---|---|---|---|---|
| `hugo` | `taller123` | Hugo Arteaga | Dueño | Taller Arteaga (con datos) | Todo: recepción por placa, fotos, presupuesto con aprobación y firma, tablero por estado, aviso por WhatsApp, cobros con comprobante PDF, próximos servicios, catálogo, datos del taller, estadísticas, equipo y respaldo |
| `mario` | `taller123` | Mario Céspedes | Mecánico | Taller Arteaga (con datos) | Lo que puede un mecánico: recibir, diagnosticar, avanzar estados, avisar y agregar clientes (sin cobrar, borrar, catálogo, taller ni estadísticas) |
| `sonia` | `taller123` | Sonia Ribera | Dueña | Motos Ribera (vacío) | Los estados vacíos y el primer uso |

Cada taller guarda sus datos en su propia base local; las cuentas están en una base aparte. Un taller creado desde **Crear taller** empieza vacío con su dueño.

## Ver la app

```bash
npm install
npx expo start --web --port 8102   # vista web en http://localhost:8102 (solo para probar)
npx expo start                     # Expo Go en Android/iOS
```
