# Plan de pruebas manuales — NexoStock

**Ejecución automatizada de referencia:** 12 de diciembre de 2026.  
**Entorno:** Chromium automatizado, resolución 1440 × 1000.  
**Origen:** ZIP del repositorio adjuntado por el usuario.

> Alcance: se probaron los módulos y reglas de negocio del código incluido en el ZIP. Por restricciones del entorno se sustituyó el adaptador `localStorage` por almacenamiento temporal de prueba. Por tanto, P14 no está certificada. Las capturas y el informe están en el paquete de evidencias generado en esta conversación; deben añadirse al repositorio como archivos binarios desde GitHub si se desea conservarlos allí.

| ID | Caso | Resultado | Observación |
|---|---|---|---|
| P01 | Inicio | Aprobada | Panel e indicadores visibles. |
| P02 | SKU duplicado | Aprobada | Rechaza SKU repetido. |
| P03 | Precio inválido | Aprobada | Rechaza precio cero. |
| P04 | Existencias negativas | Aprobada | Rechaza existencias negativas. |
| P05 | Búsqueda | Aprobada | Filtra productos y clientes. |
| P06 | Pedido | Aprobada | Crea pedido sin descontar stock. |
| P07 | Confirmación | Aprobada | Actualiza estado sin reservar stock. |
| P08 | Venta válida | Aprobada | Descuenta cantidad exacta. |
| P09 | Venta sin stock | Aprobada | Rechaza venta y conserva inventario. |
| P10 | Alerta | Aprobada | Detecta stock igual o inferior al mínimo. |
| P11 | Ajuste | Aprobada | Permite entrada y evita negativos. |
| P12 | Cancelación | Aprobada | Cambia estado sin modificar stock. |
| P13 | Exportación | Aprobada | Descarga CSV y JSON desde la interfaz. |
| P14 | Persistencia tras recarga | Pendiente de validación local | El almacenamiento real del navegador no pudo certificarse en el entorno aislado. |

## Registro de ejecución

| Fecha | Responsable | Navegador/versión | Pruebas ejecutadas | Evidencia |
|---|---|---|---|---|
| 12/12/2026 | Ejecución automatizada | Chromium (entorno aislado) | P01–P13; P14 pendiente | Informe y capturas generados; P14 requiere repetición local. |

**Importante:** no declarar el plan completo hasta ejecutar P14 en Chrome o Edge local y adjuntar esa evidencia.
