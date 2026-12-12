# NexoStock — Manual técnico de implementación (Actividad 3)

**Proyecto:** NexoStock — Gestión de pedidos, ventas e inventario en pequeños negocios  
**Institución:** Corporación Universitaria Iberoamericana  
**Programa:** Ingeniería de Software  
**Asignatura:** Proyecto de Software  
**Estudiante:** Diana Marcela Pachón  
**Docente:** Ana Milena Mosquera  
**Año:** 2026

> Documento de continuidad de las actividades 2 y 4. Este manual describe la implementación orientada a objetos que se encuentra en `app/app.js`. El prototipo conserva su alcance académico y sus limitaciones de almacenamiento local.

## 1. Objetivo de la implementación

Implementar el prototipo web de NexoStock mediante un lenguaje orientado a objetos, manteniendo los módulos definidos en el proyecto: panel principal, productos, clientes, pedidos, ventas, inventario, alertas y reportes. La implementación traduce a código las reglas de negocio y los criterios de aceptación definidos en las actividades anteriores.

## 2. Lenguaje y justificación

Se utiliza **JavaScript moderno (ES6+) con clases**, junto con HTML5 y CSS3. Es apropiado porque el prototipo de la Actividad 4 es una aplicación web ejecutable en el navegador y ya utiliza JavaScript. La orientación a objetos permite representar las entidades del negocio mediante clases, encapsular validaciones y separar la lógica del modelo de la presentación.

No se introduce un lenguaje de servidor ni una base de datos porque no forman parte del alcance de esta versión. El almacenamiento continúa en `localStorage`, únicamente para demostración.

## 3. Requisitos funcionales cubiertos

| Requisito | Implementación |
|---|---|
| RF01 | Panel con indicadores mediante `NexoStock.dashboard()` y la vista `dashboard()`. |
| RF02 | Perfiles de demostración visuales; no hay autenticación real. |
| RF03 | Alta, consulta, edición, búsqueda y desactivación de productos. |
| RF04 | Ajuste de existencias con validación para impedir valores negativos. |
| RF05 | Registro, edición, búsqueda y consulta de clientes. |
| RF06 | Creación, confirmación y cancelación de pedidos. |
| RF07 | Registro de ventas asociadas a cliente y productos. |
| RF08 | Validación previa del inventario y descuento de unidades vendidas. |
| RF09 | Exportación de reporte CSV y respaldo JSON. |
| RF10 | Alertas cuando las existencias son menores o iguales al mínimo. |

## 4. Arquitectura y estructura del proyecto

La aplicación se organiza en tres archivos principales:

- `app/index.html`: estructura de la interfaz y puntos de montaje de los módulos.
- `app/styles.css`: presentación visual adaptable a pantallas de escritorio y móviles.
- `app/app.js`: clases del dominio, persistencia, reglas de negocio, exportaciones y control de interfaz.

Clases principales de `app/app.js`:

| Clase | Responsabilidad |
|---|---|
| `Product` | Representa un producto y valida SKU, precio, existencias y mínimo. |
| `Customer` | Representa un cliente y valida su información básica. |
| `Order` | Representa un pedido, sus productos, total, fecha y estado. |
| `Sale` | Representa una venta y sus líneas de detalle. |
| `StorageService` | Lee y guarda el estado en `localStorage`. |
| `NexoStock` | Coordina entidades, reglas comerciales, inventario y reportes. |
| `NexoStockUI` | Controla navegación, formularios, tablas, mensajes y eventos de la interfaz. |

## 5. Implementación orientada a objetos

### 5.1 Entidad Producto

La clase encapsula los atributos principales y las reglas de validación.

```javascript
class Product {
  constructor(data = {}) {
    this.id = data.id || uid("PRO");
    this.sku = String(data.sku || "").trim().toUpperCase();
    this.name = String(data.name || "").trim();
    this.price = Number(data.price || 0);
    this.stock = Number(data.stock || 0);
    this.minimum = Number(data.minimum || 0);
    this.active = data.active !== false;
  }

  validate(products = []) {
    if (!this.sku || !this.name) {
      throw new Error("El SKU y el nombre son obligatorios.");
    }
    if (products.some(p => p.sku === this.sku && p.id !== this.id)) {
      throw new Error("El SKU ya está registrado.");
    }
    if (!Number.isFinite(this.price) || this.price <= 0) {
      throw new Error("El precio debe ser mayor que cero.");
    }
    if (!Number.isInteger(this.stock) || this.stock < 0 ||
        !Number.isInteger(this.minimum) || this.minimum < 0) {
      throw new Error("Las existencias y el mínimo deben ser enteros no negativos.");
    }
  }

  get lowStock() {
    return this.stock <= this.minimum;
  }
}
```

### 5.2 Persistencia local

La clase `StorageService` centraliza el acceso al almacenamiento del navegador:

```javascript
class StorageService {
  load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
    } catch {
      return null;
    }
  }

  save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
}
```

### 5.3 Registro de ventas y control de inventario

La operación consolida las líneas que corresponden al mismo producto y valida la cantidad total requerida antes de modificar existencias. Así se evita que varias líneas individualmente válidas superen en conjunto el stock disponible.

```javascript
registerSale(customerId, items, orderId = null) {
  if (!this.state.customers.some(c => c.id === customerId)) {
    throw new Error("Seleccione un cliente.");
  }

  const lines = this.buildLines(items);
  const quantities = new Map();
  for (const line of lines) {
    quantities.set(line.productId,
      (quantities.get(line.productId) || 0) + line.quantity);
  }

  for (const [productId, quantity] of quantities) {
    const product = this.product(productId);
    if (product.stock < quantity) {
      throw new Error("Stock insuficiente para " + product.name +
        ". Disponible: " + product.stock + ".");
    }
  }

  for (const [productId, quantity] of quantities) {
    this.product(productId).stock -= quantity;
  }

  const sale = new Sale({
    customerId,
    items: lines,
    total: lines.reduce((sum, item) => sum + item.subtotal, 0),
    orderId
  });

  this.state.sales.unshift(sale);
  if (orderId) {
    const order = this.state.orders.find(o => o.id === orderId);
    if (order) order.status = "Vendido";
  }
  this.persist();
  return sale;
}
```

### 5.3.1 Actualización segura de clientes

La actualización valida una nueva instancia de cliente antes de sustituir el registro existente, para evitar cambios parciales cuando la información no cumple las reglas.

```javascript
const updated = new Customer({...this.state.customers[index], ...data, id});
updated.validate();
this.state.customers[index] = updated;
this.persist();
```

### 5.4 Reglas de pedidos

- Un pedido nuevo queda en estado `Pendiente`.
- Confirmar un pedido modifica su estado, pero no reserva inventario.
- Cancelar un pedido no modifica las existencias.
- Convertir un pedido en venta vuelve a validar el stock disponible.

### 5.5 Alertas y reportes

El método `lowStock()` consulta los productos activos cuyo stock es menor o igual al mínimo. Los métodos `exportCSV()` y `exportJSON()` preparan los archivos de reporte y respaldo.

## 6. Correspondencia con los criterios de aceptación

| Criterio | Verificación técnica |
|---|---|
| CA01 | Al abrir `app/index.html` se carga el panel con datos de demostración. |
| CA02 | `Product.validate()` rechaza SKU duplicado, precio no positivo y stock negativo. |
| CA03 | Los campos de búsqueda filtran productos y clientes. |
| CA04 | `createOrder()` crea pedidos pendientes sin descontar existencias. |
| CA05 | `registerSale()` descuenta la cantidad exacta de una venta válida. |
| CA06 | La venta con stock insuficiente se rechaza antes de modificar existencias. |
| CA07 | `lowStock()` identifica productos en nivel mínimo o inferior. |
| CA08 | Las acciones de reportes descargan CSV y JSON. |
| CA09 | Los cambios se conservan en el mismo navegador mediante `localStorage`. |
| CA10 | La interfaz y este manual declaran que el almacenamiento es local y los roles son demostrativos. |

## 7. Instalación y ejecución

1. Clonar o descargar el repositorio.
2. Abrir la carpeta del proyecto.
3. Ingresar a `app`.
4. Abrir `index.html` con Chrome, Edge o Firefox actualizado.
5. Utilizar los datos de demostración o registrar información ficticia.
6. Para volver al estado inicial, usar el botón **Restablecer demo**.

No se requiere instalar paquetes ni configurar un servidor para esta versión.

## 8. Plan de pruebas

El repositorio contiene `evidencias/plan_pruebas.md` con 14 casos manuales. Deben ejecutarse y registrarse con fecha, navegador, responsable y captura real. Los estados permanecen como **Pendiente** hasta que se ejecute cada prueba; este manual no declara pruebas aprobadas sin evidencia.

Casos esenciales: validación de SKU, precio y existencias; búsqueda; creación y confirmación de pedidos; venta válida; rechazo de venta sin stock; alertas; ajuste de inventario; cancelación; exportación; y persistencia tras recargar.

## 9. Limitaciones y mejoras futuras

Esta versión es un prototipo académico. Los datos permanecen en el navegador donde se ejecuta la aplicación y no se sincronizan entre usuarios o dispositivos. Los perfiles no implementan autenticación ni autorización real. No se deben almacenar datos personales sensibles ni utilizar la aplicación como sistema comercial de producción.

Como evolución se recomienda incorporar backend, base de datos centralizada, autenticación segura, autorización del lado servidor, auditoría de movimientos, pruebas automatizadas y revisión de privacidad.

## 10. Conclusiones

La implementación de NexoStock utiliza clases para modelar los elementos del negocio y centraliza las reglas de pedidos, ventas e inventario. La validación previa de existencias evita que una venta produzca inventario negativo. La separación entre HTML, CSS y JavaScript facilita el mantenimiento y la evolución del prototipo.

La entrega técnica complementa la formulación de la Actividad 2 y el prototipo de la Actividad 4. La validación final depende de ejecutar el plan de pruebas y adjuntar evidencias auténticas.

## 11. Referencia del repositorio

Repositorio del proyecto: https://github.com/v89pachon/nexostock-gestion-comercial

**Nota para la entrega:** este archivo es la fuente editable del manual técnico. Para cumplir literalmente el formato solicitado por la docente, debe exportarse a PDF y anexarse junto con el documento de continuidad de las actividades anteriores.
