import { NavLink, Outlet } from 'react-router-dom';
import { Home, FileText, ShoppingCart, Users, User, Settings, BarChart3 } from 'lucide-react';
import { useState } from 'react';

export default function Layout() {
  const [lang, setLang] = useState('en');

  const navItems = [
    { name: lang === 'en' ? 'Dashboard' : 'ડેશબોર્ડ', path: '/', icon: Home },
    { name: lang === 'en' ? 'Party' : 'પાર્ટી', path: '/party', icon: User },
    { name: lang === 'en' ? 'Challans' : 'ચલણ', path: '/challans', icon: FileText },
    { name: lang === 'en' ? 'Dealer Items' : 'ડીલર વસ્તુઓ', path: '/purchases', icon: ShoppingCart },
    { name: lang === 'en' ? 'Employees' : 'કર્મચારીઓ', path: '/employees', icon: Users },
    { name: lang === 'en' ? 'Reports' : 'રિપોર્ટ', path: '/reports', icon: BarChart3 },
    { name: lang === 'en' ? 'Settings' : 'સેટિંગ્સ', path: '/settings', icon: Settings },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/';
  };

  return (
    <div className="flex h-screen bg-bgDefault overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-xl flex flex-col justify-between hidden md:flex z-10 relative">
        <div>
          <div className="p-6">
            <h1 className="text-2xl font-bold text-primary-600 tracking-tight">TextileHisab</h1>
            <p className="text-sm text-gray-500 mt-1">ERP System</p>
          </div>
          <nav className="mt-6 px-4 space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                    isActive ? 'bg-primary-50 text-primary-600 font-semibold shadow-sm' : 'text-gray-600 hover:bg-gray-50'
                  }`
                }
              >
                <item.icon className="w-6 h-6" />
                <span className="text-lg">{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="p-4 border-t">
           <button 
             onClick={() => setLang(lang === 'en' ? 'gu' : 'en')}
             className="w-full flex items-center justify-center space-x-2 py-2 mb-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 font-medium transition"
           >
             <Settings className="w-5 h-5"/>
             <span>{lang === 'en' ? 'ગુજરાતી માં બદલો' : 'Switch to English'}</span>
           </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto bg-gray-50/50 relative">
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-10 border-b border-gray-200 px-8 py-4 flex items-center justify-between shadow-sm">
           <h2 className="text-xl font-semibold text-gray-800">Welcome back, Boss!</h2>
           <div className="flex items-center gap-4 group relative">
              <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold cursor-pointer">
                B
              </div>
              <div className="absolute top-10 right-0 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-xl py-2 hidden group-hover:block transition z-50">
                 <div className="px-4 py-2 border-b border-gray-100 text-sm">
                   <p className="font-bold text-gray-800">Demo Admin</p>
                 </div>
                 <button onClick={() => window.location.href='/settings'} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Profile Edit</button>
                 <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-bold">Logout</button>
              </div>
           </div>
        </header>
        <main className="p-8">
          <Outlet context={{ lang }} />
        </main>
      </div>
    </div>
  );
}
