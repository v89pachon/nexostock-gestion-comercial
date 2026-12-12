# Manual técnico — NexoStock (exportación Figma Make)

## Fuente y alcance
Este documento describe el código recuperado del archivo `Prototipo Funcional con Inicio de Sesión.make`. La exportación contiene una aplicación Next.js con React y TypeScript, integrada con Payload CMS.

## Stack identificado
- Next.js 16.4.2
- React / React DOM 19.3.1
- TypeScript 6.0.3
- Payload CMS 4.0.0-beta.6
- pnpm 9, 10 u 11

## Estructura relevante
- `src/app/(frontend)/page.tsx`: página principal; obtiene la sesión de usuario en el servidor.
- `src/app/(frontend)/NexoStockApp.tsx`: interfaz cliente, navegación y módulos.
- `src/app/(frontend)/auth-actions.ts`: registro, login y logout.
- `src/app/(frontend)/styles.css`: estilos.
- `src/lib/app-auth.ts`: cookie de sesión HTTP-only y autenticación Payload.
- `src/lib/payload.ts`: acceso a Payload.
- `src/collections/Users.ts`: colección de usuarios.
- `src/payload.config.ts`: configuración CMS.

## Módulos visibles
Inicio, Productos, Clientes, Pedidos, Ventas, Inventario, Proveedores, Presupuesto, Reportes, Configuración y Asistente Nexo.

## Autenticación y persistencia
El registro crea usuarios en Payload y el login establece una cookie `app-session` HTTP-only. La sesión predeterminada dura siete días, ajustada a la expiración del token cuando se dispone de ella.

Los datos operativos de productos, clientes, pedidos, ventas, gastos, meta mensual y configuración se leen y escriben en `localStorage`, con claves diferenciadas por usuario. Por ello no existe sincronización centralizada de estos registros en el código inspeccionado.

## Ejecución local
Requisitos declarados: Node.js >= 24.22.1 y pnpm 9, 10 u 11.

```bash
pnpm install
pnpm dev
```

Abrir http://localhost:3000. Fuera de Figma Make pueden ser necesarias variables y servicios de Payload. No añadir credenciales al repositorio.

## Estado de validación
Se recuperó e inspeccionó el código fuente. No se ejecutó una compilación verificable ni una batería de pruebas de esta versión. Antes de presentarla como funcionalmente validada, ejecutar `pnpm build`, probar registro/login/logout, persistencia tras recarga, módulos comerciales y validaciones de inventario.

## Diferencia respecto a las pruebas anteriores
Los casos P01–P13 y P14 documentados previamente corresponden a la versión HTML/CSS/JavaScript anterior. No son evidencia de pruebas realizadas sobre la exportación Figma Make.
