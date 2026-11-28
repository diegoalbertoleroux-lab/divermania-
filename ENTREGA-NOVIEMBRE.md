# Entrega web · 28 de noviembre de 2026

## Implementación

Se mantiene Cloudflare Pages/Workers con Firebase Authentication y Firestore. No se cambia a una arquitectura híbrida ni se borra ningún dato al publicar.

- Reparación del precache ante redirecciones `.html`, que podían producir ERR_FAILED al abrir seguimiento desde la app instalada. Respuestas normalizadas y guía disponible en la copia local.
- Recepción activa desde todas las secciones autorizadas; renovación al volver a primer plano y margen de cinco minutos. Las restricciones de suspensión del navegador siguen aplicando.
- Pedidos web pendientes no inmovilizan inventario: el servidor lo valida y descuenta al comenzar preparación. No se cobra un pedido web hasta aceptarlo. Las ventas de caja conservan su reserva. Cancelaciones y archivo respetan si el stock llegó a descontarse.
- Pagos antiguos y nuevos comparten cálculo de saldo: un abono no se vuelve a cobrar al completar. Registro de movimientos sin turno para revisión.
- Tokens firmados se comprueban también contra cuenta deshabilitada/revocada. Se protege la eliminación de productos usados por combos; se añaden CSP y permisos de cámara limitados al origen.
- Apodo por cuenta, recuperación de contraseña y campo visible del chat móvil con burbujas por interlocutor. Instalación desde el equipo y el menú público.
- Familias por cédula, varios niños y emisión de hasta doce pases individuales con un solo pago; categoría niño, adolescente o adulto.
- Escaneo continuo por cámara o lector, vinculación/alta, consulta, venta y revisión del pedido antes de cobrar. El código identifica presentaciones; no inventa precio ni stock.
- Modificadores y edición por línea también en el carrito público; combos por pieza se mantienen.
- QR por mesa y por parque, gamer, mostrador o terraza.
- Sonidos por evento, repetición configurable, audio propio compatible hasta 3 MB/60 segundos guardado por dispositivo. Fin de parque y gamer usan controles independientes, sin la sirena fija anterior.
- Calendario de reservaciones, espacios exclusivos con bloqueo concurrente, precio pendiente, anticipos, saldos y devoluciones registradas. Capacidad compartida y alimentos del evento se revisan manualmente.
- Preparación de entrega exclusiva del propietario, respaldo de negocio y mensajes, comprobación de versión, mantenimiento y ejecución por lotes reanudables. Dos alcances: operaciones conservando catálogo/recetas/artículos con stock cero; o borrado del negocio incluido catálogo. Cuentas, preferencias y correlativos se conservan. No ejecutado sobre producción.
- Guía de inducción en `/guia.html`, impresión/PDF y Markdown descargable, enlazada desde Ayuda.
- Dependencias actualizadas y gRPC fijado a una versión corregida mediante override. La auditoría npm de este cierre indica cero alertas conocidas; esto no certifica ausencia de vulnerabilidades de aplicación.

## Validación

168 pruebas automáticas; build; Worker en workerd; Auth/Firestore emulados con permisos, grupos, anticipos/devoluciones y reinicio solo en el proyecto demo. Navegador: móvil 360×640, 390×844 y 360×420; televisores desde 800×480 hasta 3840×2160; personalización, combos/comanda, compras, reservas, QR, escaneo y sonidos. Instalación con redirección real `.html` y seguimiento sin conexión en servidor local.

## Activación pendiente y límites

**No se pudo publicar `firestore.rules`: no existe una sesión de Google/Firebase autorizada en este entorno.** El endurecimiento del catálogo contra lectura anónima está probado localmente, pero no debe darse por activo en producción hasta ejecutar en la terminal autorizada del propietario:

```bash
node scripts/activate-cloudflare.mjs rules
```

El script conserva las reglas anteriores fuera de Git. Después debe verificarse que la lectura anónima directa de `catalogo` resulte denegada y que el menú público siga funcionando por `catalog.public`.

No hay garantía de cero fallos. Impresora, lector/cámara, sonidos, correo de recuperación y TV requieren prueba en los equipos del local. Audio con app cerrada depende del sistema operativo. WhatsApp prepara el mensaje; no hay envío automático oficial configurado. El servidor confirma nuevas operaciones; sin internet se consultan copias/borradores y continúan relojes ya iniciados. No hay restauración integral automática, respaldo externo programado ni migración híbrida implementados. No se inventaron bebidas, precios o gramajes.
