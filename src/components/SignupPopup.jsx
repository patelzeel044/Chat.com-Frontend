import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Input2 from './Input2';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createAccount, userLogin } from '../store/Slices/authSlice';
import { Eye, EyeOff } from 'lucide-react';

export default function SignupPopup() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);

  const password = watch('password', '');
  const avatarFile = watch('avatar')?.[0];

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const loading = useSelector((state) => state.auth?.loading);

  // Update preview when avatar file changes
  useEffect(() => {
    if (avatarFile) {
      const previewUrl = URL.createObjectURL(avatarFile);
      setAvatarPreview(previewUrl);

      return () => URL.revokeObjectURL(previewUrl); 
    }
  }, [avatarFile]);

  const onSubmit = async (data) => {
    const response = await dispatch(createAccount(data));
    
    if (response?.payload?.success) {
      const username = data.username;
      const password = data.password;

      const loginResult = await dispatch(userLogin({ username, password }));

      if (loginResult?.type === 'login/fulfilled') {
        navigate('/');
      } else {
        navigate('/login');
      }
    }
  };

   return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="relative w-full max-w-md bg-gray-900 rounded-2xl p-6 space-y-6">
        <h1 className="text-3xl font-bold text-white mb-4">
          Join Chat.<span className="text-blue-500">com</span>
        </h1>

        {/* Avatar Upload */}
        <div className="flex justify-center">
          <label className="relative w-24 h-24 rounded-full bg-gray-800 border-2 border-dashed border-gray-600 flex items-center justify-center text-gray-400 cursor-pointer hover:border-blue-400 transition">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="Avatar Preview"
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <span className="text-4xl font-light">+</span>
            )}
            <input
              type="file"
              accept="image/*"
              {...register('avatar', { required: 'Avatar is required' })}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </label>
        </div>
        {errors.avatar && (
          <p className="text-red-500 text-sm text-center">{errors.avatar.message}</p>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input2
            label="Full Name"
            placeholder="Your full name"
            {...register('fullName', { required: 'Full Name is required' })}
            error={errors.fullName}
          />

          <Input2
            label="Username"
            placeholder="Choose a username"
            {...register('username', { required: 'Username is required' })}
            error={errors.username}
          />

          <Input2
            label="Email"
            type="email"
            placeholder="you@example.com"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Enter a valid email'
              }
            })}
            error={errors.email}
          />

          {/* Password */}
          <div className="relative">
            <Input2
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a password"
              {...register('password', {
                required: 'Password is required',
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$/,
                  message:
                    'Password must be 8-16 characters with uppercase, lowercase, number & special character'
                }
              })}
              error={errors.password}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-3 mt-3 flex items-center text-gray-400 hover:text-gray-200 transition"
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </button>
          </div>

          {/* Confirm Password */}
          <div className="relative">
            <Input2
              label="Confirm Password"
              type={showConfirm ? 'text' : 'password'}
              placeholder="Repeat your password"
              {...register('confirmPassword', {
                required: 'Confirm password is required',
                validate: (value) =>
                  value === password || 'Passwords do not match'
              })}
              error={errors.confirmPassword}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute inset-y-0 right-3 mt-3 flex items-center text-gray-400 hover:text-gray-200 transition"
            >
              {showConfirm ? <EyeOff /> : <Eye />}
            </button>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold transition"
          >
            {loading ? 'Signing up...' : 'Sign up'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400 space-y-2">
          <p>
            Already have an account?{' '}
            <a href="/login" className="text-white font-semibold hover:underline">
              Log in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
