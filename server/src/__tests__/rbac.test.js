const { requireRole, requirePremium } = require('../../src/middleware/rbac');
const { createError } = require('../../src/utils/errors');

const mockRes = {};
const mockNext = jest.fn();

beforeEach(() => mockNext.mockClear());

describe('RBAC Middleware', () => {
  describe('requireRole', () => {
    it('allows admin to access admin routes', () => {
      const req = { user: { role: 'admin' } };
      requireRole('admin')(req, mockRes, mockNext);
      expect(mockNext).toHaveBeenCalledWith(); // called with no error
    });

    it('allows manager to access manager routes', () => {
      const req = { user: { role: 'manager' } };
      requireRole('manager')(req, mockRes, mockNext);
      expect(mockNext).toHaveBeenCalledWith();
    });

    it('denies member from admin-only routes', () => {
      const req = { user: { role: 'member' } };
      requireRole('admin')(req, mockRes, mockNext);
      const err = mockNext.mock.calls[0][0];
      expect(err.status).toBe(403);
    });

    it('returns 401 if not authenticated', () => {
      const req = {};
      requireRole('member')(req, mockRes, mockNext);
      const err = mockNext.mock.calls[0][0];
      expect(err.status).toBe(401);
    });
  });

  describe('requirePremium', () => {
    it('allows premium users', () => {
      const req = { user: { plan: 'premium' } };
      requirePremium(req, mockRes, mockNext);
      expect(mockNext).toHaveBeenCalledWith();
    });

    it('denies free users', () => {
      const req = { user: { plan: 'free' } };
      requirePremium(req, mockRes, mockNext);
      const err = mockNext.mock.calls[0][0];
      expect(err.status).toBe(403);
    });
  });
});
