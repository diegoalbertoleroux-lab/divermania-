export function changeFulfillment(order,input,now=Date.now()){
 if(!order||order.archived||!['pending','preparing','ready'].includes(order.status))throw new Error('Solo puedes cambiar la entrega de un pedido pendiente, en preparación o listo.');
 if(!['Mesa','Retiro'].includes(input.deliveryType))throw new Error('Selecciona comer aquí o para llevar. Los pedidos de delivery requieren revisión aparte.');
 const table=input.deliveryType==='Mesa'?String(input.table||''): 'Retiro';if(input.deliveryType==='Mesa'&&!/^[1-9][0-9]{0,2}$/.test(table))throw new Error('Indica una mesa válida.');
 if(order.deliveryType==='Delivery')throw new Error('Este pedido tiene delivery. Revisa su dirección y posibles cargos antes de cambiarlo.');
 const previous={deliveryType:order.deliveryType||'Retiro',table:order.table||'Retiro'};
 return {previous,changed:previous.deliveryType!==input.deliveryType||previous.table!==table,fields:{deliveryType:input.deliveryType,table,address:'',fulfillment:input.deliveryType==='Mesa'?'table':'pickup',updatedAt:now,fulfillmentUpdatedAt:now}};
}
