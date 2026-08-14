import { useAuth } from '../hooks/useAuth';
import { User, Mail, Calendar } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-500 mt-1">Manage your account information.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
        <div className="px-6 pb-6">
          <div className="relative flex justify-between items-end -mt-12 mb-6">
            <div className="h-24 w-24 rounded-full border-4 border-white bg-white flex items-center justify-center overflow-hidden shadow-sm">
              <div className="h-full w-full bg-blue-100 text-blue-600 flex items-center justify-center text-4xl font-bold uppercase">
                {user?.name?.charAt(0)}
              </div>
            </div>
          </div>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-500 mb-2">
                  <User size={16} />
                  Full Name
                </label>
                <p className="text-gray-900 font-medium p-3 bg-gray-50 rounded-lg border border-gray-100">
                  {user?.name}
                </p>
              </div>
              
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-500 mb-2">
                  <Mail size={16} />
                  Email Address
                </label>
                <p className="text-gray-900 font-medium p-3 bg-gray-50 rounded-lg border border-gray-100">
                  {user?.email}
                </p>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-500 mb-2">
                  <Calendar size={16} />
                  Account ID
                </label>
                <p className="text-gray-900 font-medium p-3 bg-gray-50 rounded-lg border border-gray-100">
                  #{user?.id}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
