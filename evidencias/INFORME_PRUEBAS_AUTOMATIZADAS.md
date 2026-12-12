# Informe de pruebas — NexoStock

**Fecha:** 12 de diciembre de 2026.

## Resumen de resultados

Este informe conserva el registro previo de ejecución de P01 a P13 en Chromium automatizado, con almacenamiento temporal de prueba en sustitución de `localStorage`. En la actualización del repositorio se volvieron a ejecutar únicamente las comprobaciones de sintaxis de `app/app.js` y las tres pruebas automatizadas incluidas en `evidencias/regresion_validaciones.js`; no se repitió la batería completa P01–P13.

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

**Conclusión registrada:** P14 figura como **APROBADA** según la verificación manual informada previamente. Sin embargo, el archivo de imagen `evidencias/08_persistencia_despues_de_recarga.png` no está incluido en el contenido actual del repositorio. Por tanto, esta publicación no adjunta evidencia visual para P14; debe incorporarse la captura original si se requiere que el repositorio contenga esa evidencia.

## Conclusión general

El registro previo presenta los 14 casos como aprobados. En esta actualización solo se verificaron nuevamente la sintaxis de la aplicación y las tres pruebas de regresión específicas. La evidencia visual de P14 no está incorporada en el repositorio y la batería completa P01–P13 no se repitió durante esta publicación.
