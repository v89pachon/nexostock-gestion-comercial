# NexoStock — versión recuperada de Figma Make

Esta carpeta contiene el código fuente exportado desde el archivo `Prototipo Funcional con Inicio de Sesión.make`.

## Tecnologías
- Next.js 16 / React 19
- TypeScript 6
- Payload CMS 4 beta
- CSS y pnpm

## Ejecutar localmente
Requisitos: Node.js `>=24.22.1` y pnpm 9, 10 u 11.

```bash
pnpm install
pnpm dev
```

Abrir `http://localhost:3000`. La autenticación se conecta con Payload. Para un entorno distinto al de Figma Make pueden requerirse variables y servicios de Payload; no se incluyen credenciales ni secretos en este repositorio.

## Alcance y persistencia
La sesión de usuario se gestiona en el servidor mediante una cookie HTTP-only y Payload. Los datos operativos (productos, clientes, pedidos, ventas, gastos, meta y configuración) se guardan en `localStorage` por navegador/usuario. No hay sincronización centralizada de esos datos en la implementación inspeccionada.

## Estado de verificación
El código fue recuperado e inspeccionado estáticamente. No se declara compilación ni pruebas funcionales aprobadas para esta exportación. Ejecutar `pnpm install`, `pnpm dev`, `pnpm build` y el plan de pruebas antes de desplegar.
