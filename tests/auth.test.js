test('Authorization test', async () => {
    const request_body = {
      email: "mailchimppochta2025@gmail.com",
      password: "123",
    }

    const req = await fetch('http://localhost:3000/api/v1/auth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request_body)
    });

    console.log(`Auth api endpoint errors:`);
    console.log((await req.json())?.errors);
    console.log(`Auth api req cookies:`);
    console.log(req?.headers?.cookies);
    
    expect(req.status).toBe(200);
})