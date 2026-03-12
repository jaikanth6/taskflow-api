const request = require('supertest');
const app = require('../src/app');

describe('Projects Endpoints', () => {
  let token;
  let userId;

  const registerAndLogin = async (email = 'user@example.com') => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Test User',
      email,
      password: 'password123',
    });
    return {
      token: res.body.data.tokens.accessToken,
      userId: res.body.data.user._id,
    };
  };

  beforeEach(async () => {
    const auth = await registerAndLogin();
    token = auth.token;
    userId = auth.userId;
  });

  describe('POST /api/v1/projects', () => {
    it('should create a project', async () => {
      const res = await request(app)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'My Project', description: 'A test project' });

      expect(res.status).toBe(201);
      expect(res.body.data.project.name).toBe('My Project');
      expect(res.body.data.project.owner).toBe(userId);
    });

    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/v1/projects')
        .send({ name: 'My Project' });

      expect(res.status).toBe(401);
    });

    it('should validate name is required', async () => {
      const res = await request(app)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${token}`)
        .send({ description: 'No name' });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/v1/projects', () => {
    it('should list user projects with pagination', async () => {
      await request(app)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Project 1' });

      await request(app)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Project 2' });

      const res = await request(app)
        .get('/api/v1/projects')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.pagination.total).toBe(2);
    });

    it('should filter by status', async () => {
      await request(app)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Active Project', status: 'active' });

      await request(app)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Archived Project', status: 'archived' });

      const res = await request(app)
        .get('/api/v1/projects?status=active')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].name).toBe('Active Project');
    });
  });

  describe('GET /api/v1/projects/:id', () => {
    it('should get project by ID', async () => {
      const createRes = await request(app)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'My Project' });

      const projectId = createRes.body.data.project._id;
      const res = await request(app)
        .get(`/api/v1/projects/${projectId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.project.name).toBe('My Project');
    });

    it('should return 404 for non-existent project', async () => {
      const res = await request(app)
        .get('/api/v1/projects/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(404);
    });
  });

  describe('PATCH /api/v1/projects/:id', () => {
    it('should update project', async () => {
      const createRes = await request(app)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Old Name' });

      const projectId = createRes.body.data.project._id;
      const res = await request(app)
        .patch(`/api/v1/projects/${projectId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'New Name' });

      expect(res.status).toBe(200);
      expect(res.body.data.project.name).toBe('New Name');
    });

    it('should forbid non-owner updates', async () => {
      const createRes = await request(app)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'My Project' });

      const otherAuth = await registerAndLogin('other@example.com');

      const res = await request(app)
        .patch(`/api/v1/projects/${createRes.body.data.project._id}`)
        .set('Authorization', `Bearer ${otherAuth.token}`)
        .send({ name: 'Hacked' });

      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /api/v1/projects/:id', () => {
    it('should delete project', async () => {
      const createRes = await request(app)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Deletable' });

      const res = await request(app)
        .delete(`/api/v1/projects/${createRes.body.data.project._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(204);
    });
  });

  describe('Members management', () => {
    it('should add and remove a member', async () => {
      const otherAuth = await registerAndLogin('member@example.com');

      const createRes = await request(app)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Team Project' });

      const projectId = createRes.body.data.project._id;

      // Add member
      const addRes = await request(app)
        .post(`/api/v1/projects/${projectId}/members`)
        .set('Authorization', `Bearer ${token}`)
        .send({ userId: otherAuth.userId });

      expect(addRes.status).toBe(201);
      expect(addRes.body.data.project.members).toHaveLength(1);

      // Remove member
      const removeRes = await request(app)
        .delete(`/api/v1/projects/${projectId}/members/${otherAuth.userId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(removeRes.status).toBe(200);
      expect(removeRes.body.data.project.members).toHaveLength(0);
    });

    it('should reject duplicate member', async () => {
      const otherAuth = await registerAndLogin('dup@example.com');

      const createRes = await request(app)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Team Project' });

      const projectId = createRes.body.data.project._id;

      await request(app)
        .post(`/api/v1/projects/${projectId}/members`)
        .set('Authorization', `Bearer ${token}`)
        .send({ userId: otherAuth.userId });

      const res = await request(app)
        .post(`/api/v1/projects/${projectId}/members`)
        .set('Authorization', `Bearer ${token}`)
        .send({ userId: otherAuth.userId });

      expect(res.status).toBe(409);
    });
  });
});
