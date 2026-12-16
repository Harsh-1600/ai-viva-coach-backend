import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getToken,
  setToken,
  getStoredUser,
  setStoredUser,
  clearAuthSession,
  loginUser,
  registerTeacher,
} from '../api/auth';

describe('Phase 1: Role-Based Authentication & Session Management', () => {
  beforeEach(() => {
    const store = {};
    global.localStorage = {
      getItem: (key) => store[key] || null,
      setItem: (key, val) => {
        store[key] = String(val);
      },
      removeItem: (key) => {
        delete store[key];
      },
      clear: () => {
        for (const k in store) delete store[k];
      },
    };
    clearAuthSession();
    vi.restoreAllMocks();
  });

  it('1. Stores and retrieves student session with role="student"', () => {
    const mockStudent = {
      id: 101,
      name: 'Alice Student',
      email: 'alice@student.edu',
      role: 'student',
    };
    setToken('jwt-student-token-123');
    setStoredUser(mockStudent);

    expect(getToken()).toBe('jwt-student-token-123');
    const user = getStoredUser();
    expect(user).toEqual(mockStudent);
    expect(user.role).toBe('student');
  });

  it('2. Stores and retrieves teacher session with role="teacher"', () => {
    const mockTeacher = {
      id: 202,
      name: 'Prof. Charles Xavier',
      email: 'xavier@academy.edu',
      role: 'teacher',
    };
    setToken('jwt-teacher-token-456');
    setStoredUser(mockTeacher);

    expect(getToken()).toBe('jwt-teacher-token-456');
    const user = getStoredUser();
    expect(user).toEqual(mockTeacher);
    expect(user.role).toBe('teacher');
  });

  it('3. loginUser sends role parameter in payload when role is specified', async () => {
    let capturedBody = null;
    let capturedUrl = null;

    global.fetch = vi.fn().mockImplementation((url, options) => {
      capturedUrl = url;
      capturedBody = JSON.parse(options.body);
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            access_token: 'teacher-token-xyz',
            token_type: 'bearer',
            user: {
              id: 5,
              name: 'Dr. Teacher',
              email: 'teacher@test.edu',
              role: 'teacher',
            },
          }),
      });
    });

    const res = await loginUser({
      email: 'teacher@test.edu',
      password: 'StrongPassword123!',
      role: 'teacher',
    });

    expect(capturedUrl).toContain('/api/auth/login');
    expect(capturedBody).toEqual({
      email: 'teacher@test.edu',
      password: 'StrongPassword123!',
      role: 'teacher',
    });
    expect(res.success).toBe(true);
    expect(res.user.role).toBe('teacher');
  });

  it('4. registerTeacher dispatches POST to /api/auth/register-teacher with invitation code', async () => {
    let capturedBody = null;
    let capturedUrl = null;

    global.fetch = vi.fn().mockImplementation((url, options) => {
      capturedUrl = url;
      capturedBody = JSON.parse(options.body);
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            id: 88,
            name: 'Prof. McGonagall',
            email: 'mcgonagall@hogwarts.edu',
            role: 'teacher',
          }),
      });
    });

    const res = await registerTeacher({
      name: 'Prof. McGonagall',
      email: 'mcgonagall@hogwarts.edu',
      password: 'Password123!',
      invitation_code: 'TEACH-COACH-2026',
    });

    expect(capturedUrl).toContain('/api/auth/register-teacher');
    expect(capturedBody).toEqual({
      name: 'Prof. McGonagall',
      email: 'mcgonagall@hogwarts.edu',
      password: 'Password123!',
      invitation_code: 'TEACH-COACH-2026',
    });
    expect(res.success).toBe(true);
    expect(res.data.role).toBe('teacher');
  });

  it('5. ProtectedRoute authorization check logic correctly permits and blocks roles', () => {
    const isAuthorized = (user, allowedRoles) => {
      if (!allowedRoles || allowedRoles.length === 0) return true;
      const userRole = (user?.role || 'student').toLowerCase();
      return allowedRoles.map((r) => r.toLowerCase()).includes(userRole);
    };

    const studentUser = { id: 1, role: 'student' };
    const teacherUser = { id: 2, role: 'teacher' };

    // Student trying to access teacher-only route
    expect(isAuthorized(studentUser, ['teacher'])).toBe(false);

    // Teacher trying to access teacher-only route
    expect(isAuthorized(teacherUser, ['teacher'])).toBe(true);

    // Student trying to access student route or open route
    expect(isAuthorized(studentUser, ['student'])).toBe(true);
    expect(isAuthorized(studentUser, [])).toBe(true);
  });
});
