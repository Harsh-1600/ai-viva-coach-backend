import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getToken,
  setToken,
  getStoredUser,
  setStoredUser,
  updateUserProfile,
  fetchUserProfileSummary,
  fetchLearningGoals,
  addLearningGoal,
  deleteLearningGoal,
  toggleLearningGoal,
  uploadUserAvatar,
} from '../api/auth';

describe('User Profile & Activities Suite', () => {
  let localStorageStore = {};

  beforeEach(() => {
    vi.restoreAllMocks();
    localStorageStore = {};
    global.localStorage = {
      getItem: vi.fn((key) => localStorageStore[key] || null),
      setItem: vi.fn((key, val) => {
        localStorageStore[key] = String(val);
      }),
      removeItem: vi.fn((key) => {
        delete localStorageStore[key];
      }),
      clear: vi.fn(() => {
        localStorageStore = {};
      }),
    };
  });

  describe('1. Profile Summary & API Service', () => {
    it('fetchUserProfileSummary calls GET /api/auth/profile-summary with Authorization header', async () => {
      setToken('mock-jwt-token-12345');

      const mockSummaryResponse = {
        user: {
          id: 1,
          name: 'Alice Walker',
          email: 'alice@example.com',
          avatar_url: 'https://example.com/avatar.png',
          bio: 'CS student',
          learning_interests: 'OS, Networks',
          role: 'Candidate / Student',
          username: 'alice',
        },
        viva_stats: {
          total_sessions: 3,
          completed_sessions: 2,
          in_progress_sessions: 1,
          average_score: 82.5,
          highest_score: 90.0,
          questions_answered: 9,
          top_topics: ['Data Structures', 'Operating Systems'],
        },
        interview_stats: {
          total_sessions: 2,
          completed_sessions: 2,
          in_progress_sessions: 0,
          average_score: 78.0,
          highest_score: 85.0,
          questions_answered: 6,
          top_topics: ['System Design'],
        },
        quick_stats: {
          total_sessions: 5,
          completed_sessions: 4,
          in_progress_sessions: 1,
          overall_average_score: 80.3,
          total_questions_answered: 15,
          completion_rate: 80.0,
        },
        recent_activities: [
          {
            id: 'sess-1',
            activity_type: 'viva',
            title: 'Completed Viva Session: Data Structures',
            description: 'Subject: CS • Level: Intermediate',
            status: 'completed',
            score: 85.0,
            timestamp: '2026-10-28T10:00:00Z',
            session_id: 1,
          },
        ],
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockSummaryResponse,
      });

      const res = await fetchUserProfileSummary();
      expect(res).toEqual(mockSummaryResponse);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/profile-summary'),
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            Authorization: 'Bearer mock-jwt-token-12345',
          }),
        })
      );
    });

    it('updateUserProfile sends bio, learning_interests, avatar_url and name to PUT /api/auth/profile', async () => {
      setToken('mock-token-xyz');

      const updatedUser = {
        id: 10,
        name: 'Jane Doe',
        email: 'jane@example.com',
        avatar_url: 'https://example.com/pic.jpg',
        bio: 'Aspiring AI engineer',
        learning_interests: 'NLP, PyTorch',
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => updatedUser,
      });

      const payload = {
        name: 'Jane Doe',
        avatar_url: 'https://example.com/pic.jpg',
        bio: 'Aspiring AI engineer',
        learning_interests: 'NLP, PyTorch',
      };

      const result = await updateUserProfile(payload);
      expect(result).toEqual(updatedUser);
      expect(getStoredUser()).toEqual(updatedUser);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/profile'),
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify(payload),
        })
      );
    });

    it('uploadUserAvatar sends multipart form data to /api/auth/avatar and updates stored user', async () => {
      setToken('test-token-777');
      const mockUpdatedUser = { id: 1, name: 'Alice', avatar_url: '/uploads/avatars/avatar_1_12345.jpg' };
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockUpdatedUser,
      });

      const fakeFile = new Blob(['image-bytes'], { type: 'image/png' });
      const res = await uploadUserAvatar(fakeFile);
      expect(res).toEqual(mockUpdatedUser);
      expect(getStoredUser()).toEqual(mockUpdatedUser);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/avatar'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            Authorization: 'Bearer test-token-777',
          }),
        })
      );
    });
  });

  describe('2. Learning Goals Backend API & State Management', () => {
    it('fetchLearningGoals calls GET /api/auth/goals', async () => {
      setToken('test-token');
      const mockGoals = [{ id: 'g1', title: 'Master Graphs', completed: false }];

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockGoals,
      });

      const res = await fetchLearningGoals();
      expect(res).toEqual(mockGoals);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/goals'),
        expect.objectContaining({ method: 'GET' })
      );
    });

    it('addLearningGoal sends POST /api/auth/goals with title and target_date', async () => {
      setToken('test-token');
      const payload = { title: 'Study Dynamic Programming', target_date: 'Nov 30' };
      const mockResponse = [{ id: 'g2', ...payload, completed: false }];

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      });

      const res = await addLearningGoal(payload);
      expect(res).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/goals'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(payload),
        })
      );
    });

    it('toggleLearningGoal and deleteLearningGoal interact with /api/auth/goals appropriately', async () => {
      setToken('test-token');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [],
      });

      await toggleLearningGoal('g1');
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/goals/g1/toggle'),
        expect.objectContaining({ method: 'PATCH' })
      );

      await deleteLearningGoal('g1');
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/goals/g1'),
        expect.objectContaining({ method: 'DELETE' })
      );
    });
  });

  describe('3. AI Chat Activity Tracking & Integration', () => {
    it('tracks AI doubt questions and topics in localStorage without duplicates', () => {
      const userId = 99;
      const key = `viva_ai_chat_activity_${userId}`;

      const trackActivity = (topic, query) => {
        const raw = localStorage.getItem(key);
        const data = raw ? JSON.parse(raw) : { count: 0, topics: [], queries: [] };
        data.count = (data.count || 0) + 1;
        if (!data.topics.includes(topic)) {
          data.topics.unshift(topic);
        }
        data.queries.unshift({
          text: query,
          topic,
          timestamp: '2026-10-29T12:00:00Z',
        });
        localStorage.setItem(key, JSON.stringify(data));
      };

      trackActivity('Programming & Algorithms', 'What is quicksort time complexity?');
      trackActivity('Operating Systems', 'Explain paging and TLB cache');
      trackActivity('Programming & Algorithms', 'Difference between BFS and DFS');

      const stored = JSON.parse(localStorage.getItem(key));
      expect(stored.count).toBe(3);
      expect(stored.topics).toContain('Programming & Algorithms');
      expect(stored.topics).toContain('Operating Systems');
      expect(stored.topics.length).toBe(2);
      expect(stored.queries.length).toBe(3);
    });
  });

  describe('4. Recent Activity Filtering', () => {
    it('filters combined activity stream accurately by category (all, viva, interview, chat)', () => {
      const mockActivities = [
        { id: '1', activity_type: 'viva', title: 'Viva 1' },
        { id: '2', activity_type: 'interview', title: 'Interview 1' },
        { id: '3', activity_type: 'chat', title: 'AI Chat 1' },
        { id: '4', activity_type: 'account', title: 'Registration' },
        { id: '5', activity_type: 'viva', title: 'Viva 2' },
      ];

      const filterActivities = (items, filter) => {
        if (filter === 'all') return items;
        return items.filter((a) => a.activity_type === filter);
      };

      expect(filterActivities(mockActivities, 'all').length).toBe(5);
      expect(filterActivities(mockActivities, 'viva').length).toBe(2);
      expect(filterActivities(mockActivities, 'interview').length).toBe(1);
      expect(filterActivities(mockActivities, 'chat').length).toBe(1);
    });
  });
});
