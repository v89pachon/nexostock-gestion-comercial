# Plan de pruebas manuales — NexoStock

**Nota:** registrar el resultado real y adjuntar captura después de ejecutar cada caso. Todos los estados inician como Pendiente.

| ID | Caso | Procedimiento | Resultado esperado | Estado |
|---|---|---|---|---|
| P01 | Inicio | Abrir app/index.html | Se visualiza el panel y los indicadores | Pendiente |
| P02 | SKU duplicado | Crear un producto con SKU ya registrado | El sistema rechaza el registro | Pendiente |
| P03 | Precio inválido | Crear producto con precio cero | El sistema rechaza el registro | Pendiente |
| P04 | Existencias negativas | Intentar guardar stock negativo | El sistema rechaza el registro | Pendiente |
| P05 | Búsqueda | Buscar producto por nombre/SKU y cliente por nombre | Se filtran los registros | Pendiente |
| P06 | Pedido | Crear pedido | Queda Pendiente y no descuenta stock | Pendiente |
| P07 | Confirmación | Confirmar pedido | Cambia estado, sin reservar stock | Pendiente |
| P08 | Venta válida | Registrar venta con stock suficiente | Se descuenta la cantidad exacta | Pendiente |
| P09 | Venta sin stock | Intentar vender más unidades que las disponibles | Se rechaza y el inventario no cambia | Pendiente |
| P10 | Alerta | Dejar stock igual o inferior al mínimo | El producto aparece en alertas | Pendiente |
| P11 | Ajuste | Aumentar y disminuir existencias | Actualiza el stock y no permite negativos | Pendiente |
| P12 | Cancelación | Cancelar pedido | Cambia a Cancelado y no modifica stock | Pendiente |
| P13 | Exportación | Descargar CSV y JSON | Se descargan archivos con datos actuales | Pendiente |
| P14 | Persistencia | Modificar un registro y recargar el navegador | Los cambios permanecen en el mismo navegador | Pendiente |

## Registro de ejecución

| Fecha | Responsable | Navegador/versión | Pruebas ejecutadas | Evidencia |
|---|---|---|---|---|
| Por completar | Por completar | Por completar | Por completar | Por adjuntar |
