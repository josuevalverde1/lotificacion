// Test property creation using fetch
async function testPropertyCreation() {
  try {
    // First login to get token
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
    console.log('Login successful, token received');

    // Now create a property
    const propertyData = {
      title: 'Casa de Prueba',
      description: 'Una casa hermosa para testing',
      address: 'Calle 123, Miraflores',
      city: 'Lima',
      state: 'Lima',
      zip_code: '15074',
      property_type: 'house',
      price: 250000,
      bedrooms: 3,
      bathrooms: 2,
      area: 150,
      status: 'available',
      latitude: -12.0464,
      longitude: -77.0428,
      features: 'Jardín, Piscina, Garage'
    };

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
      console.log('Response status:', createResponse.status);
      console.log('Response headers:', createResponse.headers);
      throw new Error(`Property creation failed: ${JSON.stringify(createData)}`);
    }

    console.log('Property created successfully:', createData);

  } catch (error) {
    console.error('Error:', error.message);
  }
}

testPropertyCreation();