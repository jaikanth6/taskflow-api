const request = require('supertest');
const app = require('../src/app');

describe('Tasks Endpoints', () => {
  let token;
  let projectId;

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

    const projectRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Test Project' });

    projectId = projectRes.body.data.project._id;
  });

  describe('POST /api/v1/tasks', () => {
    it('should create a task', async () => {
      const res = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Implement feature X',
          description: 'Build the new feature',
          project: projectId,
          priority: 'high',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.task.title).toBe('Implement feature X');
      expect(res.body.data.task.priority).toBe('high');
      expect(res.body.data.task.status).toBe('todo');
    });

    it('should require project', async () => {
      const res = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'No project' });

      expect(res.status).toBe(400);
    });

    it('should reject non-member task creation', async () => {
      const otherAuth = await registerAndLogin('other@example.com');

      const res = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${otherAuth.token}`)
        .send({ title: 'Task', project: projectId });

      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/v1/tasks', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Task 1', project: projectId, priority: 'low', status: 'todo' });

      await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Task 2', project: projectId, priority: 'high', status: 'in_progress' });

      await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Task 3', project: projectId, priority: 'urgent', status: 'done' });
    });

    it('should list all tasks', async () => {
      const res = await request(app)
        .get('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(3);
      expect(res.body.pagination.total).toBe(3);
    });

    it('should filter by status', async () => {
      const res = await request(app)
        .get('/api/v1/tasks?status=todo')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe('Task 1');
    });

    it('should filter by priority', async () => {
      const res = await request(app)
        .get('/api/v1/tasks?priority=urgent')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe('Task 3');
    });

    it('should filter by project', async () => {
      const res = await request(app)
        .get(`/api/v1/tasks?project=${projectId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(3);
    });

    it('should paginate', async () => {
      const res = await request(app)
        .get('/api/v1/tasks?page=1&limit=2')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.pagination.pages).toBe(2);
    });
  });

  describe('GET /api/v1/tasks/:id', () => {
    it('should get task by ID', async () => {
      const createRes = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'My Task', project: projectId });

      const res = await request(app)
        .get(`/api/v1/tasks/${createRes.body.data.task._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.task.title).toBe('My Task');
    });
  });

  describe('PATCH /api/v1/tasks/:id', () => {
    it('should update task status and priority', async () => {
      const createRes = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'My Task', project: projectId });

      const taskId = createRes.body.data.task._id;

      const res = await request(app)
        .patch(`/api/v1/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'in_progress', priority: 'urgent' });

      expect(res.status).toBe(200);
      expect(res.body.data.task.status).toBe('in_progress');
      expect(res.body.data.task.priority).toBe('urgent');
    });
  });

  describe('DELETE /api/v1/tasks/:id', () => {
    it('should delete a task', async () => {
      const createRes = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Deletable', project: projectId });

      const res = await request(app)
        .delete(`/api/v1/tasks/${createRes.body.data.task._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(204);
    });

    it('should forbid deletion by non-owner/non-creator', async () => {
      const createRes = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Protected', project: projectId });

      const otherAuth = await registerAndLogin('other@example.com');

      const res = await request(app)
        .delete(`/api/v1/tasks/${createRes.body.data.task._id}`)
        .set('Authorization', `Bearer ${otherAuth.token}`);

      expect(res.status).toBe(403);
    });
  });
});
