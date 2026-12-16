import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, KeyRound, CheckCircle, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import { Card, CardContent } from '../components/ui/Card';
import { registerTeacher } from '../api/auth';

export default function TeacherRegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const queryParams = new URLSearchParams(location.search);
  const prefilledEmail = queryParams.get('email') || '';

  const [formData, setFormData] = useState({
    name: '',
    email: prefilledEmail,
    password: '',
    confirmPassword: '',
    invitationCode: 'TEACH-COACH-2026',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) {
      errs.name = 'Full name is required.';
    } else if (formData.name.trim().length < 2) {
      errs.name = 'Name must be at least 2 characters.';
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errs.email = 'Educational email address is required.';
    } else if (!emailPattern.test(formData.email.trim())) {
      errs.email = 'Please provide a valid email address.';
    }

    if (!formData.password) {
      errs.password = 'Password is required.';
    } else if (formData.password.length < 8) {
      errs.password = 'Password must be at least 8 characters long.';
    }

    if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    if (!formData.invitationCode.trim()) {
      errs.invitationCode = 'Teacher invitation code is required.';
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

  const fillDemoInviteCode = () => {
    setFormData((prev) => ({
      ...prev,
      invitationCode: 'TEACH-COACH-2026',
    }));
    if (errors.invitationCode) {
      setErrors((prev) => ({ ...prev, invitationCode: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    const result = await registerTeacher({
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      invitation_code: formData.invitationCode.trim(),
    });

    if (!result.success) {
      setIsSubmitting(false);
      setServerError(result.error || 'Teacher registration failed. Please verify your invitation code.');
      return;
    }

    setSuccessMessage('Teacher account created successfully! Signing in to Teacher Portal...');

    // Automatically authenticate the new teacher
    const loginResult = await login(
      formData.email.trim().toLowerCase(),
      formData.password,
      'teacher'
    );
    setIsSubmitting(false);

    if (loginResult.success) {
      setTimeout(() => {
        navigate('/teacher/dashboard', { replace: true });
      }, 1000);
    } else {
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4 sm:px-6 animate-in fade-in duration-300">
      <Card className="backdrop-blur-sm border-slate-800">
        <CardContent className="p-6 sm:p-8">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-indigo-500/25">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Teacher Account Registration</h1>
            <p className="text-xs text-slate-400 mt-1">
              Authorized educators can monitor student performance, assign viva tasks, and review test reports.
            </p>
          </div>

          {/* Authorization Notice */}
          <div className="mb-5 p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-xs text-indigo-300 flex items-start gap-2.5">
            <KeyRound className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-indigo-200">Authorized Registration Only</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Teacher registration requires a verified authorization code.{' '}
                <button
                  type="button"
                  onClick={fillDemoInviteCode}
                  className="text-indigo-400 hover:text-indigo-300 underline font-medium"
                >
                  Use default institutional code
                </button>
              </p>
            </div>
          </div>

          {serverError && (
            <div className="mb-5">
              <Alert variant="error" onDismiss={() => setServerError('')}>
                {serverError}
              </Alert>
            </div>
          )}

          {successMessage && (
            <div className="mb-5">
              <Alert variant="success">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{successMessage}</span>
                </div>
              </Alert>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              id="name"
              name="name"
              type="text"
              label="Full Name & Title"
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
              placeholder="e.g. Prof. Alan Turing"
              icon={User}
              required
            />

            <Input
              id="email"
              name="email"
              type="email"
              label="Educational / Official Email"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              placeholder="educator@university.edu"
              icon={Mail}
              required
            />

            <Input
              id="invitationCode"
              name="invitationCode"
              type="text"
              label="Teacher Invitation Code"
              value={formData.invitationCode}
              onChange={handleChange}
              error={errors.invitationCode}
              placeholder="e.g. TEACH-COACH-2026"
              icon={KeyRound}
              required
            />

            <Input
              id="password"
              name="password"
              type="password"
              label="Create Password"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              placeholder="••••••••"
              icon={Lock}
              helperText="Minimum 8 characters"
              required
            />

            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              label="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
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
                className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500"
                icon={ArrowRight}
                iconPosition="right"
              >
                Register as Authorized Teacher
              </Button>
            </div>
          </form>

          <div className="mt-5 text-center text-xs text-slate-400">
            Already have a teacher or student account?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
              Sign in here
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
