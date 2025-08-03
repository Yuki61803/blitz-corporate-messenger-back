test('Registration test', async () => {
    const request_body = {
      firstName: "test",
      lastName: "test",
      email: "test@gmail.com",
      password: "test",
    }

    const req = await fetch('http://localhost:3000/api/v1/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request_body)
    });

    console.log(`Registration api endpoint errors:`);
    console.log((await req.json())?.errors);
    
    expect(req.status).toBe(201);
})