# Plan híbrido · pendiente de confirmación del cliente

No se ha cambiado la arquitectura publicada. La decisión y el presupuesto deben confirmarse antes de implementar este plan.

## 1. Elegir qué significa operar sin internet

Hay dos alcances distintos:

| Alternativa | Durante la caída | Dueño desde casa | Televisores | Requisito |
| --- | --- | --- | --- | --- |
| Web instalada con borradores locales | Consulta copias, conserva borradores y relojes; confirma operaciones al recuperar conexión | Consulta la nube y su última actualización | Requieren internet para datos nuevos de otros equipos | Datos móviles como respaldo |
| Híbrido con servicio en la red del local | Caja, cocina, inventario y pases comparten datos por LAN aun sin internet | Consulta la copia sincronizada; ve aviso de última sincronización | Navegador conectado al servicio LAN | Equipo local encendido, router, respaldo eléctrico y mantenimiento |

Instalar una web por sí sola no crea comunicación entre dispositivos desconectados de internet. Si se exige que caja, cocina y televisores vean operaciones nuevas durante una caída, hace falta una autoridad accesible dentro de la red local. La primera alternativa conserva el planteamiento web actual; la segunda requiere la aprobación expresa del cliente que quedó pendiente.

## 2. Alcance y decisiones que deben aprobarse

Definir número de cajas, estaciones y TVs; autonomía requerida; equipo disponible; impresoras; capacidad del router; respaldo de energía y datos móviles; responsable del soporte; costo de WhatsApp oficial; política de reservas y devoluciones. Acordar qué acciones se permiten sin conexión, especialmente pagos, cambios de precio, devoluciones y permisos.

## 3. Diseño propuesto si se aprueba operación completa por LAN

Mantener web pública, Authentication y acceso remoto en la nube. Añadir un servicio local con base SQLite transaccional, copias cifradas y acceso limitado a la LAN. Los navegadores del equipo y las TVs usan ese servicio; un agente sincroniza cambios con la nube. La base local será autoridad de caja, inventario y sesiones del establecimiento; la nube recibe pedidos externos y sirve reportes remotos con fecha de actualización.

No abrir puertos del router hacia internet. Definir acceso HTTPS local y vinculación de dispositivos, cuentas individuales, sesiones con duración limitada y registro de acciones. No almacenar contraseñas de empleados en texto ni copiar claves de servicio al navegador. El acceso sin internet requiere una política explícita de credenciales locales y caducidad: una revocación remota no puede llegar mientras el equipo esté aislado.

## 4. Sincronización y conflictos

Usar identificadores globales e idempotencia por operación. Guardar una cola persistente de salida junto con la operación de negocio en la misma transacción. El receptor acusa cada identificador y no lo aplica dos veces. Mantener revisiones, auditoría y reintentos con espera progresiva.

Sincronizar movimientos de stock y dinero; no sobrescribir cantidades o saldos con la última copia recibida. Los turnos y correlativos deben tener rangos o identificadores por terminal. Precios, recetas y permisos tendrán versión y dueño definido. Las colisiones que no puedan conciliarse automáticamente se envían a una bandeja de revisión; no se elige silenciosamente el último valor.

El seguimiento y el panel del dueño muestran última sincronización. Si el local está aislado, no afirmar que un pedido ya fue recibido por cocina ni mostrar información antigua como actual.

## 5. Pedidos externos y WhatsApp

El cliente crea su pedido en la nube, que genera ticket virtual y QR con un enlace de acceso limitado. Un proceso de entrega envía el aviso al teléfono del negocio mediante WhatsApp Business Platform oficial, con credenciales del negocio y las plantillas que correspondan. El teléfono con datos móviles puede recibirlo aunque falle el internet del local, siempre que su operadora y WhatsApp estén disponibles.

El mensaje incluye número, resumen y enlace al ticket; desde el ticket se imprime y desde el panel del equipo se abre la comanda. Si el servicio local no recibe aún la orden, el encargado puede importarla por su identificador mediante el teléfono o esperar la sincronización. Importación manual y sincronización automática usan el mismo identificador para evitar duplicados. Validar disponibilidad al aceptar; un mensaje enviado no garantiza stock ni aceptación.

Registrar estados de entrega del aviso, reintentos y alertas por fallo. Ningún canal garantiza entrega permanente: mantener un procedimiento para pedidos pendientes y, si procede, un canal alternativo contratado. El botón actual de WhatsApp solo prepara un mensaje para envío manual; no sustituye esta integración.

## 6. Televisores e impresión

Abrir en el navegador de la TV la dirección local vinculada y fijar la red del establecimiento. No requiere HDMI si el televisor tiene un navegador compatible; de lo contrario usar TV Box o equipo externo. Reservar direcciones en el router y probar reinicio de TV, router y servicio. Las pantallas seguirán mostrando estados de la autoridad local durante una caída de internet.

La impresión desde navegador abre el diálogo del sistema. Impresión silenciosa o automática de cocina requiere un agente de impresión local autorizado, control de trabajos, identificador único y marca de reimpresión. Un reintento no debe producir comandas nuevas sin distinguir copias.

## 7. Recuperación, seguridad y reservas

Programar respaldos cifrados, rotación y copia fuera del equipo cuando haya conexión. Probar restauración en otro equipo, no solo descarga. Registrar alertas por poco disco, cola atascada, desfase horario y respaldo vencido. Establecer recuperación ante daño del PC y quién puede sustituirlo. El reinicio de entrega publicado no equivale a este sistema de recuperación.

Asignar la edición de reservas a la autoridad local. Reservas externas durante aislamiento quedan por confirmar para evitar dobles asignaciones de un espacio. Anticipos y devoluciones se sincronizan por movimiento, conservando moneda y tasa. El dueño puede consultar desde casa lo que ya haya llegado a la nube, sin editar a ciegas registros que el local aún tenga pendientes.

## 8. Fases y aceptación

1. Confirmación del alcance, infraestructura, soporte y costos por el cliente.
2. Prototipo aislado con datos de prueba; sin cambiar producción.
3. Servicio LAN, persistencia y recuperación local.
4. Sincronización y pruebas de duplicación/conflictos.
5. Pedidos externos, WhatsApp oficial e importación idempotente.
6. Televisores, impresoras y cuentas en equipos reales.
7. Piloto en horario controlado con respaldo y plan de regreso a la web.
8. Migración aprobada, inducción y monitoreo.

La aceptación debe demostrar: varias cajas sin internet; un mismo pedido recibido por WhatsApp y sincronización sin duplicarse; cobro dividido y devolución; stock concurrente; caída y reinicio de PC/router; impresora sin papel; reloj de pases correcto; TV actualizada por LAN; dueño viendo el aviso de datos antiguos; revocación al reconectar; restauración real de una copia. No se promete ausencia absoluta de fallos; se fija el comportamiento esperado y el procedimiento de recuperación.
