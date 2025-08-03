test('Own authorization test', async () => {
    const req = await fetch('http://localhost:3000/api/v1/auth/me', {
      headers: {
        'Cookie': 'jwt=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjBUNVRZdkV1SWpub25jUXFPeXBjIiwiZW1haWwiOiJtYWlsY2hpbXBwb2NodGEyMDI1QGdtYWlsLmNvbSIsImlhdCI6MTc1MzU0NDkxN30.2-TXA0FbhC8cSScZ0TJQ9CU5ggKHpUNkGJ3QwCZ0TYk',
      },
    });

    console.log(`Auth me api req body:`);
    console.log(await req.json());
    
    expect(req.status).toBe(200);
})