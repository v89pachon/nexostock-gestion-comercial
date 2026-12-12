# Informe de pruebas automatizadas — NexoStock

**Fecha:** 12 de diciembre de 2026  
**Entorno:** Chromium automatizado, resolución 1440 × 1000.  
**Fuente revisada:** ZIP del repositorio adjuntado en esta conversación.

## Alcance

Se ejecutó la aplicación incluida en el ZIP, con HTML, CSS y JavaScript originales. Para poder renderizarla en el entorno aislado se sustituyó únicamente el adaptador `localStorage` por almacenamiento temporal de prueba. Por ello, las capturas corresponden a la interfaz real y los casos de negocio ejecutados, pero la persistencia después de recargar no queda certificada.

## Resultados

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
| P14 | Persistencia después de recargar | Pendiente de validación local |

La aplicación no produjo excepciones JavaScript durante los casos ejecutados.

## Conclusión

Se aprobaron P01 a P13 en el entorno de prueba descrito. P14 debe repetirse en Chrome o Edge local con almacenamiento real del navegador antes de afirmar que todas las pruebas están completas. Los datos utilizados son demostrativos y no representan registros reales.
