import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, ArrowRight, LogIn, Sparkles, Server, GraduationCap, ShieldCheck } from 'lucide-react';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import { Card, CardContent } from '../components/ui/Card';
import ServerConfigModal from '../components/ServerConfigModal';
import { getBackendBaseUrl } from '../api/baseUrl';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // Role selector: 'student' | 'teacher'
  const [activeRole, setActiveRole] = useState('student');

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showServerModal, setShowServerModal] = useState(false);
  const [currentServerUrl, setCurrentServerUrl] = useState('');

  useEffect(() => {
    setCurrentServerUrl(getBackendBaseUrl());
  }, [showServerModal]);

  // If user was redirected from a protected route, preserve redirect target
  const from = location.state?.from?.pathname || (activeRole === 'teacher' ? '/teacher/dashboard' : '/dashboard');

  const validate = () => {
    const errs = {};
    if (!formData.email.trim()) {
      errs.email = 'Email address is required.';
    }
    if (!formData.password) {
      errs.password = 'Password is required.';
    }
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const handleRoleSwitch = (newRole) => {
    setActiveRole(newRole);
    setServerError('');
    setErrors({});
  };

  const fillDemoAccount = () => {
    if (activeRole === 'student') {
      setFormData({
        email: 'testuser@viva.com',
        password: 'Password123!',
      });
    } else {
      setFormData({
        email: 'teacher@vivacoach.edu',
        password: 'Password123!',
      });
    }
    setErrors({});
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    const result = await login(formData.email.trim().toLowerCase(), formData.password, activeRole);
    setIsSubmitting(false);

    if (!result.success) {
      setServerError(result.error || 'Invalid email or password.');
      return;
    }

    // Role-based post-login destination
    const userRole = (result.user?.role || activeRole).toLowerCase();
    if (userRole === 'teacher') {
      navigate('/teacher/dashboard', { replace: true });
    } else {
      const targetPath = from.startsWith('/teacher') ? '/dashboard' : from;
      navigate(targetPath, { replace: true });
    }
  };

  const handleInstantTeacherLogin = async () => {
    setIsSubmitting(true);
    setServerError('');
    const result = await login('teacher@vivacoach.edu', 'Password123!', 'teacher');
    setIsSubmitting(false);
    if (result.success) {
      navigate('/teacher/dashboard', { replace: true });
    } else {
      setServerError(result.error || 'Failed to sign in as demo teacher account.');
    }
  };

  return (
    <div className="max-w-md mx-auto py-16 px-4 sm:px-6 animate-in fade-in duration-300">
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-6 sm:p-8">
          {/* Role Selection Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200 mb-6">
            <button
              type="button"
              onClick={() => handleRoleSwitch('student')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-semibold transition-colors ${
                activeRole === 'student'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Student</span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleSwitch('teacher')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-semibold transition-colors ${
                activeRole === 'teacher'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Educator</span>
            </button>
          </div>

          <div className="text-center mb-6">
            <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto mb-3">
              {activeRole === 'teacher' ? (
                <ShieldCheck className="w-5 h-5 text-blue-700" />
              ) : (
                <GraduationCap className="w-5 h-5 text-blue-700" />
              )}
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {activeRole === 'teacher' ? 'Educator Sign In' : 'Candidate Sign In'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {activeRole === 'teacher'
                ? 'Sign in with your educator credentials to manage students and assignments.'
                : 'Sign in to access oral assessments, practice sessions, and evaluation reports.'}
            </p>
          </div>

          {serverError && (
            <div className="mb-5 space-y-2">
              <Alert variant="error" onDismiss={() => setServerError('')}>
                {serverError}
              </Alert>
              {serverError.includes('switch to the Student Login') && (
                <div className="space-y-1 pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => handleRoleSwitch('student')}
                    className="w-full text-xs text-blue-700 hover:text-blue-800 font-medium underline block"
                  >
                    Click here to switch to Student Login
                  </button>
                  <Link
                    to={`/register-teacher?email=${encodeURIComponent(formData.email.trim())}`}
                    className="w-full text-xs text-blue-700 hover:text-blue-800 font-medium underline block"
                  >
                    Upgrade this account to Teacher with Invitation Code
                  </Link>
                </div>
              )}
              {serverError.includes('use the Teacher Login') && (
                <button
                  type="button"
                  onClick={() => handleRoleSwitch('teacher')}
                  className="w-full text-center text-xs text-blue-700 hover:text-blue-800 font-medium underline block"
                >
                  Click here to switch to Educator Login
                </button>
              )}
              {(serverError.toLowerCase().includes('fetch') || serverError.toLowerCase().includes('network')) && (
                <button
                  type="button"
                  onClick={() => setShowServerModal(true)}
                  className="w-full text-center text-xs text-blue-700 hover:text-blue-800 underline block"
                >
                  Configure or test backend server connection
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              id="email"
              name="email"
              type="email"
              label={activeRole === 'teacher' ? 'Teacher Email Address' : 'Email Address'}
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              placeholder={activeRole === 'teacher' ? 'educator@academy.edu' : 'student@example.com'}
              icon={Mail}
              required
            />

            <Input
              id="password"
              name="password"
              type="password"
              label="Password"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              placeholder="••••••••"
              icon={Lock}
              required
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                className="w-full"
                icon={ArrowRight}
                iconPosition="right"
              >
                {activeRole === 'teacher' ? 'Sign In as Educator' : 'Sign In'}
              </Button>
            </div>
          </form>

          {/* Quick Demo Access */}
          <div className="mt-5 pt-4 border-t border-slate-200 flex flex-col gap-2 items-center">
            {activeRole === 'teacher' && (
              <button
                type="button"
                onClick={handleInstantTeacherLogin}
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-semibold transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-blue-700" />
                <span>Demo Educator Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={fillDemoAccount}
              className="text-xs text-blue-700 hover:text-blue-800 font-medium transition-colors py-1"
            >
              Use {activeRole === 'teacher' ? 'educator' : 'candidate'} demo credentials
            </button>
          </div>

          <div className="mt-4 text-center text-xs text-slate-500">
            {activeRole === 'teacher' ? (
              <>
                Need an educator account?{' '}
                <Link to="/register-teacher" className="text-blue-700 hover:text-blue-800 font-semibold underline underline-offset-4 transition-colors">
                  Register as Educator
                </Link>
              </>
            ) : (
              <>
                Don't have an account?{' '}
                <Link to="/register" className="text-blue-700 hover:text-blue-800 font-semibold underline underline-offset-4 transition-colors">
                  Create account
                </Link>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Server Configuration Modal */}
      <ServerConfigModal
        isOpen={showServerModal}
        onClose={() => {
          setShowServerModal(false);
          setCurrentServerUrl(getBackendBaseUrl());
        }}
      />
    </div>
  );
}
