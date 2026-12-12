# Plan de pruebas manuales — NexoStock

**Fecha de verificación final:** 12 de diciembre de 2026.

| ID | Caso | Procedimiento | Resultado esperado | Estado |
|---|---|---|---|---|
| P01 | Inicio | Abrir app/index.html | Se visualiza el panel y los indicadores | Aprobada |
| P02 | SKU duplicado | Crear producto con SKU ya registrado | Rechaza el registro duplicado | Aprobada |
| P03 | Precio inválido | Crear producto con precio cero | Rechaza el registro | Aprobada |
| P04 | Existencias negativas | Intentar guardar stock negativo | Rechaza el registro | Aprobada |
| P05 | Búsqueda | Buscar productos y clientes | Filtra los registros | Aprobada |
| P06 | Pedido | Crear pedido | Queda pendiente y no descuenta stock | Aprobada |
| P07 | Confirmación | Confirmar pedido | Cambia estado sin reservar stock | Aprobada |
| P08 | Venta válida | Registrar venta con stock suficiente | Descuenta la cantidad exacta | Aprobada |
| P09 | Venta sin stock | Intentar vender más unidades que las disponibles | Rechaza la venta y conserva inventario | Aprobada |
| P10 | Alerta | Dejar stock igual o inferior al mínimo | El producto aparece en alertas | Aprobada |
| P11 | Ajuste | Aumentar y disminuir existencias | Actualiza stock y evita negativos | Aprobada |
| P12 | Cancelación | Cancelar pedido | Cambia a Cancelado sin modificar stock | Aprobada |
| P13 | Exportación | Descargar CSV y JSON | Descarga archivos con datos actuales | Aprobada |
| P14 | Persistencia tras recarga | Crear producto, presionar F5 y revisar el listado | El producto continúa visible con sus datos | Aprobada |

## Detalle de P14 — Persistencia tras recarga

**Procedimiento realizado:** se creó en el módulo Productos el registro de prueba con SKU `PRUEBA2026`, nombre `producto de validacion`, categoría `prueba`, precio `$15.000` y existencias `10`. Después se actualizó la página con la tecla `F5`.

**Resultado observado:** después de volver a cargar la aplicación, el producto `PRUEBA2026` permaneció en el listado con el precio de `$15.000` y stock de `10` unidades. El usuario confirmó que la captura adjunta corresponde al estado posterior a la actualización.

**Conclusión:** la prueba P14 se considera aprobada en el navegador local utilizado para la demostración. La captura se conserva en el paquete de entrega como `evidencias/08_persistencia_despues_de_recarga.png`.

> Nota de alcance: las pruebas automatizadas P01–P13 se ejecutaron en un navegador aislado con almacenamiento temporal de instrumentación; P14 se verificó aparte en el navegador local del usuario, con la recarga de la página.
