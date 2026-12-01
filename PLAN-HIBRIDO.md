# Propuesta para conversar con el compañero · Divermanía

**Estado: propuesta; no autorizada para implementar.** El sistema publicado continúa siendo web. Preparar este documento y mejorar el menú no instala un servidor local ni cambia la base de datos actual.

## 1. Qué buscamos y qué debemos decidir primero

Objetivo: que caja, cocina, inventario, parque/gamer y televisores compartan operaciones dentro del local cuando falle internet, manteniendo el menú público y la consulta remota del propietario cuando haya conectividad.

Antes de comprar o desarrollar, ambos deben acordar:

| Decisión | Recomendación de partida | Qué falta confirmar |
| --- | --- | --- |
| Equipo servidor | Evaluar la PC de caja; mini PC dedicada si buscan mayor continuidad | Windows, RAM, SSD, uso actual y horarios |
| Respaldo eléctrico | UPS para servidor y router | Autonomía y presupuesto |
| Internet alternativo | Router con respaldo por datos móviles | Cobertura, operador, plan y costo |
| Dispositivos | Navegadores/PWA para personal y televisores | Modelos de TV, navegadores, impresoras, lectores |
| Atención de pedidos externos durante caídas | Confirmación local explícita; WhatsApp como aviso adicional | Quién atiende el teléfono y cómo importa pedidos |
| Soporte | Responsable de actualizaciones, copias y recuperación | Persona, disponibilidad y condiciones de soporte |
| Costos recurrentes | Nube, almacenamiento externo y WhatsApp oficial si se contrata | Tarifas vigentes y cuentas del propietario |

**Límite físico:** varias apps instaladas sin internet no comparten datos entre sí por el mero hecho de ser PWA. Hace falta un servicio accesible en la red local. Si no aceptan ese equipo y su mantenimiento, la alternativa es continuar web con respaldo de internet móvil.

## 2. Qué haríamos y qué evitaríamos

| Haríamos | Evitaríamos |
| --- | --- |
| Prototipo y piloto con copias aisladas | Experimentar primero en la base real |
| Un responsable definido para cada dato | Dejar que nube y local sobrescriban saldos indistintamente |
| Guardar cada venta y su envío pendiente en la misma transacción | Confiar en una cola que se pierda al cerrar el navegador |
| Identificador único en pedido, cobro y reintento | Duplicar una orden al recibirla por dos canales |
| Mostrar última sincronización | Mostrar datos antiguos como si fueran actuales |
| HTTPS local, dispositivos vinculados y permisos por cuenta | Publicar la base local en internet o abrir puertos del router |
| Respaldo probado y recuperación documentada | Considerar que descargar un archivo ya garantiza recuperación |
| Actualizar en una pausa acordada | Reiniciar caja en medio de un cobro o con tiempos activos |
| WhatsApp Business Platform oficial y estados de entrega | Prometer que un mensaje siempre llegará o automatizar WhatsApp Web |
| Registrar pagos realizados y su moneda/tasa | Afirmar que el sistema verificó un banco sin integración bancaria |

## 3. Arquitectura propuesta

Tres piezas con responsabilidades distintas:

1. **Servicio local:** aplicación de fondo instalada en Windows, con arranque automático, API local y base SQLite transaccional. La interfaz se abriría en navegador/PWA para conservar una experiencia ligera. La tecnología exacta se valida en el prototipo; no se ha construido ese instalador.
2. **Red del negocio:** caja, cocina y televisores se conectan por LAN. El servidor entrega la interfaz y comunica cambios. Los clientes conectados al Wi-Fi autorizado pueden usar un acceso público local al menú.
3. **Nube:** mantiene la página pública, recibe solicitudes externas y sirve consultas del dueño con la fecha de sincronización. Conserva una copia de los movimientos que el local haya enviado.

La nube actual usa Cloudflare Pages/Workers y Firebase Authentication/Firestore. SQLite sería la base operativa local, no una copia que se reemplace con el último archivo descargado.

Si falla internet, la red local puede seguir funcionando. Si falla el servidor, el router o la electricidad, esa continuidad también se afecta: requieren contingencia y recuperación. Una sola PC local no constituye alta disponibilidad.

```mermaid
flowchart LR
    Cliente[Cliente desde fuera] --> Nube[Web pública y nube]
    Dueno[Dueño desde casa] --> Nube
    Nube <-->|Sincronización cuando hay internet| Local[PC con servicio y base local]
    Local <--> Caja[Caja y cocina]
    Local --> TV[Televisores por LAN]
    Local <--> Wifi[Clientes en Wi-Fi autorizado]
```

## 4. Paso a paso de implementación

### Paso 1 · Inventario técnico y reglas del negocio

Revisar PC, red, impresoras, TVs y dispositivos. Confirmar monedas, métodos, turnos, permisos, reservas, paquetes, recetas y políticas de cancelación. Medir carga y definir los objetivos de recuperación y pérdida máxima de datos tolerable. Acordar qué puede hacer el dueño remotamente mientras el local esté aislado.

**Para avanzar:** alcance y presupuesto confirmados por el cliente.

### Paso 2 · Preparar una copia de trabajo

Respaldar y verificar los datos actuales. Crear un entorno separado con pedidos de prueba, sin enviar WhatsApp reales ni cobrar. Identificar versiones de los registros y operaciones antiguas que requieran conciliación. No borrar el sistema web de producción.

**Para avanzar:** una copia que pueda abrirse y restaurarse correctamente.

### Paso 3 · Construir el servicio local

Reutilizar las reglas de precios, recetas, pagos y permisos que puedan compartirse. Implementar transacciones en SQLite, registro de movimientos, auditoría y recuperación tras apagado. Mantener stock, caja y reservas consistentes cuando dos empleados actúen a la vez. Los relojes guardan hora de finalización para sobrevivir al cierre de la interfaz; se controla el desfase del reloj del servidor.

El instalador debe crear el servicio, carpeta de datos y registros, arranque automático y una herramienta de diagnóstico. El firewall se limita a las redes autorizadas. Desinstalar o actualizar no debe borrar datos sin una acción explícita.

**Para avanzar:** venta, pago, cancelación, pase y reserva funcionan en LAN con el cable de internet desconectado.

### Paso 4 · Definir quién manda sobre los datos

| Dato | Autoridad propuesta |
| --- | --- |
| Stock, compras, caja, pagos y sesiones del establecimiento | Servicio local |
| Menú, precios y recetas publicados | Edición operativa local; réplica versionada hacia la nube |
| Solicitud de pedido desde fuera | La nube registra la solicitud; el local acepta o rechaza |
| Reserva de un espacio | Agenda local; solicitudes externas pendientes hasta validar |
| Cuentas y permisos | Administración central con política explícita para su copia local |
| Consulta remota del propietario | Copia de la nube con última sincronización visible |

Una modificación remota sensible no se aplica a ciegas durante una caída: queda pendiente y se valida contra la revisión local. El flujo de edición remota debe acordarse, especialmente para precios, existencias, pagos y reservas.

### Paso 5 · Construir la sincronización

Guardar el movimiento y un registro de salida pendiente en la misma transacción local. Enviar por HTTPS, recibir confirmación y marcarlo como sincronizado. El receptor conserva los identificadores aplicados para rechazar duplicados. Después de un reinicio o caída se reanuda desde la última confirmación.

Sincronizar movimientos, no reemplazar cantidades totales con el último valor recibido. Mantener una bandeja de errores y conflictos. Las operaciones que no puedan conciliarse con seguridad requieren revisión.

Los identificadores técnicos serán globales. El número grande que ve el cliente se asignará sin colisiones; una solicitud web todavía no aceptada puede usar un código temporal distinto. No permitir que nube y PC generen por separado el mismo turno humano sin coordinación.

**Para avanzar:** repetir y desordenar envíos, cortar internet y reiniciar el equipo no duplica ventas, cobros ni descuentos.

### Paso 6 · Integrar al cliente y los pedidos externos

El menú mantiene su diseño y su acceso público. Dentro del local, preparar un acceso al menú local mediante Wi-Fi y HTTPS confiable. La resolución de nombres, el certificado y la separación de redes se prueban en Android, iPhone y equipos reales; no se promete que un mismo QR cambie automáticamente de nube a LAN sin configuración.

Fuera del local: nube guarda solicitud → emite ticket de solicitud → sistema local valida disponibilidad → acepta y asigna turno → cocina prepara → cliente sigue su estado.

Cuando el local esté aislado, mostrar **Pendiente de aceptación del local**. El dueño desde casa podrá ver lo sincronizado y su antigüedad; no podrá ver movimientos nuevos de una PC que no tenga ninguna conexión.

**Para avanzar:** solicitudes web no se presentan como recibidas por cocina sin confirmación y no reservan inventario indefinidamente.

### Paso 7 · Añadir WhatsApp, si lo contratan

Configurar WhatsApp Business Platform con cuenta del negocio, número, credenciales protegidas y plantillas cuando correspondan. Una cola entrega avisos, registra estados, reintenta y alerta de fallos. El mensaje lleva resumen e identificador y un enlace al ticket en la nube.

**Un teléfono con datos puede recibir el aviso aunque la PC pierda internet, pero no sincroniza la PC automáticamente.** Opciones:

- Preferida: restaurar la conexión del local mediante el router de respaldo móvil.
- Contingencia a desarrollar: abrir el ticket en el teléfono y transferir al servicio local un archivo o QR con los datos completos firmados por la nube. El servicio verifica firma, vigencia e identificador; la posterior sincronización reconoce la misma orden. La transferencia debe probarse con los equipos y restricciones reales.
- Último recurso operativo: registrar manualmente una referencia externa revisada por el encargado, con conciliación posterior. No prometer detección perfecta de duplicados si no se conserva la identidad original.

**Escribir solamente el identificador de un pedido no permite descargar sus datos si el servidor local no tiene internet.** Tampoco basta el enlace del ticket para una importación completa sin acceso a la nube. WhatsApp es un aviso, no una garantía de aceptación o de entrega permanente.

### Paso 8 · Vincular TVs e impresión

Reservar la dirección del servidor en el router. Preparar enlaces locales HTTPS y vinculación de cada pantalla: pedidos, menú digital, parque o gamer. Las TVs usan navegador; una TV incompatible requiere TV Box o equipo externo por HDMI. Comprobar reconexión, pantalla completa, recorte, ahorro de energía y arranque después de un apagón.

La red de invitados no debe tener acceso al panel privado. Si los clientes usan el menú local, solo se permite la ruta pública necesaria mediante reglas de red y servidor. El acceso de cada pantalla es revocable.

La impresión actual abre el diálogo del sistema. Impresión silenciosa automática exigiría un agente local adicional, cola de trabajos, identificación de copias y soporte de la impresora. No suponer que imprimir equivale a registrar o aceptar un pedido.

### Paso 9 · Cuentas, respaldo y actualizaciones

Preparar autenticación local con credenciales verificadas de forma segura, permisos mínimos y caducidad de acceso sin conexión. No guardar contraseñas en texto ni copiar credenciales privadas de la nube a navegadores. Definir qué hacer si se revoca un empleado mientras la PC esté aislada: la revocación no puede llegar por una conexión inexistente.

Programar respaldos consistentes de SQLite, incluida su escritura en curso; no copiar solo un archivo activo sin el procedimiento adecuado. Cifrar, rotar y enviar copias fuera del equipo cuando haya conexión. Probar restauración en otro equipo y conservar claves de recuperación bajo custodia del propietario.

El actualizador verifica paquetes firmados, comprueba sincronización, crea respaldo y migra la base. Descarga automática si se desea; instalación en pausa autorizada. Mantener compatibilidad entre versiones de nube y local durante despliegues. Un regreso de versión incluye la estrategia de la base de datos para no perder operaciones nuevas. Las TVs recargan sus recursos de forma controlada desde el servidor local.

### Paso 10 · Piloto, aceptación y entrega

Probar con personal real en un horario acordado, conservar respaldo y una forma documentada de regresar a la web. Capacitar con la guía y ensayar contingencias. Migrar producción únicamente después de aprobación del cliente y un cierre/conciliación de corte.

## 5. Pruebas que deben pasar antes de migrar

- Dos cajas intentan vender la última unidad; solo una venta puede consumirla.
- Pago mixto y parcial conserva saldo, tasa, referencia y caja tras reinicio.
- Un pedido llega por WhatsApp/importación y por sincronización: queda una sola orden.
- Se corta internet mientras hay pedidos, reservas y tiempos activos; TVs de LAN continúan mostrando datos locales.
- Se reinicia PC y router y se verifica recuperación de transacciones y relojes.
- Cambios externos de precio o reserva durante aislamiento no sobrescriben datos sin revisión.
- Una impresora pierde papel: el trabajo conserva estado y una reimpresión se distingue como copia.
- El propietario ve la hora de última sincronización, no una falsa conexión en vivo.
- Se pierde el equipo principal y se restaura una copia en otro equipo.
- Falla una actualización y se recupera sin eliminar ventas posteriores.
- Se prueban las cuentas y permisos, límites de acceso sin conexión y revocación al reconectar.

## 6. Acuerdo para la conversación

Primero decidir: equipo, red y respaldo; responsabilidades de nube/local; recepción externa durante caídas; alcance de WhatsApp e impresión; soporte y costos. Después preparar el prototipo y el piloto. No es responsable fijar una fecha cerrada ni prometer cero fallos antes de revisar infraestructura y probar estos escenarios.

**Acción actual autorizada:** mejoras del menú y pedidos en la versión web. **Acción pendiente:** implementar o migrar a híbrido, instalar servicios locales y contratar integraciones externas.
