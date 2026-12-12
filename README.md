# NexoStock — Gestión comercial

Repositorio académico con dos líneas de implementación documentadas:

1. **Versión web anterior (HTML5, CSS3 y JavaScript ES6+)**: aplicación estática ejecutable desde `app/index.html`, con persistencia local en el navegador.
2. **Versión de interfaz exportada desde Figma Make**: fuente Next.js 16, React 19, TypeScript 6 y Payload CMS 4 beta. Su documentación técnica está en [Manual_Tecnico_NexoStock_Figma_2026.md](documentos/Manual_Tecnico_NexoStock_Figma_2026.md).

## Versión web anterior
Incluye panel principal, productos, clientes, pedidos, ventas, inventario, alertas y exportación de reportes. Las pruebas P01–P13 y P14 documentadas en `evidencias/` corresponden a esta versión; no deben atribuirse a la exportación de Figma Make.

## Versión Figma Make
El archivo `Prototipo Funcional con Inicio de Sesión.make` fue aportado para esta actualización. Se recuperó una aplicación con esta estructura tecnológica:

- Next.js 16 / React 19 / TypeScript 6.
- Payload CMS 4 beta para colecciones y autenticación.
- `src/app/(frontend)/NexoStockApp.tsx`: interfaz y módulos comerciales.
- `src/app/(frontend)/auth-actions.ts`: registro, inicio y cierre de sesión.
- `src/lib/app-auth.ts`: sesión mediante cookie HTTP-only.
- `src/collections/Users.ts`: colección de usuarios.

**Importante:** los datos de productos, clientes, pedidos, ventas, gastos, meta y configuración se guardan en `localStorage`; no se sincronizan centralmente entre dispositivos. La sesión de autenticación sí se gestiona en el servidor mediante Payload. La exportación fue inspeccionada estáticamente; no se declara compilación o prueba funcional aprobada para esa versión.

El paquete de fuente recuperada y el manual Word se entregan como archivos descargables en esta conversación. Para incorporarlos como código navegable en GitHub, extrae el ZIP y sube su carpeta `nexostock_figma_export` al repositorio (por ejemplo, dentro de `figma-app/`), conservando los archivos de la versión anterior.

## Ejecutar la versión anterior
1. Clona o descarga este repositorio.
2. Abre `app/index.html` con Live Server.
3. Prueba los módulos con datos ficticios.

## Ejecutar la exportación Figma Make
Requisitos declarados por `package.json`: Node.js >= 24.22.1 y pnpm 9, 10 u 11.

```bash
pnpm install
pnpm dev
```

Abre `http://localhost:3000`. Fuera del entorno Figma Make puede ser necesario configurar servicios y variables de Payload. No se incluyen credenciales ni secretos.

## Seguridad y alcance
Ninguna de las versiones debe considerarse lista para producción sin pruebas completas, revisión de privacidad, controles de acceso, copias de seguridad y configuración de infraestructura. No introducir credenciales ni datos reales en las demostraciones.


## Entrega de implementación orientada a objetos

La versión principal de esta actividad es la aplicación HTML5, CSS3 y JavaScript ES6+ ubicada en `app/`. El archivo `app/app.js` contiene las clases `Product`, `Customer`, `Order`, `Sale`, `StorageService`, `NexoStock` y `NexoStockUI`.

Se reforzaron dos reglas de negocio:
- La actualización de clientes valida una copia antes de sustituir el registro, evitando cambios parciales si los datos son inválidos.
- El registro de ventas consolida las cantidades repetidas por producto y valida el total requerido antes de descontar existencias.

La prueba de regresión se ejecuta con:

```bash
node evidencias/regresion_validaciones.js
```

El documento académico con el manual técnico y el código numerado forma parte del paquete de entrega descargable que acompaña este repositorio. La exportación Figma Make se conserva como implementación complementaria independiente; sus tecnologías y pruebas no se deben mezclar con las de la aplicación JavaScript.
