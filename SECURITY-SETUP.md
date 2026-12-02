# Configuración de seguridad de Divermanía

Esta versión conserva la arquitectura web. Los controles del código no sustituyen la configuración y las credenciales de los proveedores.

## Controles incluidos

- Un encargado que administra usuarios solo puede otorgar permisos que él mismo posee y administrar cuentas dentro de ese alcance. La cuenta propietaria conserva el control total.
- Cambiar las tasas y comenzar o cancelar una preparación de entrega requiere una sesión reciente del propietario. La interfaz solicita su contraseña actual mediante Firebase Authentication; no la envía al Worker ni la guarda en el dispositivo.
- Los pagos en VES, EUR y USDT usan tasas autorizadas por el propietario. El servidor rechaza tasas diferentes y conserva la versión utilizada. Los reintentos de una operación ya confirmada siguen recuperando su resultado anterior.
- Cocina recibe pedidos activos con datos operativos y primer nombre, sin teléfono, dirección, cédula, ficha del cliente o detalles de pago. La misma restricción se aplica a una exportación autorizada para ese perfil. El texto libre de observaciones puede contener información personal introducida por el operador.
- La copia del catálogo en el navegador excluye recetas privadas y gramajes. La copia de los relojes conserva estado y vencimiento, sin nombres de menores, representantes ni tokens de los pases. Al abrir la versión nueva, se depuran las copias anteriores que utiliza ese dispositivo. Esto no equivale a borrar respaldos externos o dispositivos que no vuelvan a conectarse.
- Los pedidos públicos tienen una sesión firmada HttpOnly, claves UUID y límites por sesión e IP. Las consultas públicas incorporan límites antes de acceder a Firestore, caché breve en el Worker y sondeos de seguimiento cada 15 segundos en páginas visibles. El reloj público se responde sin consultar la base de datos.
- Un pedido anónimo no crea una ficha de cliente frecuente basándose únicamente en un teléfono sin verificar. El equipo autorizado puede registrar al cliente.
- La preparación de entrega pendiente se recupera desde el servidor. Solo se puede cancelar antes del primer lote de cambios; una preparación parcial debe reanudarse o restaurarse de forma supervisada. No se desbloquea automáticamente por tiempo.
- La compilación genera una política CSP con hashes de los scripts de entrada, sin permitir JavaScript inline arbitrario. Se conserva compatibilidad con estilos dinámicos del tema, impresión, Firebase y Turnstile. Incluye HSTS, protección de tipos y aislamiento compatible con ventanas de autenticación.
- La caché de imágenes del service worker tiene un máximo de 60 entradas. Los enlaces con tokens no se guardan como respuestas completas de seguimiento.

## Antes de cobrar en otra moneda

Entra con la cuenta propietaria en **Finanzas → Tasas de cobro**, configura las monedas utilizadas y escribe la fuente o motivo de la revisión. Confirma la contraseña y guarda. Vacío deshabilita esa moneda. USD continúa disponible sin configurar tasas.

La aplicación no inventa una tasa inicial. La referencia BCV que aparece en otras pantallas sigue siendo informativa: el propietario decide cuándo autorizar el valor de cobro. Un formulario abierto con una tasa anterior será rechazado si intenta registrar un pago después del cambio; hay que revisar el importe y usar la tasa vigente.

## Publicar las reglas de Firebase

Este paso requiere una terminal autorizada del propietario con `gcloud` y permiso para administrar reglas. Desde una copia actualizada del repositorio:

```sh
gcloud auth login
node scripts/activate-cloudflare.mjs rules
```

El script conserva un registro de las reglas anteriores, publica `firestore.rules`, comprueba que una lectura anónima directa del catálogo devuelve 403 y que el menú público del Worker sigue disponible. Solo entonces registra la versión 2 como verificada. Si falla una comprobación, detente y revisa el mensaje; no interpreta un fallo de verificación como éxito.

Las reglas incluyen restricciones de lectura para catálogo, pedidos completos y seguimiento directo. El menú y los enlaces de seguimiento actuales utilizan el Worker. Publicar JavaScript en Pages por sí solo no publica estas reglas en Firebase.

## Activar la verificación de pedidos públicos

1. Crea un widget Turnstile en la cuenta Cloudflare del propietario y autoriza el dominio de uso. No uses claves de pruebas en producción.
2. En los bindings de Pages configura `TURNSTILE_SITE_KEY` y el secreto cifrado `TURNSTILE_SECRET_KEY`. Deben existir ambos; una configuración incompleta bloquea el envío.
3. Configura también `PUBLIC_SESSION_SECRET` como secreto aleatorio independiente, por ejemplo generado con `openssl rand -hex 32`. No lo publiques en el repositorio. Sin este binding, la firma usa un derivado de la credencial privada del servicio existente, que nunca se entrega al navegador. Una rotación de esa credencial cambia las sesiones públicas si no se usa un secreto independiente.
4. Publica una nueva versión de Pages y comprueba el widget en el dominio autorizado. El servidor verifica resultado, dominio, acción y clave de reintento.
5. Una rotación del secreto de sesión invalida las sesiones públicas anteriores; conserva este dato al planificar la recuperación de envíos pendientes.

La integración no significa que Turnstile esté activado: requiere las claves y la configuración anteriores. Los límites en memoria del Worker se aplican por instancia; no son un límite global distribuido. Para mayor protección frente a bots o abuso distribuido, configura reglas WAF/rate limiting en Cloudflare según las capacidades del plan y revisa sus métricas.

## Tareas del propietario en proveedores

- Revisar accesos a GitHub, Cloudflare y Google, habilitar MFA donde esté disponible y retirar colaboradores que no deban conservar acceso.
- Revisar el alcance de la cuenta de servicio. No revocar su clave activa sin desplegar y verificar un reemplazo: el Worker usa Firestore y administra cuentas autorizadas.
- Mantener respaldos externos con acceso restringido y probar una restauración en un proyecto separado. La descarga de respaldo de la aplicación no constituye un respaldo automático externo ni una restauración verificada.
- Definir retención para datos personales, menores, conversaciones, auditoría y documentos financieros antes de activar borrados programados. No aplicar TTL indiscriminado a operaciones de pago o sus claves de idempotencia.
- Revisar el tamaño de las colecciones históricas y diseñar paginación y agregados financieros antes de sustituir consultas completas. Limitar arbitrariamente los registros puede alterar los totales y cierres.

## Decisiones de esta versión

No migra a híbrido, no borra información real, no cambia importes históricos, no habilita facturación de Google, no convierte el repositorio a privado, no activa MFA ni rota credenciales de proveedores sin acceso y verificación. Estas tareas requieren configuración o decisiones adicionales. La recuperación de sesión reciente implementada no equivale a un segundo factor.

## Validación

Las pruebas de lógica usan datos en memoria; las de integración se ejecutan únicamente en `demo-divermania` con los emuladores locales. Los recorridos de navegador usan `?demo=1` o servicios simulados. No se deben generar pedidos, cobros o reinicios de prueba contra la base real para verificar una publicación.
