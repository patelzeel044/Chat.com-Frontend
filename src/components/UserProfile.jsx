import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateAvatar, updateUserDetails, getCurrentUser } from '../store/Slices/authSlice';
import Input2 from './Input2';
import Loader from './Loader';
import { Eye, EyeOff } from 'lucide-react';

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  
  const { 
    register, 
    handleSubmit, 
    watch,
    reset,
    formState: { errors } 
  } = useForm();
  
  const password = watch('password', '');
  const avatarFile = watch('avatar')?.[0];
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userData, loading } = useSelector((state) => state.auth);
  const user = userData;
  
  useEffect(() => {
    if (!user) {
      dispatch(getCurrentUser());
    } else {
      reset({
        fullName: user.fullName,
        username: user.username,
        email: user.email
      });
      setAvatarPreview(user.avatar?.url);
    }
  }, [user, reset, dispatch]);
  
  useEffect(() => {
    if (avatarFile) {
      const previewUrl = URL.createObjectURL(avatarFile);
      setAvatarPreview(previewUrl);
      
      // Update avatar immediately when new file is selected
      const formData = new FormData();
      formData.append("avatar", avatarFile);
      dispatch(updateAvatar(formData));
      
      return () => URL.revokeObjectURL(previewUrl);
    }
  }, [avatarFile, dispatch]);

  const onSubmit = async (data) => {
    const updateData = {
      fullName: data.fullName,
      username: data.username,
      email: data.email
    };
    
    await dispatch(updateUserDetails(updateData));
    setIsEditing(false);
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
          {/* Cover Image */}
          <div className="h-48 bg-gradient-to-r from-purple-900 to-indigo-800 relative">
            <div className="absolute -bottom-16 left-8">
              <div className="relative group">
                <div className="w-32 h-32 rounded-full border-4 border-gray-800 bg-gray-800 overflow-hidden">
                  {avatarPreview ? (
                    <img 
                      src={avatarPreview} 
                      alt="Avatar" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="bg-gray-700 w-full h-full flex items-center justify-center">
                      <span className="text-2xl text-gray-400 font-bold">
                        {user?.fullName?.charAt(0) || 'U'}
                      </span>
                    </div>
                  )}
                </div>
                
                {isEditing && (
                  <label 
                    className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <Input2
                      type="file"
                      accept="image/*"
                      {...register('avatar')}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>
          </div>
          
          <div className="pt-20 px-8 pb-8">
            <div className="flex justify-between items-start mb-8">
              <div className="w-full">
                <h1 className="text-3xl font-bold text-white mb-6">
                  {isEditing ? (
                    <Input2
                      placeholder="Full Name"
                      {...register('fullName', { required: 'Full name is required' })}
                      error={errors.fullName}
                    />
                  ) : (
                    user.fullName
                  )}
                </h1>
                
                <div className="space-y-4">
                  <div className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-3" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                    {isEditing ? (
                      <Input2
                        placeholder="Username"
                        {...register('username', { 
                          required: 'Username is required',
                          minLength: { 
                            value: 3, 
                            message: "Username must be at least 3 characters" 
                          }
                        })}
                        error={errors.username}
                      />
                    ) : (
                      <span className="text-gray-300">@{user.username}</span>
                    )}
                  </div>
                  
                  <div className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-3" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                      <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                    </svg>
                    {isEditing ? (
                      <Input2
                        placeholder="Email"
                        type="email"
                        {...register('email', { 
                          required: 'Email is required',
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: "Invalid email address"
                          }
                        })}
                        error={errors.email}
                      />
                    ) : (
                      <span className="text-gray-300">{user.email}</span>
                    )}
                  </div>
                </div>
              </div>
              
              <button
                onClick={() => {
                  if (isEditing) {
                    handleSubmit(onSubmit)();
                  } else {
                    setIsEditing(true);
                  }
                }}
                disabled={loading}
                className="flex items-center gap-2 bg-purple-700 hover:bg-purple-800 text-white px-5 py-3 rounded-xl transition-colors disabled:opacity-50"
              >
                {isEditing ? (
                  loading ? <Loader size={20} /> : 'Save Changes'
                ) : (
                  'Edit Profile'
                )}
              </button>
            </div>
            
            {isEditing && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-white mb-4">Change Password</h2>
                <div className="bg-gray-900 rounded-xl p-6">
                  <div className="space-y-4">
                    <div className="relative">
                      <Input2
                        label="Current Password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter current password"
                        {...register('currentPassword')}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute top-9 right-3 flex items-center text-gray-400 hover:text-gray-200 transition"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    
                    <div className="relative">
                      <Input2
                        label="New Password"
                        type={showConfirm ? 'text' : 'password'}
                        placeholder="Enter new password"
                        {...register('newPassword', {
                          pattern: {
                            value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$/,
                            message:
                              'Password must be 8-16 characters with uppercase, lowercase, number & special character'
                          }
                        })}
                        error={errors.newPassword}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((v) => !v)}
                        className="absolute top-9 right-3 flex items-center text-gray-400 hover:text-gray-200 transition"
                      >
                        {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    
                    <button className="w-full py-3 bg-purple-700 hover:bg-purple-800 rounded-xl text-white font-semibold transition mt-4">
                      Update Password
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            <div className="mt-8">
              <h2 className="text-xl font-semibold text-white mb-4">Account Information</h2>
              <div className="bg-gray-900 rounded-xl p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-purple-900 p-3 rounded-lg">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-white">Joined On</h3>
                      <p className="text-gray-400">
                        {new Date(user?.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="bg-indigo-900 p-3 rounded-lg">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-white">Status</h3>
                      <p className="text-gray-400">Active</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}