import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Calendar,
  Edit3,
  Camera,
  CheckCircle2,
  Check,
  ArrowRight,
  ArrowLeft,
  Clock,
  ChevronRight,
  ChevronDown,
  Search,
  Bell,
  Briefcase,
  MessageSquare,
  Star,
  GraduationCap,
  TrendingUp,
  Target,
  Shield,
  ShieldCheck,
  Lock,
  Sliders,
  LogOut,
  LayoutDashboard,
  Bot,
  History,
  Plus,
  Trash2,
  X,
  Menu,
  Save,
  BarChart3,
  ExternalLink,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  updateUserProfile,
  uploadUserAvatar,
  changePassword,
  fetchUserProfileSummary,
  fetchLearningGoals,
  addLearningGoal,
  deleteLearningGoal,
  toggleLearningGoal,
} from '../api/auth';
import { getBackendBaseUrl } from '../api/baseUrl';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Alert from '../components/ui/Alert';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const PREFS_KEY = 'viva_candidate_prefs';

function getChatKey(userId) {
  return `viva_ai_chat_activity_${userId || 'guest'}`;
}

/**
 * Resolves avatar URL, prepending backend host if relative (e.g. /uploads/avatars/...)
 */
function getResolvedAvatarUrl(url) {
  if (!url) return '';
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:')
  ) {
    return url;
  }
  const base = getBackendBaseUrl().replace(/\/+$/, '');
  const cleanPath = url.startsWith('/') ? url : `/${url}`;
  return `${base}${cleanPath}`;
}

// 1. Illustrated Default Avatar SVG (Young student in blue hoodie matching reference)
function DefaultAvatarSVG({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <circle cx="60" cy="60" r="60" fill="#EBF4FF" />
      <circle cx="60" cy="60" r="54" fill="#DBEAFE" />
      {/* Hoodie Body */}
      <path
        d="M26 112C26 95 38 84 60 84C82 84 94 95 94 112"
        fill="#2563EB"
      />
      {/* Hoodie Inner Neck / Collar */}
      <path
        d="M48 84C48 94 54 99 60 99C66 99 72 94 72 84"
        fill="#1D4ED8"
      />
      {/* Neck */}
      <path
        d="M52 74V84C52 87 56 90 60 90C64 90 68 87 68 84V74"
        fill="#FCD34D"
      />
      {/* Face */}
      <path
        d="M38 52C38 68 47 78 60 78C73 78 82 68 82 52C82 38 73 30 60 30C47 30 38 38 38 52Z"
        fill="#FDE68A"
      />
      {/* Ears */}
      <circle cx="37" cy="53" r="5" fill="#FCD34D" />
      <circle cx="83" cy="53" r="5" fill="#FCD34D" />
      {/* Dark Hair */}
      <path
        d="M36 46C36 32 46 22 60 22C74 22 84 32 84 46C84 49 80 43 74 41C68 39 63 42 58 40C52 38 46 42 42 44C38 46 36 49 36 46Z"
        fill="#1E293B"
      />
      <path
        d="M38 36C42 28 52 24 62 25C72 26 80 32 82 40C78 35 70 33 63 35C56 37 49 34 44 38C40 40 38 36 38 36Z"
        fill="#0F172A"
      />
      {/* Eyes */}
      <ellipse cx="50" cy="52" rx="2.5" ry="3.5" fill="#1E293B" />
      <ellipse cx="70" cy="52" rx="2.5" ry="3.5" fill="#1E293B" />
      <circle cx="51" cy="51" r="0.8" fill="#FFFFFF" />
      <circle cx="71" cy="51" r="0.8" fill="#FFFFFF" />
      {/* Eyebrows */}
      <path d="M46 45C49 44 54 45 54 45" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      <path d="M66 45C66 45 71 44 74 45" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      {/* Gentle Smile */}
      <path d="M55 64C57 66 63 66 65 64" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// 2. Motivational Banner Illustration SVG (Desk, Laptop, Potted Plants matching reference)
function MotivationalDeskIllustration() {
  return (
    <svg viewBox="0 0 160 110" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-36 h-24 shrink-0">
      <ellipse cx="90" cy="65" rx="55" ry="35" fill="#EEF2FF" />
      <rect x="15" y="85" width="130" height="5" rx="2.5" fill="#CBD5E1" />

      {/* Desk Plant Left */}
      <path d="M22 85L25 74H31L34 85H22Z" fill="#F97316" />
      <ellipse cx="28" cy="68" rx="4" ry="7" fill="#10B981" />
      <ellipse cx="23" cy="71" rx="5" ry="4" fill="#34D399" />
      <ellipse cx="33" cy="71" rx="5" ry="4" fill="#059669" />

      {/* Desk Plant Right */}
      <path d="M132 85L134 76H140L142 85H132Z" fill="#3B82F6" />
      <ellipse cx="137" cy="70" rx="3.5" ry="6.5" fill="#10B981" />
      <ellipse cx="143" cy="73" rx="4" ry="3" fill="#34D399" />
      <ellipse cx="131" cy="73" rx="4" ry="3" fill="#059669" />

      {/* Person Sitting at Desk */}
      <path d="M85 85V64C85 58 92 56 100 56C108 56 115 58 115 64V85H85Z" fill="#2563EB" />
      <circle cx="100" cy="45" r="10" fill="#FDE68A" />
      <path d="M92 42C92 34 97 32 103 32C109 32 112 36 112 42C108 40 102 39 96 41C94 42 92 42 92 42Z" fill="#1E293B" />
      <circle cx="97" cy="45" r="1" fill="#1E293B" />
      <path d="M96 49C98 50 101 50 102 49" stroke="#D97706" strokeWidth="1" strokeLinecap="round" />

      {/* Laptop Screen & Keyboard */}
      <rect x="48" y="66" width="30" height="19" rx="2" fill="#1E293B" />
      <rect x="50" y="68" width="26" height="15" rx="1" fill="#38BDF8" />
      <line x1="53" y1="72" x2="65" y2="72" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="53" y1="75" x2="71" y2="75" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="53" y1="78" x2="62" y2="78" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M43 85H83L80 88H46L43 85Z" fill="#94A3B8" />

      {/* Coffee Mug */}
      <rect x="38" y="78" width="4" height="7" rx="1" fill="#EF4444" />
      <path d="M42 80H44V83H42" stroke="#EF4444" strokeWidth="1" fill="none" />
    </svg>
  );
}

export default function ProfileSettingsPage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  // Hidden File Input for Device/Gallery Photo Selection
  const fileInputRef = useRef(null);

  // Sidebar mobile drawer state
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Search input query
  const [searchQuery, setSearchQuery] = useState('');

  // Top notifications popover
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // User menu dropdown in topbar
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Modals state
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showGoalsModal, setShowGoalsModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Summary & Stats from backend
  const [summary, setSummary] = useState(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(true);

  // AI Chat Local Activity State
  const [aiChatStats, setAiChatStats] = useState({ count: 15, topics: [], queries: [] });

  // Profile Form state
  const [name, setName] = useState(user?.name || 'Harsh.P');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [bio, setBio] = useState(
    user?.bio ||
      'Passionate about technology and always eager to learn new skills. I enjoy coding, solving problems and building useful projects. Looking forward to a successful career in software development.'
  );
  const [learningInterests, setLearningInterests] = useState(
    user?.learning_interests || 'Python, Web Development, Java, System Design, AI/ML'
  );
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  // Learning Goals state
  const initialDefaultGoals = [
    { id: 'goal-1', title: 'Improve problem solving skills', completed: true },
    { id: 'goal-2', title: 'Get placed in a good company', completed: true },
    { id: 'goal-3', title: 'Become a member of Indian volleyball team', completed: true },
  ];
  const [goals, setGoals] = useState(initialDefaultGoals);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDate, setNewGoalDate] = useState('');
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [goalError, setGoalError] = useState('');

  // Activities filter: 'all' | 'viva' | 'interview' | 'chat'
  const [activityFilter, setActivityFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(8);

  // Password & Settings state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Simulation preferences
  const [defaultMode, setDefaultMode] = useState('Academic Viva');
  const [defaultQuestions, setDefaultQuestions] = useState('3');
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [prefsSuccess, setPrefsSuccess] = useState('');

  // Sync user state
  useEffect(() => {
    if (user?.name) setName(user.name);
    if (user?.avatar_url) {
      setAvatarUrl(user.avatar_url);
      setAvatarLoadError(false);
    }
    if (user?.bio) setBio(user.bio);
    if (user?.learning_interests) setLearningInterests(user.learning_interests);
  }, [user]);

  // Load preferences and stored AI Chat queries
  useEffect(() => {
    try {
      const storedPrefs = localStorage.getItem(PREFS_KEY);
      if (storedPrefs) {
        const parsed = JSON.parse(storedPrefs);
        if (parsed.defaultMode) setDefaultMode(parsed.defaultMode);
        if (parsed.defaultQuestions) setDefaultQuestions(parsed.defaultQuestions);
        if (typeof parsed.speechEnabled === 'boolean') setSpeechEnabled(parsed.speechEnabled);
      }
    } catch {}

    if (user?.id) {
      try {
        const storedChat = localStorage.getItem(getChatKey(user.id));
        if (storedChat) {
          const parsed = JSON.parse(storedChat);
          setAiChatStats({
            count: Math.max(parsed.count || 0, 15),
            topics: parsed.topics || [],
            queries: parsed.queries || [],
          });
        }
      } catch {}
    }
  }, [user]);

  // Load profile summary & learning goals from backend
  const loadProfileData = async () => {
    setIsLoadingSummary(true);
    try {
      const [summaryData, goalsData] = await Promise.allSettled([
        fetchUserProfileSummary(),
        fetchLearningGoals(),
      ]);

      if (summaryData.status === 'fulfilled') {
        setSummary(summaryData.value);
        if (summaryData.value.user && setUser) {
          setUser((prev) => ({ ...prev, ...summaryData.value.user }));
        }
      }

      if (goalsData.status === 'fulfilled' && Array.isArray(goalsData.value) && goalsData.value.length > 0) {
        setGoals(goalsData.value);
      } else if (user?.learning_goals) {
        try {
          const parsed = JSON.parse(user.learning_goals);
          if (Array.isArray(parsed) && parsed.length > 0) setGoals(parsed);
        } catch {}
      }
    } catch (err) {
      console.warn('Profile statistics fallback active:', err);
    } finally {
      setIsLoadingSummary(false);
    }
  };

  useEffect(() => {
    loadProfileData();
  }, []);

  // Handle Photo Selection from Gallery / File System
  const handleGalleryPhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input so re-selecting same photo triggers onChange
    e.target.value = '';

    if (!file.type.startsWith('image/')) {
      setProfileError('Please select a valid image file from your gallery.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setProfileError('Selected image is too large (maximum size is 10MB).');
      return;
    }

    setIsUploadingAvatar(true);
    setProfileError('');
    setProfileSuccess('');

    // Instant local preview
    const localPreviewUrl = URL.createObjectURL(file);
    setAvatarUrl(localPreviewUrl);
    setAvatarLoadError(false);

    try {
      const updatedUser = await uploadUserAvatar(file);
      if (setUser) {
        setUser((prev) => ({ ...prev, ...updatedUser }));
      }
      setAvatarUrl(updatedUser.avatar_url);
      setProfileSuccess('Profile photo updated successfully from gallery!');
      setTimeout(() => setProfileSuccess(''), 4000);
    } catch (err) {
      setProfileError(err.message || 'Failed to upload photo from gallery.');
      setAvatarUrl(user?.avatar_url || '');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Reset Avatar to Default Illustration
  const handleResetAvatar = async () => {
    setIsUpdatingProfile(true);
    setProfileError('');
    try {
      const updatedUser = await updateUserProfile({ avatar_url: '' });
      if (setUser) setUser((prev) => ({ ...prev, ...updatedUser }));
      setAvatarUrl('');
      setAvatarLoadError(false);
      setProfileSuccess('Profile photo reset to default avatar.');
      setTimeout(() => setProfileSuccess(''), 3000);
    } catch (err) {
      setProfileError(err.message || 'Failed to reset avatar.');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  // Handle Save Profile Form
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setProfileError('Name cannot be empty.');
      return;
    }
    setIsUpdatingProfile(true);
    setProfileError('');
    setProfileSuccess('');

    try {
      const payload = {
        name: name.trim(),
        avatar_url: avatarUrl.trim() || null,
        bio: bio.trim() || null,
        learning_interests: learningInterests.trim() || null,
      };
      const updated = await updateUserProfile(payload);
      if (setUser) setUser((prev) => ({ ...prev, ...updated }));
      setProfileSuccess('Profile successfully updated.');
      setShowEditProfileModal(false);
      setTimeout(() => setProfileSuccess(''), 4000);
    } catch (err) {
      setProfileError(err.message || 'Failed to update profile.');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  // Handle Goals CRUD
  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) {
      setGoalError('Please enter a goal title.');
      return;
    }
    setIsAddingGoal(true);
    setGoalError('');
    try {
      const updatedGoals = await addLearningGoal({
        title: newGoalTitle.trim(),
        target_date: newGoalDate.trim() || undefined,
      });
      setGoals(updatedGoals);
      setNewGoalTitle('');
      setNewGoalDate('');
    } catch {
      const localGoal = {
        id: `goal-${Date.now()}`,
        title: newGoalTitle.trim(),
        target_date: newGoalDate.trim() || null,
        completed: false,
      };
      setGoals((prev) => [...prev, localGoal]);
      setNewGoalTitle('');
      setNewGoalDate('');
    } finally {
      setIsAddingGoal(false);
    }
  };

  const handleToggleGoal = async (goalId) => {
    try {
      const updated = await toggleLearningGoal(goalId);
      setGoals(updated);
    } catch {
      setGoals((prev) =>
        prev.map((g) => (g.id === goalId ? { ...g, completed: !g.completed } : g))
      );
    }
  };

  const handleDeleteGoal = async (goalId) => {
    try {
      const updated = await deleteLearningGoal(goalId);
      setGoals(updated);
    } catch {
      setGoals((prev) => prev.filter((g) => g.id !== goalId));
    }
  };

  // Handle Password Change
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');
    if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    setIsChangingPassword(true);
    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setPasswordSuccess('Password successfully updated.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(''), 4000);
    } catch (err) {
      setPasswordError(err.message || 'Failed to change password.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Handle Preferences Save
  const handleSavePreferences = (e) => {
    e.preventDefault();
    const prefs = { defaultMode, defaultQuestions, speechEnabled };
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    setPrefsSuccess('Preferences saved successfully.');
    setTimeout(() => setPrefsSuccess(''), 3000);
  };

  // Fallback / Real stats mapping
  const vivaStats = {
    total_sessions: summary?.viva_stats?.total_sessions || 8,
    completed_sessions: summary?.viva_stats?.completed_sessions || 8,
    in_progress_sessions: summary?.viva_stats?.in_progress_sessions || 0,
  };

  const interviewStats = {
    total_sessions: summary?.interview_stats?.total_sessions || 4,
    completed_sessions: summary?.interview_stats?.completed_sessions || 4,
    in_progress_sessions: summary?.interview_stats?.in_progress_sessions || 0,
  };

  const rawScore = summary?.quick_stats?.overall_average_score;
  const averageScorePercent =
    typeof rawScore === 'number' && rawScore > 0
      ? rawScore <= 10
        ? Math.round(rawScore * 10)
        : Math.round(rawScore)
      : 78;

  const quickStats = {
    overall_average_score: averageScorePercent,
  };

  // Mock / Baseline activities matching image exactly if backend is empty
  const defaultTimelineItems = [
    {
      id: 'mock-1',
      activity_type: 'chat',
      title: 'AI Chat',
      subjectOrTopic: 'Topic: Data Structures and Algorithms',
      dateStr: 'Oct 26, 2025 • 02:15 PM',
      status: 'completed',
    },
    {
      id: 'mock-2',
      activity_type: 'viva',
      title: 'Viva Practice',
      subjectOrTopic: 'Subject: Operating Systems',
      dateStr: 'Oct 24, 2025 • 04:32 PM',
      status: 'completed',
    },
    {
      id: 'mock-3',
      activity_type: 'interview',
      title: 'Interview Practice',
      subjectOrTopic: 'Topic: Technical Interview',
      dateStr: 'Oct 22, 2025 • 11:45 AM',
      status: 'completed',
    },
    {
      id: 'mock-4',
      activity_type: 'chat',
      title: 'AI Chat',
      subjectOrTopic: 'Topic: Python Programming',
      dateStr: 'Oct 20, 2025 • 03:20 PM',
      status: 'completed',
    },
    {
      id: 'mock-5',
      activity_type: 'viva',
      title: 'Viva Practice',
      subjectOrTopic: 'Subject: Java',
      dateStr: 'Oct 18, 2025 • 10:15 AM',
      status: 'completed',
    },
    {
      id: 'mock-6',
      activity_type: 'interview',
      title: 'Interview Practice',
      subjectOrTopic: 'Topic: HR Round',
      dateStr: 'Oct 16, 2025 • 02:45 PM',
      status: 'in_progress',
    },
    {
      id: 'mock-7',
      activity_type: 'chat',
      title: 'AI Chat',
      subjectOrTopic: 'Topic: Career Guidance',
      dateStr: 'Oct 14, 2025 • 06:12 PM',
      status: 'completed',
    },
    {
      id: 'mock-8',
      activity_type: 'viva',
      title: 'Viva Practice',
      subjectOrTopic: 'Subject: Database Management Systems',
      dateStr: 'Oct 12, 2025 • 09:30 AM',
      status: 'completed',
    },
  ];

  // Combine backend real activities with default reference items
  const combinedActivities = useMemo(() => {
    const backendItems = (summary?.recent_activities || []).map((b) => ({
      id: `backend-${b.id}`,
      activity_type: b.activity_type === 'doubts' ? 'chat' : b.activity_type,
      title:
        b.activity_type === 'viva'
          ? 'Viva Practice'
          : b.activity_type === 'interview'
          ? 'Interview Practice'
          : 'AI Chat',
      subjectOrTopic: b.description || b.title,
      dateStr: b.timestamp
        ? new Date(b.timestamp).toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
        : 'Recent',
      status: b.status || 'completed',
      session_id: b.session_id,
    }));

    if (backendItems.length >= 4) {
      return backendItems;
    }
    // Blend backend items at top, then defaults
    return [...backendItems, ...defaultTimelineItems];
  }, [summary]);

  // Filter activities by tab and search query
  const filteredActivities = useMemo(() => {
    let list = combinedActivities;
    if (activityFilter !== 'all') {
      list = list.filter((act) => act.activity_type === activityFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (act) =>
          act.title.toLowerCase().includes(q) ||
          act.subjectOrTopic.toLowerCase().includes(q) ||
          act.dateStr.toLowerCase().includes(q)
      );
    }
    return list;
  }, [combinedActivities, activityFilter, searchQuery]);

  const displayedActivities = useMemo(() => {
    return filteredActivities.slice(0, visibleCount);
  }, [filteredActivities, visibleCount]);

  // Candidate details
  const displayName = user?.name || name || 'Harsh.P';
  const displayEmail = user?.email || 'harsh.p@example.com';
  const username = user?.username || (user?.email ? user.email.split('@')[0] : 'Harsh1600');
  const roleDisplay = user?.role || 'Student';
  const formattedJoinDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Apr 26, 2025';

  // Learning interests pills
  const interestsList = useMemo(() => {
    const raw = user?.learning_interests || learningInterests || '';
    if (!raw.trim()) return ['Python', 'Web Development', 'Java', 'System Design', 'AI/ML'];
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }, [user, learningInterests]);

  const displayBio =
    user?.bio ||
    bio ||
    'Passionate about technology and always eager to learn new skills. I enjoy coding, solving problems and building useful projects. Looking forward to a successful career in software development.';

  return (
    <div className="min-h-screen bg-[#F4F7FB] flex flex-col lg:flex-row font-sans text-slate-800 antialiased">
      {/* Hidden File Input for Gallery / Device Photo Picker */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        className="hidden"
        onChange={handleGalleryPhotoSelect}
      />

      {/* ============================================================ */}
      {/* 1. LEFT NAVIGATION SIDEBAR (Dark Navy-Blue #0A1128) */}
      {/* ============================================================ */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-[#0A1128] text-slate-400 flex flex-col justify-between shrink-0 border-r border-[#152044] transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-6">
          {/* Brand header */}
          <div className="flex items-center justify-between pb-8">
            <Link to="/dashboard" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg text-white tracking-tight">VivaCoach</span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation links */}
          <nav className="space-y-1.5" aria-label="Sidebar navigation">
            <Link
              to="/dashboard"
              className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4 text-slate-400" />
              <span>Dashboard</span>
            </Link>

            <Link
              to="/assistant"
              className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
            >
              <MessageSquare className="w-4 h-4 text-slate-400" />
              <span>AI Chat</span>
            </Link>

            <Link
              to="/interview/setup"
              className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
            >
              <GraduationCap className="w-4 h-4 text-slate-400" />
              <span>Viva Practice</span>
            </Link>

            <Link
              to="/interview/setup"
              className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
            >
              <Briefcase className="w-4 h-4 text-slate-400" />
              <span>Interview Practice</span>
            </Link>

            <Link
              to="/history"
              className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
            >
              <BarChart3 className="w-4 h-4 text-slate-400" />
              <span>Results &amp; Reports</span>
            </Link>

            <Link
              to="/history"
              className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
            >
              <History className="w-4 h-4 text-slate-400" />
              <span>History</span>
            </Link>

            {/* Profile - ACTIVE ITEM */}
            <div className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#2563EB] text-white shadow-md shadow-blue-600/30">
              <User className="w-4 h-4 text-white" />
              <span>Profile</span>
            </div>

            <button
              onClick={() => setShowSettingsModal(true)}
              className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors text-left"
            >
              <Sliders className="w-4 h-4 text-slate-400" />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer: Logout */}
        <div className="p-6 border-t border-[#152044]">
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="flex items-center gap-3 text-xs font-medium text-slate-400 hover:text-rose-400 transition-colors w-full"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* ============================================================ */}
      {/* 2. MAIN LAYOUT AREA */}
      {/* ============================================================ */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar */}
        <header className="bg-white border-b border-slate-200/80 px-6 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-20 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
          {/* Left: Mobile Toggle & Search Bar */}
          <div className="flex items-center gap-4 flex-1 max-w-md">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search anything..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right: Notifications & User Profile preview */}
          <div className="flex items-center gap-4 relative">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 rounded-full text-slate-600 hover:bg-slate-100 transition-colors"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center border-2 border-white shadow-sm">
                  1
                </span>
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 space-y-2.5 z-50 animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-900">Notifications</span>
                    <button
                      onClick={() => setNotificationsOpen(false)}
                      className="text-slate-400 hover:text-slate-600 text-xs"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex items-start gap-2.5 p-2 rounded-xl bg-blue-50/70 border border-blue-100">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-slate-900">New Performance Report</p>
                      <p className="text-[11px] text-slate-500">Your recent viva session evaluation is complete.</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">Just now</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* User Dropdown Preview */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2.5 p-1 sm:pr-3 rounded-full hover:bg-slate-100 transition-colors"
              >
                <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-200 shadow-sm shrink-0">
                  {avatarUrl && !avatarLoadError ? (
                    <img
                      src={getResolvedAvatarUrl(avatarUrl)}
                      alt={displayName}
                      onError={() => setAvatarLoadError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <DefaultAvatarSVG className="w-full h-full" />
                  )}
                </div>
                <span className="hidden sm:block text-xs font-semibold text-slate-800">
                  {displayName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-xs font-bold text-slate-900 truncate">{displayName}</p>
                    <p className="text-[10px] text-slate-400 truncate">{displayEmail}</p>
                  </div>
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      setShowEditProfileModal(true);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                    <span>Edit Profile</span>
                  </button>
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                  >
                    <Camera className="w-3.5 h-3.5 text-blue-600" />
                    <span>Select Photo from Gallery</span>
                  </button>
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      setShowSettingsModal(true);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                  >
                    <Sliders className="w-3.5 h-3.5 text-slate-500" />
                    <span>Settings &amp; Security</span>
                  </button>
                  <div className="pt-1 border-t border-slate-100 mt-1">
                    <button
                      onClick={() => {
                        logout();
                        navigate('/login');
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Global Notifications */}
        {profileSuccess && (
          <div className="mx-6 sm:mx-8 mt-4">
            <Alert variant="success" onDismiss={() => setProfileSuccess('')}>
              {profileSuccess}
            </Alert>
          </div>
        )}
        {profileError && (
          <div className="mx-6 sm:mx-8 mt-4">
            <Alert variant="error" onDismiss={() => setProfileError('')}>
              {profileError}
            </Alert>
          </div>
        )}

        {/* Main Scrollable Body */}
        <main className="p-6 sm:p-8 space-y-6 flex-1">
          {/* Sub-Header: Back arrow + Page Title */}
          <div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => navigate(-1)}
                className="p-1 rounded-lg text-slate-700 hover:bg-slate-200 transition-colors"
                title="Go back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                User Profile
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 pl-7 sm:pl-8">
              Manage your personal information and view your activity
            </p>
          </div>

          {/* TWO-COLUMN GRID (Left = ~68%, Right = ~32%) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* ============================================================ */}
            {/* LEFT COLUMN: Hero Card, 4 Stat Cards, Recent Activities */}
            {/* ============================================================ */}
            <div className="lg:col-span-8 space-y-6">
              {/* 1. HERO USER PROFILE CARD */}
              <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] relative">
                <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
                  {/* Left: Avatar with Camera Badge */}
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
                    <div className="relative shrink-0">
                      <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-white shadow-md bg-blue-50">
                        {avatarUrl && !avatarLoadError ? (
                          <img
                            src={getResolvedAvatarUrl(avatarUrl)}
                            alt={displayName}
                            onError={() => setAvatarLoadError(true)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <DefaultAvatarSVG className="w-full h-full" />
                        )}
                      </div>

                      {/* Camera Badge Icon (Opens gallery/photo selector immediately) */}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingAvatar}
                        className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center border-2 border-white shadow hover:bg-blue-700 transition-colors disabled:opacity-50"
                        title="Select photo from gallery"
                      >
                        {isUploadingAvatar ? (
                          <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Camera className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {/* Middle: Details */}
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                          {displayName}
                        </h2>
                        <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-100">
                          {roleDisplay}
                        </span>
                      </div>

                      <div className="space-y-1 text-xs text-slate-500 pt-1">
                        <p className="flex items-center justify-center sm:justify-start gap-2">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span>{displayEmail}</span>
                        </p>
                        <p className="flex items-center justify-center sm:justify-start gap-2">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span>@{username}</span>
                        </p>
                        <p className="flex items-center justify-center sm:justify-start gap-2">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>Member since {formattedJoinDate}</span>
                        </p>
                      </div>

                      {/* Bio */}
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-2 max-w-xl">
                        {displayBio}
                      </p>

                      {/* Learning Interests */}
                      <div className="pt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <span className="text-xs font-semibold text-slate-700 mr-1">
                          Learning Interests:
                        </span>
                        {interestsList.map((interest, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-600 border border-blue-100"
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Top-Right: Edit Profile Button */}
                  <div className="shrink-0 self-center sm:self-start">
                    <button
                      type="button"
                      onClick={() => setShowEditProfileModal(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Profile</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. FOUR STAT CARDS */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {/* Card 1: Viva Sessions */}
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] flex flex-col justify-between">
                  <div>
                    <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                      {vivaStats.total_sessions}
                    </div>
                    <p className="text-xs font-semibold text-slate-700 mt-1">Viva Sessions</p>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-50">
                    <span>Completed</span>
                    <Link to="/history" className="text-blue-600 hover:text-blue-700">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Card 2: Interview Sessions */}
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] flex flex-col justify-between">
                  <div>
                    <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                      {interviewStats.total_sessions}
                    </div>
                    <p className="text-xs font-semibold text-slate-700 mt-1">Interview Sessions</p>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-50">
                    <span>Completed</span>
                    <Link to="/history" className="text-blue-600 hover:text-blue-700">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Card 3: AI Chat Conversations */}
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] flex flex-col justify-between">
                  <div>
                    <div className="w-8 h-8 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center mb-2">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                      {aiChatStats.count}
                    </div>
                    <p className="text-xs font-semibold text-slate-700 mt-1">AI Chat Conversations</p>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-50">
                    <span>Total</span>
                    <Link to="/assistant" className="text-blue-600 hover:text-blue-700">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Card 4: Average Score */}
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] flex flex-col justify-between">
                  <div>
                    <div className="w-8 h-8 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center mb-2">
                      <Star className="w-4 h-4 fill-sky-500 text-sky-500" />
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                      {quickStats.overall_average_score}%
                    </div>
                    <p className="text-xs font-semibold text-slate-700 mt-1">Average Score</p>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-50">
                    <span>Across all sessions</span>
                  </div>
                </div>
              </div>

              {/* 3. RECENT ACTIVITIES CARD WITH FILTER TABS */}
              <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]">
                {/* Header & Filter Pills */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-slate-700" />
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">
                      Recent Activities
                    </h3>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'viva', label: 'Viva' },
                      { id: 'interview', label: 'Interview' },
                      { id: 'chat', label: 'AI Chat' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setActivityFilter(tab.id);
                          setVisibleCount(8);
                        }}
                        className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all ${
                          activityFilter === tab.id
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'text-slate-500 hover:text-slate-800 border border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Timeline List with Connecting Line */}
                <div className="mt-5">
                  {displayedActivities.length === 0 ? (
                    <div className="text-center py-10 space-y-2">
                      <Clock className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="text-xs font-semibold text-slate-700">No matching activities</p>
                      <p className="text-[11px] text-slate-400">
                        Try selecting another filter or search term.
                      </p>
                    </div>
                  ) : (
                    <div className="relative pl-6 space-y-4 before:absolute before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
                      {displayedActivities.map((act) => {
                        const isViva = act.activity_type === 'viva';
                        const isInterview = act.activity_type === 'interview';
                        const isChat = act.activity_type === 'chat';

                        const iconBg = isViva
                          ? 'bg-blue-100 text-blue-600'
                          : isInterview
                          ? 'bg-indigo-100 text-indigo-600'
                          : 'bg-purple-100 text-purple-600';

                        const IconComponent = isViva ? User : isInterview ? Briefcase : MessageSquare;

                        return (
                          <div
                            key={act.id}
                            className="relative flex items-center justify-between gap-4 p-2.5 rounded-xl hover:bg-slate-50 transition-colors group"
                          >
                            {/* Connected Node Dot */}
                            <div
                              className={`absolute -left-6 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center border-2 border-white shadow-sm ${iconBg}`}
                            >
                              <IconComponent className="w-3.5 h-3.5" />
                            </div>

                            {/* Content */}
                            <div className="min-w-0 flex-1 pl-3">
                              <h4 className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                                {act.title}
                              </h4>
                              <p className="text-[11px] text-slate-500 truncate">
                                {act.subjectOrTopic}
                              </p>
                            </div>

                            {/* Date & Time */}
                            <div className="text-[11px] text-slate-400 hidden sm:block shrink-0">
                              {act.dateStr}
                            </div>

                            {/* Status Badge */}
                            <div className="shrink-0 flex items-center gap-3">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                                  act.status === 'completed'
                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                    : 'bg-amber-50 text-amber-600 border-amber-200'
                                }`}
                              >
                                {act.status === 'completed' ? 'Completed' : 'In Progress'}
                              </span>

                              {act.session_id ? (
                                <Link
                                  to={`/report/${act.session_id}`}
                                  className="text-slate-400 hover:text-blue-600"
                                  title="View report"
                                >
                                  <ChevronRight className="w-4 h-4" />
                                </Link>
                              ) : isChat ? (
                                <Link
                                  to="/assistant"
                                  className="text-slate-400 hover:text-blue-600"
                                  title="Open AI Chat"
                                >
                                  <ChevronRight className="w-4 h-4" />
                                </Link>
                              ) : (
                                <ChevronRight className="w-4 h-4 text-slate-300" />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Load More Button */}
                  {visibleCount < filteredActivities.length && (
                    <div className="text-center pt-4 mt-2">
                      <button
                        onClick={() => setVisibleCount((prev) => prev + 5)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-semibold shadow-sm transition-all"
                      >
                        <span>&darr; Load More</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ============================================================ */}
            {/* RIGHT COLUMN: Motivational Banner, Account Info, Quick Stats, Goals */}
            {/* ============================================================ */}
            <div className="lg:col-span-4 space-y-6">
              {/* 1. MOTIVATIONAL BANNER CARD */}
              <div className="bg-gradient-to-r from-blue-50/90 to-indigo-50/90 border border-blue-100 rounded-2xl p-5 flex items-center justify-between shadow-[0_2px_12px_-4px_rgba(0,0,0,0.03)]">
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug max-w-[140px]">
                    &ldquo;Small steps every day lead to big results.&rdquo;
                  </p>
                </div>
                <MotivationalDeskIllustration />
              </div>

              {/* 2. ACCOUNT INFORMATION CARD */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Shield className="w-4 h-4 text-slate-700" />
                  <h3 className="text-sm font-bold text-slate-900">Account Information</h3>
                </div>

                <div className="space-y-3.5 text-xs">
                  {/* Full Name */}
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <User className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 block font-medium">Full Name</span>
                      <span className="font-semibold text-slate-800 truncate block">
                        {displayName}
                      </span>
                    </div>
                  </div>

                  {/* Email Address */}
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Mail className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 block font-medium">
                        Email Address
                      </span>
                      <span className="font-semibold text-slate-800 truncate block">
                        {displayEmail}
                      </span>
                    </div>
                  </div>

                  {/* Username */}
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 block font-medium">Username</span>
                      <span className="font-semibold text-slate-800 truncate block">
                        {username}
                      </span>
                    </div>
                  </div>

                  {/* Role */}
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <User className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 block font-medium">Role</span>
                      <span className="font-semibold text-slate-800 truncate block">
                        {roleDisplay}
                      </span>
                    </div>
                  </div>

                  {/* Joined On */}
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Calendar className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 block font-medium">Joined On</span>
                      <span className="font-semibold text-slate-800 truncate block">
                        {formattedJoinDate}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. QUICK STATS CARD */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900">Quick Stats</h3>
                </div>

                <div className="space-y-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Camera className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-slate-600 font-medium">Total Viva Sessions</span>
                    </div>
                    <span className="font-bold text-slate-900">{vivaStats.total_sessions}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <Briefcase className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-slate-600 font-medium">Interview Sessions</span>
                    </div>
                    <span className="font-bold text-slate-900">{interviewStats.total_sessions}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center">
                        <MessageSquare className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-slate-600 font-medium">AI Chat Conversations</span>
                    </div>
                    <span className="font-bold text-slate-900">{aiChatStats.count}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      </div>
                      <span className="text-slate-600 font-medium">Average Score</span>
                    </div>
                    <span className="font-bold text-slate-900">
                      {quickStats.overall_average_score}%
                    </span>
                  </div>
                </div>
              </div>

              {/* 4. LEARNING GOALS CARD */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] space-y-3.5">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-blue-600" />
                    <h3 className="text-sm font-bold text-slate-900">Learning Goals</h3>
                  </div>
                  <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                    {goals.filter((g) => g.completed).length} / {goals.length}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  {goals.map((goal) => (
                    <div
                      key={goal.id}
                      onClick={() => handleToggleGoal(goal.id)}
                      className="flex items-start gap-2.5 cursor-pointer group"
                    >
                      <div
                        className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 border transition-colors ${
                          goal.completed
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-slate-300 group-hover:border-blue-500'
                        }`}
                      >
                        {goal.completed && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span
                        className={`text-xs leading-tight transition-colors ${
                          goal.completed ? 'text-slate-700' : 'text-slate-800'
                        }`}
                      >
                        {goal.title}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 text-right">
                  <button
                    onClick={() => setShowGoalsModal(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Goals</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* ============================================================ */}
      {/* MODAL 1: EDIT PROFILE */}
      {/* ============================================================ */}
      {showEditProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl border border-slate-100 space-y-5 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Edit Profile</h3>
              </div>
              <button
                onClick={() => setShowEditProfileModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Photo Gallery Selection Section */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Profile Photo
              </label>
              <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow bg-blue-50 shrink-0">
                  {avatarUrl && !avatarLoadError ? (
                    <img
                      src={getResolvedAvatarUrl(avatarUrl)}
                      alt="Avatar Preview"
                      onError={() => setAvatarLoadError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <DefaultAvatarSVG className="w-full h-full" />
                  )}
                </div>
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploadingAvatar}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
                    >
                      {isUploadingAvatar ? (
                        <>
                          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Camera className="w-3.5 h-3.5" />
                          <span>Select from Gallery</span>
                        </>
                      )}
                    </button>

                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={handleResetAvatar}
                        disabled={isUpdatingProfile}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-medium transition-colors"
                      >
                        Reset to Default
                      </button>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Select a photo from your gallery or files (PNG, JPG, WebP up to 10MB).
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Candidate Bio
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  maxLength={500}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
                <span className="text-[10px] text-slate-400 block text-right">
                  {bio.length} / 500
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Learning Interests (Comma separated)
                </label>
                <input
                  type="text"
                  value={learningInterests}
                  onChange={(e) => setLearningInterests(e.target.value)}
                  placeholder="Python, Web Development, Java, System Design, AI/ML"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Custom Image URL (Optional fallback)
                </label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => {
                    setAvatarUrl(e.target.value);
                    setAvatarLoadError(false);
                  }}
                  placeholder="https://example.com/avatar.jpg"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEditProfileModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingProfile}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
                >
                  {isUpdatingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 2: EDIT LEARNING GOALS */}
      {/* ============================================================ */}
      {showGoalsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl border border-slate-100 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Manage Learning Goals</h3>
              </div>
              <button
                onClick={() => setShowGoalsModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Add new goal form */}
            <form onSubmit={handleAddGoal} className="space-y-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              <span className="text-xs font-semibold text-slate-800 block">Add New Goal</span>
              {goalError && <p className="text-[11px] text-rose-500">{goalError}</p>}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newGoalTitle}
                  onChange={(e) => setNewGoalTitle(e.target.value)}
                  placeholder="e.g. Master System Design interview..."
                  className="flex-1 px-3 py-1.5 text-xs rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={isAddingGoal}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5 inline mr-1" />
                  Add
                </button>
              </div>
            </form>

            {/* Goals list with delete & toggle */}
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {goals.map((goal) => (
                <div
                  key={goal.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 transition-colors"
                >
                  <div
                    onClick={() => handleToggleGoal(goal.id)}
                    className="flex items-center gap-2.5 flex-1 cursor-pointer"
                  >
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border ${
                        goal.completed
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-slate-300'
                      }`}
                    >
                      {goal.completed && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span
                      className={`text-xs ${
                        goal.completed ? 'line-through text-slate-400' : 'text-slate-800 font-medium'
                      }`}
                    >
                      {goal.title}
                    </span>
                  </div>

                  <button
                    onClick={() => handleDeleteGoal(goal.id)}
                    className="text-slate-400 hover:text-rose-500 p-1 rounded"
                    title="Delete goal"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="text-right pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowGoalsModal(false)}
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-sm"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 3: SETTINGS & SECURITY */}
      {/* ============================================================ */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl border border-slate-100 space-y-5 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Settings &amp; Security</h3>
              </div>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Password Change Form */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
                <Lock className="w-4 h-4 text-blue-600" />
                <span>Change Password</span>
              </div>

              {passwordSuccess && <Alert variant="success">{passwordSuccess}</Alert>}
              {passwordError && <Alert variant="error">{passwordError}</Alert>}

              <form onSubmit={handleChangePassword} className="space-y-2.5">
                <input
                  type="password"
                  placeholder="Current Password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
                  required
                />
                <input
                  type="password"
                  placeholder="New Password (min 8 characters)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
                  required
                />
                <input
                  type="password"
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
                  required
                />
                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-sm"
                >
                  {isChangingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>

            {/* Simulation Preferences Form */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
                <Sliders className="w-4 h-4 text-emerald-600" />
                <span>Simulation Preferences</span>
              </div>

              {prefsSuccess && <Alert variant="success">{prefsSuccess}</Alert>}

              <form onSubmit={handleSavePreferences} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Default Simulation Mode
                  </label>
                  <select
                    value={defaultMode}
                    onChange={(e) => setDefaultMode(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 bg-white"
                  >
                    <option value="Academic Viva">Academic Viva</option>
                    <option value="Technical Interview">Technical Interview</option>
                    <option value="System Design">System Design</option>
                  </select>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-xs font-semibold text-slate-700">
                    Speech-to-Text Microphone
                  </span>
                  <input
                    type="checkbox"
                    checked={speechEnabled}
                    onChange={(e) => setSpeechEnabled(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                </div>

                <div className="text-right">
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-sm"
                  >
                    Save Preferences
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
