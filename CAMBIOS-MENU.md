# Cambios del menú y pedidos · alcance web

Se conserva la arquitectura Cloudflare/Firebase y la identidad visual del menú. No se realiza la transición híbrida.

## Qué se prepara

| Solicitud | Implementación | Qué requiere el local |
| --- | --- | --- |
| Ingredientes detallados | Campo público de hasta 2000 caracteres; ingredientes de recetas pendientes también seleccionables sin exponer gramajes | Confirmar composición, tipos de pan, proteína, queso y salsas |
| Pollo o carne | Variantes configurables, precio propio opcional y receta independiente | Indicar en qué productos se permite y el precio real |
| No mostrar agotados | Ocultar producto completo o desactivar una variante; cálculo con stock cuando las cantidades están definidas | Desactivar manualmente si faltan datos fiables de receta |
| Cliente elige ingredientes | Cambios por línea y por pieza; selección explícita de variante; extras con precio configurado | Definir cambios y extras autorizados |
| Fiesta | Categoría visible, configurable desde el catálogo | Productos, composición, precio y condiciones reales |
| Pasapalos | Categoría visible; paquete fijo por receta o combo por piezas con variedades permitidas | Cantidades, variedades y anticipación |
| Comer aquí / para llevar | Personal autorizado puede cambiarlo mientras esté pendiente, preparando o listo; actualiza seguimiento/TV y avisa visualmente a cocina | Revisar mesa, empaques y reimprimir comanda cuando corresponda |

## Orden para cargar los datos reales

1. Revisar el menú actual con el encargado: nombres, precios, ingredientes, extras y paquetes.
2. En Catálogo editar Ingredientes detallados para el cliente. No introducir gramajes internos en el texto público.
3. Añadir las variantes reales. Las nuevas recetas empiezan vacías para evitar sustituir carne por pollo automáticamente. Seleccionar cada variante y cargar sus ingredientes; las cantidades desconocidas quedan en blanco. Precio vacío utiliza el precio base, por lo que debe revisarse antes de habilitarla.
4. Desmarcar Disponible en una variante agotada o Mostrar disponible para ocultar el producto entero. Los productos de receta comprobada y los empacados usan stock conocido; los gramajes pendientes requieren control manual. La disponibilidad del menú es orientativa y el servidor vuelve a validar al registrar/aceptar.
5. Crear los productos reales de Fiesta/Pasapalos. Para paquete fijo usar descripción, precio y receta; para elección de variedades usar Componentes y extras con cantidades y productos permitidos. Se conservan límites operativos actuales: hasta 20 piezas por combo y 100 piezas por pedido. Paquetes mayores requieren acordar y probar un flujo por cantidades antes de ofrecerlos.
6. Probar un pedido con dos preparaciones del mismo producto y variantes con precios distintos. Revisar carrito, ticket, comanda e inventario.
7. Probar el cambio mesa/retiro desde el detalle de pedido. No modifica precio, artículos o pagos. Delivery queda fuera de esta edición rápida por su dirección y posibles cargos.
8. Confirmar entrega y comprobar que la modalidad ya no puede modificarse.

## Qué no hacemos

- Inventar ingredientes, precios, gramajes ni cantidades de paquetes.
- Cambiar automáticamente una proteína por otra.
- Ofrecer combinaciones que el local no haya autorizado.
- Reservar un salón por comprar alimentos de la categoría Fiesta.
- Modificar silenciosamente importes ya pagados al cambiar modalidad.
- Presentar un cálculo de disponibilidad como garantía permanente: puede cambiar mientras el cliente elige.
- Migrar la base de datos, instalar servidor o activar WhatsApp automático.

Las categorías pueden verse sin productos hasta que el encargado cargue sus datos. No se ha cargado mercancía ficticia ni modificado el catálogo real al desplegar el código. Los productos existentes se conservan; los campos nuevos se configuran al editar.

## Verificación

Pruebas de precios de variantes en servidor y carrito, variante desactivada, receta pendiente sin gramajes públicos, productos agotados, cambio de modalidad concurrente con estado, preservación de pagos/stock, permisos y edición bloqueada al entregar. Se utilizan datos aislados; la infraestructura híbrida permanece como propuesta en PLAN-HIBRIDO.md.

Validación del cambio: 175 pruebas aprobadas; build; navegador de escritorio/móvil con creación de variantes, precio, detalle público y cambio de modalidad; Worker en workerd y pruebas de Auth/Firestore emulados. No se crearon pedidos ni productos de prueba en producción.
