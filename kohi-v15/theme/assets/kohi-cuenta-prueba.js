/*
  Trial customers of the customer area. Loaded only in the private preview (layout/theme.liquid), before kohi-cuenta-base.js.
  They answer the same queries as the Customer Account API, with the same shape, from this browser: nothing here reaches
  Shopify, no order exists and no message is sent. Every date is counted from today so the examples never look old.
*/
(() => {
  const KEY = 'kohi-cuenta-prueba';
  const day = 864e5;
  const at = (days) => new Date(Date.now() + days * day).toISOString();
  const eur = (cents) => ({ amount: (cents / 100).toFixed(2), currencyCode: 'EUR' });
  const cdn = 'https://cdn.shopify.com/s/files/1/1057/6651/9167/files/';
  const goods = {
    p30: ['Matcha Premium', '30 g', 59646171840895, 1200, '8ad388592266_user-a8us9nbgnaaqiazo7omk17zv52b0a96dbede4264ae5eefa3c2c503dbmntdatafilesmuestras_premium_de_matcha_en_frascos.png'],
    p100: ['Matcha Premium', '100 g, tarro', 59647817613695, 1990, 'kohi-v46-textura.webp'],
    p250: ['Matcha Premium', '250 g, tarro', 59647817646463, 3290, 'kohi-v46-textura.webp'],
    vai: ['Matcha Latte Vainilla', '30 g, tarro', 59647825117567, 790, '907c106b6baf_kohi-cha-latte-vainilla-catalogo-referencia.webp'],
    cer: ['Matcha Ceremonial', '30 g, tarro', 59647813550463, 1790, '77cf19eb6762_kohi-cha-ceremonial-catalogo-referencia.webp'],
    rec: ['The Matcha Recipe Book', 'Edición digital', 59696099262847, 990, 'kohi-v46-recetario-portada.webp'],
  };
  const address = (id, more = {}) => ({ id: `gid://shopify/CustomerAddress/${id}`, firstName: 'Cliente', lastName: 'De Prueba', company: null, address1: 'Calle de Ejemplo, 1', address2: '2.º A', city: 'Madrid', zip: '28001', zoneCode: 'M', territoryCode: 'ES', phoneNumber: null, formatted: ['Cliente De Prueba', 'Calle de Ejemplo, 1', '2.º A', '28001 Madrid', 'España'], ...more });
  const order = (number, days, lines, more = {}) => {
    const items = lines.map(([key, quantity], index) => {
      const [title, variantTitle, id, cents, file] = goods[key];
      return { id: `gid://shopify/LineItem/${number}${index}`, title, variantTitle, quantity, variantId: `gid://shopify/ProductVariant/${id}`, productId: null, requiresShipping: key !== 'rec', image: { url: cdn + file, altText: null }, price: eur(cents), totalPrice: eur(cents * quantity) };
    });
    const sum = lines.reduce((total, [key, quantity]) => total + goods[key][3] * quantity, 0);
    const ship = lines.some(([key]) => key !== 'rec') ? (sum >= 5500 ? 0 : 699) : 0;
    return {
      id: `gid://shopify/Order/${number}`, name: `#${number}`, number, createdAt: at(days), processedAt: at(days), cancelledAt: null, financialStatus: 'PAID', fulfillmentStatus: 'FULFILLED', requiresShipping: true,
      totalPrice: eur(sum + ship), subtotal: eur(sum), totalShipping: eur(ship), totalRefunded: eur(0), totalTax: eur(Math.round((sum + ship) - (sum + ship) / 1.1)),
      statusPageUrl: '#ejemplo', shippingAddress: address(1), taxInvoices: [], discountApplications: { nodes: [] },
      lineItems: { nodes: items }, returnInformation: { returnableLineItems: { nodes: [] } }, returns: { nodes: [] },
      fulfillments: { nodes: [{ id: `gid://shopify/Fulfillment/${number}`, createdAt: at(days + 1), estimatedDeliveryAt: null, latestShipmentStatus: 'DELIVERED', trackingInformation: [{ company: 'Transportista de ejemplo', number: `EJEMPLO${number}`, url: null }] }] },
      ...more,
    };
  };
  const contract = () => {
    const [title, variantTitle, , , file] = goods.p100;
    return {
      id: 'gid://shopify/SubscriptionContract/9001', status: 'ACTIVE', createdAt: at(-70), nextBillingDate: at(5), appEligibleForCustomerActions: true, lastPaymentStatus: 'SUCCEEDED',
      billingPolicy: { interval: 'MONTH', intervalCount: { count: 2 } }, deliveryPolicy: { interval: 'MONTH', intervalCount: { count: 2 } }, deliveryPrice: eur(699),
      deliveryMethod: { __typename: 'SubscriptionDeliveryMethodShipping', address: { address1: 'Calle de Ejemplo, 1', address2: '2.º A', zip: '28001', city: 'Madrid' } },
      lines: { nodes: [{ id: 'gid://shopify/SubscriptionLine/1', title, variantTitle, quantity: 1, currentPrice: eur(1790), image: { url: cdn + file, altText: null } }] },
      orders: { nodes: [{ id: 'gid://shopify/Order/1042', name: '#1042', processedAt: at(-56), totalPrice: eur(2489) }] },
      upcomingBillingCycles: { nodes: [5, 66, 127].map((days, index) => ({ cycleIndex: index + 2, billingAttemptExpectedDate: at(days), skipped: false, status: 'UNBILLED' })) },
    };
  };
  const person = (id, name, more = {}) => ({
    id: `gid://shopify/Customer/${id}`, firstName: name, lastName: 'De Prueba', creationDate: at(-300), tags: [], emailAddress: { emailAddress: `${name.toLowerCase()}@example.com`, marketingState: 'NOT_SUBSCRIBED' }, phoneNumber: null,
    defaultAddress: address(1), addresses: { nodes: [address(1)] }, orders: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } }, subscriptionContracts: { nodes: [] }, storeCreditAccounts: { nodes: [] }, creditCards: { nodes: [] }, fields: {}, ...more,
  });
  const list = (...nodes) => ({ nodes, pageInfo: { hasNextPage: false, endCursor: null } });
  const old = [order(1031, -64, [['p100', 1], ['vai', 1]]), order(1018, -118, [['p30', 2]])];
  const people = {
    nuevo: ['Cliente nuevo', () => person(1, 'Nora', { creationDate: at(-1), defaultAddress: null, addresses: { nodes: [] } })],
    curioso: ['Registrado sin pedidos', () => person(2, 'Leo', { creationDate: at(-80) })],
    habitual: ['Cliente habitual', () => person(3, 'Alma', { orders: list(order(1052, -24, [['p100', 1], ['cer', 1]]), ...old), addresses: { nodes: [address(1), address(2, { address1: 'Avenida de Ejemplo, 20', address2: null, zip: '46001', city: 'Valencia', zoneCode: 'V', formatted: ['Cliente De Prueba', 'Avenida de Ejemplo, 20', '46001 Valencia', 'España'] })] } })],
    suscriptor: ['Con suscripción', () => person(4, 'Bruno', { orders: list(order(1042, -56, [['p100', 1]])), subscriptionContracts: { nodes: [contract()] }, creditCards: { nodes: [{ id: 'gid://shopify/CustomerCreditCard/1', brand: 'VISA', lastDigits: '4242', expiryMonth: 11, expiryYear: new Date().getFullYear() + 2, expiresSoon: false, default: true }] } })],
    camino: ['Con un pedido en camino', () => person(5, 'Irene', { orders: list(order(1060, -3, [['p250', 1], ['rec', 1]], { fulfillments: { nodes: [{ id: 'gid://shopify/Fulfillment/1060', createdAt: at(-1), estimatedDeliveryAt: at(1), latestShipmentStatus: 'IN_TRANSIT', trackingInformation: [{ company: 'Transportista de ejemplo', number: 'EJEMPLO1060', url: null }] }] } }), order(1061, 0, [['vai', 2]], { fulfillmentStatus: 'UNFULFILLED', fulfillments: { nodes: [] } }), order(1059, -4, [['cer', 1]], { fulfillments: { nodes: [{ id: 'gid://shopify/Fulfillment/1059', createdAt: at(-1), estimatedDeliveryAt: null, latestShipmentStatus: 'LABEL_PRINTED', trackingInformation: [] }] } }), order(1055, -9, [['p30', 1]]), ...old) })],
    inactivo: ['Hace tiempo que no compra', () => person(6, 'Marc', { orders: list(order(1002, -210, [['p30', 1]])) })],
  };

  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (error) { return {}; } };
  const write = (state) => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (error) { /* The trial then starts again on each page. */ } };
  const digest = (text) => String([...text].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) | 0, 7));

  /* One answer per operation of kohi-cuenta-base.js and kohi-cuenta.js. */
  const answers = {
    Inicio: (me) => ({ customer: { ...me, metafields: [] } }),
    Pedidos: (me) => ({ customer: { id: me.id, orders: me.orders } }),
    Suscripciones: (me) => ({ customer: { id: me.id, subscriptionContracts: me.subscriptionContracts } }),
    Saldo: (me) => ({ customer: { id: me.id, storeCreditAccounts: me.storeCreditAccounts } }),
    Pagos: (me) => ({ customer: { id: me.id, creditCards: me.creditCards } }),
    Ventajas: (me) => ({ customer: { id: me.id, metafield: null } }),
    Guardado: (me, { ids }) => ({ customer: { id: me.id, metafields: ids.map(({ key }) => (me.fields[key] ? { key, value: me.fields[key], compareDigest: digest(me.fields[key]) } : null)) } }),
    Guardar: (me, { metafields }) => {
      if (metafields.some((field) => field.ownerId !== me.id)) return { metafieldsSet: { userErrors: [{ code: 'INVALID', message: 'Otro cliente' }] } };
      if (metafields.some((field) => (me.fields[field.key] ? digest(me.fields[field.key]) : null) !== field.compareDigest)) return { metafieldsSet: { userErrors: [{ code: 'STALE_OBJECT', message: 'stale' }] } };
      for (const field of metafields) me.fields[field.key] = field.value;
      return { metafieldsSet: { userErrors: [] } };
    },
    Nombre: (me, { input }) => { Object.assign(me, input); return { customerUpdate: { userErrors: [] } }; },
    CrearDireccion: (me, { address: data, main }) => { const made = address(Date.now(), data); shape(made); me.addresses.nodes.push(made); if (main || !me.defaultAddress) me.defaultAddress = made; return { customerAddressCreate: { userErrors: [] } }; },
    CambiarDireccion: (me, { id, address: data, main }) => { const found = me.addresses.nodes.find((entry) => entry.id === id); Object.assign(found, data); shape(found); if (main || me.defaultAddress?.id === id) me.defaultAddress = found; return { customerAddressUpdate: { userErrors: [] } }; },
    BorrarDireccion: (me, { id }) => { me.addresses.nodes = me.addresses.nodes.filter((entry) => entry.id !== id); if (me.defaultAddress?.id === id) me.defaultAddress = me.addresses.nodes[0] || null; return { customerAddressDelete: { userErrors: [] } }; },
    AceptarCorreo: (me) => { me.emailAddress.marketingState = 'SUBSCRIBED'; return { customerEmailMarketingSubscribe: { userErrors: [] } }; },
    RetirarCorreo: (me) => { me.emailAddress.marketingState = 'UNSUBSCRIBED'; return { customerEmailMarketingUnsubscribe: { userErrors: [] } }; },
    Pausar: (me, { id }) => { of(me, id).status = 'PAUSED'; return { subscriptionContractPause: { userErrors: [] } }; },
    Reactivar: (me, { id }) => { of(me, id).status = 'ACTIVE'; return { subscriptionContractActivate: { userErrors: [] } }; },
    Cancelar: (me, { id }) => { of(me, id).status = 'CANCELLED'; return { subscriptionContractCancel: { userErrors: [] } }; },
    Saltar: (me, { id, index }) => { cycle(me, id, index).skipped = true; return { subscriptionBillingCycleSkip: { userErrors: [] } }; },
    Recuperar: (me, { id, index }) => { cycle(me, id, index).skipped = false; return { subscriptionBillingCycleUnskip: { userErrors: [] } }; },
  };
  const of = (me, id) => me.subscriptionContracts.nodes.find((entry) => entry.id === id);
  const cycle = (me, id, index) => of(me, id).upcomingBillingCycles.nodes.find((entry) => entry.cycleIndex === index);
  const shape = (entry) => { entry.formatted = [`${entry.firstName} ${entry.lastName}`, entry.address1, entry.address2, `${entry.zip} ${entry.city}`, 'España'].filter(Boolean); };

  window.KohiCuentaPrueba = {
    people: Object.entries(people).map(([key, [label]]) => ({ key, label })),
    active: () => read().who || null,
    failing: () => !!read().fail,
    fail(on) { write({ ...read(), fail: on }); },
    enter(who) { const state = read(); state.db ||= {}; state.db[who] ||= people[who][1](); state.who = who; write(state); },
    leave() { const state = read(); delete state.who; delete state.fail; write(state); },
    reset() { write({}); },
    async run(query, variables) {
      await new Promise((resolve) => { setTimeout(resolve, 120); });
      /* Read after the wait: another request may have changed something in the meantime. */
      const state = read();
      if (state.fail) throw new Error('network');
      const name = query.match(/(?:query|mutation)\s+(\w+)/)[1];
      const reply = answers[name](state.db[state.who], variables);
      write(state);
      return structuredClone(reply);
    },
  };
})();
