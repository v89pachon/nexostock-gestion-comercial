# Manual técnico de implementación — NexoStock

**Proyecto:** Gestión de pedidos, ventas e inventario en pequeños negocios  
**Institución:** Corporación Universitaria Iberoamericana  
**Programa:** Ingeniería de Software  
**Estudiante:** Diana Marcela Pachón  
**Docente:** Ana Milena Mosquera  
**Año:** 2026

## 1. Propósito

Este manual documenta la implementación orientada a objetos del prototipo NexoStock, en continuidad con la Actividad 2 y el prototipo de la Actividad 4. El sistema organiza productos, clientes, pedidos, ventas, inventario, alertas y exportación de reportes.

## 2. Selección tecnológica

Se seleccionó **JavaScript ES6+ con programación orientada a objetos**, junto con HTML5 y CSS3. Esta decisión mantiene la continuidad con el prototipo web descrito en la Actividad 4, permite ejecutar la aplicación directamente en navegadores modernos y aporta clases, constructores, encapsulación por módulos/clases y métodos de negocio sin introducir dependencias de servidor.

## 3. Arquitectura y estructura

```text
app/
├── index.html       # Estructura de la interfaz
├── styles.css       # Presentación adaptable
└── app.js           # Modelo de dominio, persistencia y controlador
```

La implementación está separada en tres responsabilidades:
- **Presentación:** `index.html` y `styles.css`.
- **Dominio y reglas de negocio:** clases `Product`, `Customer`, `Order`, `Sale` y `NexoStock`.
- **Persistencia y coordinación:** `StorageService` y `NexoStockUI`.

## 4. Modelo orientado a objetos

| Clase | Responsabilidad |
|---|---|
| `Product` | Representar productos y validar SKU único, precio y existencias. |
| `Customer` | Representar clientes y validar datos obligatorios. |
| `Order` | Mantener el pedido, sus ítems, total y estado. |
| `Sale` | Registrar una venta, sus ítems, fecha y total. |
| `StorageService` | Leer y guardar el estado en localStorage. |
| `NexoStock` | Aplicar reglas de negocio y coordinar las entidades. |
| `NexoStockUI` | Gestionar navegación, formularios, tablas y acciones de la interfaz. |

## 5. Reglas de negocio implementadas

1. Cada producto debe tener SKU único.
2. El precio debe ser mayor que cero; stock y mínimo deben ser enteros no negativos.
3. Un pedido nuevo queda pendiente y no descuenta inventario.
4. Confirmar un pedido cambia su estado, pero no reserva existencias.
5. Antes de registrar una venta se valida la disponibilidad de todos los productos.
6. La validación completa se ejecuta antes de descontar unidades, evitando ventas parciales por falta de stock.
7. Una venta válida descuenta las cantidades vendidas.
8. Los productos con stock menor o igual al mínimo aparecen en alertas.
9. Los clientes con operaciones asociadas no se pueden eliminar.
10. Se pueden descargar reportes CSV y respaldos JSON.

## 6. Requerimientos relacionados

La implementación atiende los requerimientos funcionales RF01–RF10 descritos en el documento base: panel (RF01), perfiles demostrativos (RF02; sin autenticación real), productos (RF03), existencias (RF04), clientes (RF05), pedidos (RF06), ventas (RF07), validación y descuento de stock (RF08), exportación (RF09) y alertas (RF10).

Los requisitos no funcionales RNF01–RNF08 se mantienen como criterios de revisión. En particular, no se afirma autenticación segura, rendimiento medido ni compatibilidad certificada sin pruebas documentadas.

## 7. Instalación y ejecución

1. Descargar o clonar el repositorio.
2. Abrir la carpeta `app`.
3. Abrir `index.html` en Chrome, Edge o Firefox actualizado.
4. La aplicación crea datos demostrativos en el navegador.
5. Usar **Restablecer demo** para recuperar los registros iniciales.

No requiere instalación de paquetes. La persistencia utiliza localStorage del navegador actual.

## 8. Manual de uso

- **Panel principal:** consultar productos activos, unidades, pedidos pendientes, ventas acumuladas y alertas.
- **Productos:** crear, editar, buscar, ajustar stock y desactivar productos.
- **Clientes:** crear, editar, buscar y eliminar clientes sin operaciones relacionadas.
- **Pedidos:** crear, confirmar, cancelar y convertir un pedido en venta.
- **Ventas:** registrar ventas directas y consultar operaciones.
- **Inventario:** revisar existencias, stock mínimo y valor comercial estimado.
- **Reportes:** descargar el CSV de ventas/inventario y el respaldo JSON.

## 9. Fragmentos representativos del código

### 9.1 Validación del producto

El método comprueba los campos obligatorios, la unicidad del SKU, el precio positivo y la integridad de las existencias.

```javascript
validate(products=[]) {
  if(!this.sku||!this.name) throw new Error("El SKU y el nombre son obligatorios.");
  if(products.some(p=>p.sku===this.sku&&p.id!==this.id)) throw new Error("El SKU ya está registrado.");
  if(!Number.isFinite(this.price)||this.price<=0) throw new Error("El precio debe ser mayor que cero.");
  if(!Number.isInteger(this.stock)||this.stock<0||!Number.isInteger(this.minimum)||this.minimum<0) {
    throw new Error("Las existencias y el mínimo deben ser enteros no negativos.");
  }
}
```

### 9.2 Validación previa a la venta

Antes de modificar el inventario, las cantidades de las líneas que pertenecen al mismo producto se consolidan y se valida el total requerido. Esto impide que dos líneas repetidas, individualmente válidas, excedan en conjunto las existencias.

```javascript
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
```

### 9.2.1 Actualización segura de clientes

La edición crea y valida una nueva instancia antes de reemplazar el registro. Si el nombre no es válido, los datos originales no se modifican.

```javascript
const updated = new Customer({...this.state.customers[index], ...data, id});
updated.validate();
this.state.customers[index] = updated;
this.persist();
```

### 9.3 Persistencia local

```javascript
save(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
```

El código completo y ejecutable está en `app/app.js`; los fragmentos anteriores son extractos explicativos.

## 10. Relación con criterios de aceptación

| Criterio | Verificación propuesta |
|---|---|
| CA01 | Abrir el panel y revisar indicadores de demostración. |
| CA02 | Intentar guardar SKU repetido, precio no positivo o stock negativo. |
| CA03 | Buscar productos y clientes por texto. |
| CA04 | Crear pedido y comprobar que no cambia el stock. |
| CA05 | Registrar venta válida y comprobar descuento exacto. |
| CA06 | Intentar vender más unidades que las disponibles y comprobar que el stock no cambia. |
| CA07 | Establecer stock igual o inferior al mínimo y revisar alertas. |
| CA08 | Descargar CSV y JSON. |
| CA09 | Recargar el navegador y comprobar persistencia local. |
| CA10 | Revisar las limitaciones de almacenamiento local y perfiles simulados. |

## 11. Limitaciones y mejoras futuras

Esta versión es un prototipo académico. localStorage no centraliza ni sincroniza datos. Los perfiles de usuario no implementan autenticación ni autorización. No debe utilizarse con información personal real ni para operación comercial. Una versión productiva requerirá backend, base de datos centralizada, autenticación segura, autorización del lado servidor, auditoría, respaldos, pruebas de seguridad y revisión de privacidad.

## 12. Estado de pruebas

Los casos se encuentran descritos en `evidencias/plan_pruebas.md`. Los resultados deben completarse después de ejecutar las pruebas y conservar evidencia real. No se declaran pruebas aprobadas sin ejecución documentada.

## 13. Continuidad del proyecto

Se conservan el nombre NexoStock, el propósito, los módulos, las reglas de negocio, los RF/RNF y los criterios de aceptación del documento de Actividad 2 y Actividad 4. La diferencia principal de esta entrega es la implementación explícita de clases y métodos orientados a objetos en JavaScript.
