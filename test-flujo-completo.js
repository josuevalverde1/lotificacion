// Script de prueba para verificar el flujo completo de guardado de datos
async function testPropertyCreation() {
  try {
    console.log('🔐 Iniciando sesión...');

    // Login
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@sigpc.com',
        password: 'admin123'
      })
    });

    const loginData = await loginResponse.json();

    if (!loginResponse.ok) {
      throw new Error(`Login failed: ${loginData.message}`);
    }

    const token = loginData.token;
    console.log('✅ Login exitoso, token obtenido');

    // Crear propiedad de prueba
    console.log('🏠 Creando propiedad de prueba...');

    const propertyData = {
      title: 'Casa de Prueba Nicaragua',
      description: 'Hermosa casa en Nicaragua para testing',
      address: 'Avenida Principal 123, Managua',
      city: 'Managua',
      state: 'Managua',
      zip_code: '12001',
      property_type: 'house',
      price: 150000,
      bedrooms: 3,
      bathrooms: 2,
      area: 180,
      status: 'available',
      latitude: 12.1150,
      longitude: -86.2362,
      features: 'Jardín, Piscina, Garage, Seguridad 24/7'
    };

    console.log('📤 Enviando datos:', JSON.stringify(propertyData, null, 2));

    const createResponse = await fetch('http://localhost:5000/api/properties', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(propertyData)
    });

    const createData = await createResponse.json();

    if (!createResponse.ok) {
      console.log('❌ Error en la respuesta:', createResponse.status);
      console.log('Detalles del error:', JSON.stringify(createData, null, 2));
      throw new Error(`Property creation failed: ${JSON.stringify(createData)}`);
    }

    console.log('✅ Propiedad creada exitosamente:', createData);

    // Verificar que se guardó en la base de datos
    console.log('🔍 Verificando guardado en base de datos...');

    const getResponse = await fetch('http://localhost:5000/api/properties', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const properties = await getResponse.json();

    if (!getResponse.ok) {
      throw new Error(`Failed to get properties: ${JSON.stringify(properties)}`);
    }

    const createdProperty = properties.find(p => p.title === 'Casa de Prueba Nicaragua');

    if (createdProperty) {
      console.log('✅ Propiedad encontrada en la base de datos:');
      console.log(JSON.stringify(createdProperty, null, 2));
      console.log('🎉 ¡Prueba completa exitosa! Los datos se guardan correctamente.');
    } else {
      console.log('❌ Propiedad no encontrada en la base de datos');
      console.log('Propiedades existentes:', properties.length);
    }

  } catch (error) {
    console.error('❌ Error en la prueba:', error.message);
  }
}

testPropertyCreation();