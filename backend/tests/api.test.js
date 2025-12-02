const request = require('supertest');
const app = require('../src/server');

// Increase timeout for all tests
jest.setTimeout(10000);

describe('Health Check', () => {
  it('should return health status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body).toHaveProperty('timestamp');
  });
});

describe('Auth Routes - Validation', () => {
  describe('POST /api/auth/register', () => {
    it('should validate required fields', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({});
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors).toBeDefined();
    });

    it('should validate email format', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'invalid-email',
          password: 'password123',
          firstName: 'Test',
          lastName: 'User'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.errors.some(e => e.field === 'email')).toBe(true);
    });

    it('should validate password length', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: '123',
          firstName: 'Test',
          lastName: 'User'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.errors.some(e => e.field === 'password')).toBe(true);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should validate required fields', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({});
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});

describe('Protected Routes - Authentication', () => {
  describe('Cart Routes', () => {
    it('should require authentication for cart access', async () => {
      const res = await request(app).get('/api/cart');
      
      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should require authentication to add to cart', async () => {
      const res = await request(app)
        .post('/api/cart')
        .send({ productId: 'some-id', quantity: 1 });
      
      expect(res.statusCode).toBe(401);
    });
  });

  describe('Order Routes', () => {
    it('should require authentication for orders', async () => {
      const res = await request(app).get('/api/orders');
      
      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should require authentication to create order', async () => {
      const res = await request(app)
        .post('/api/orders')
        .send({});
      
      expect(res.statusCode).toBe(401);
    });
  });

  describe('Profile Routes', () => {
    it('should require authentication for profile access', async () => {
      const res = await request(app).get('/api/auth/profile');
      
      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject invalid tokens', async () => {
      const res = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', 'Bearer invalid-token');
      
      expect(res.statusCode).toBe(401);
    });
  });
});
