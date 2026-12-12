# Informe de pruebas — NexoStock

**Fecha:** 12 de diciembre de 2026.

## Resumen de resultados

Las pruebas P01 a P13 se ejecutaron sobre la aplicación incluida en el ZIP del proyecto, utilizando Chromium automatizado. Por restricciones del entorno, para esos casos se sustituyó el adaptador `localStorage` por almacenamiento temporal de prueba. P14 se verificó posteriormente en el navegador local del usuario.

| ID | Caso | Resultado |
|---|---|---|
| P01 | Inicio | Aprobada |
| P02 | SKU duplicado | Aprobada |
| P03 | Precio inválido | Aprobada |
| P04 | Existencias negativas | Aprobada |
| P05 | Búsqueda de productos y clientes | Aprobada |
| P06 | Crear pedido sin descontar stock | Aprobada |
| P07 | Confirmar pedido sin reservar stock | Aprobada |
| P08 | Registrar venta con stock suficiente | Aprobada |
| P09 | Rechazar venta sin stock | Aprobada |
| P10 | Alertas de stock bajo | Aprobada |
| P11 | Ajustes de existencias y control de negativos | Aprobada |
| P12 | Cancelación de pedido | Aprobada |
| P13 | Exportar CSV y JSON | Aprobada |
| P14 | Persistencia después de recargar | Aprobada |

## Explicación de la prueba P14 — Persistencia después de recargar

**Objetivo:** comprobar que un producto creado permanece guardado al actualizar la página, en lugar de desaparecer al volver a cargar la aplicación.

**Procedimiento:** se abrió el módulo **Productos** y se creó un producto de prueba con estos datos: SKU `PRUEBA2026`, nombre `producto de validacion`, categoría `prueba`, precio `$15.000` y existencias `10`. A continuación, se presionó `F5` para actualizar la página.

**Resultado observado:** una vez finalizada la recarga, el producto `PRUEBA2026` continuó apareciendo en la tabla de productos. Se conservaron el nombre, la categoría, el precio de `$15.000` y las 10 unidades de stock. El usuario confirmó que la captura adjunta fue tomada después de actualizar la página.

**Conclusión:** P14 se registra como **APROBADA**. La evidencia visual posterior a la recarga está identificada como `evidencias/08_persistencia_despues_de_recarga.png` dentro del paquete de entrega.

## Conclusión general

Con la verificación local de P14 se completan los 14 casos del plan. P01–P13 corresponden a las pruebas funcionales ejecutadas en Chromium automatizado; P14 corresponde a la comprobación manual de persistencia después de actualizar la página en el navegador local. No se deben confundir los dos entornos de ejecución.
