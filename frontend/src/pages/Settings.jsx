import { useState, useEffect } from 'react';
import { Save, LogOut, Shield, Moon, Sun, Building, User } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

export default function Settings() {
  const { lang } = useOutletContext();
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState('light');
  const [userInfo, setUserInfo] = useState({
    name: 'Demo Admin',
    email: 'admin@textilehisab.com',
    companyName: 'TextileHisab ERP Solutions',
    address: 'Ring Road, Surat, Gujarat',
    gst: '24ABCDE1234F1Z5'
  });

  const t = {
    en: {
      title: 'Settings',
      userInfo: 'User Information',
      companyInfo: 'Company Information',
      name: 'Full Name',
      email: 'Email Address',
      company: 'Company Name',
      address: 'Business Address',
      gst: 'GST Number',
      save: 'Save Changes',
      saving: 'Saving...',
      logout: 'Logout',
      security: 'Security',
      updatePass: 'Update Password',
      theme: 'Theme Preference',
      light: 'Light',
      dark: 'Dark'
    },
    gu: {
      title: 'સેટિંગ્સ',
      userInfo: 'વપરાશકર્તા માહિતી',
      companyInfo: 'કંપનીની માહિતી',
      name: 'પૂરું નામ',
      email: 'ઈમેલ સરનામું',
      company: 'કંપનીનું નામ',
      address: 'વ્યવસાય સરનામું',
      gst: 'GST નંબર',
      save: 'ફેરફારો સાચવો',
      saving: 'સાચવી રહ્યું છે...',
      logout: 'લોગઆઉટ',
      security: 'સુરક્ષા',
      updatePass: 'પાસવર્ડ અપડેટ કરો',
      theme: 'થીમ પસંદગી',
      light: 'પ્રકાશ',
      dark: 'અંધારું'
    }
  };

  const currentT = t[lang] || t.en;

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await axios.put('http://localhost:5000/api/auth/profile', {
        name: userInfo.name,
        companyName: userInfo.companyName,
        address: userInfo.address,
        gst: userInfo.gst
      });
      setUserInfo(response.data.user);
      alert(lang === 'en' ? 'Settings saved successfully!' : 'સેટિંગ્સ સફળતાપૂર્વક સાચવવામાં આવી!');
    } catch (err) {
      alert('Error saving settings: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (confirm(lang === 'en' ? 'Are you sure you want to logout?' : 'શું તમે ખરેખર લોગઆઉટ કરવા માંગો છો?')) {
      localStorage.removeItem('token');
      window.location.href = '/';
    }
  };

  return (
    <div className="max-w-4xl space-y-8 pb-20">
      <h1 className="text-3xl font-bold text-gray-800">{currentT.title}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* User Stats */}
        <section className="card-glass p-6 space-y-6">
           <div className="flex items-center gap-4 border-b border-gray-100 pb-4">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-xl">
                 {userInfo.name.charAt(0)}
              </div>
              <div>
                 <h2 className="text-xl font-bold text-gray-800">{currentT.userInfo}</h2>
                 <p className="text-sm text-gray-500">Manage your personal profile</p>
              </div>
           </div>
           
           <div className="space-y-4">
              <div className="space-y-1">
                 <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">{currentT.name}</label>
                 <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <User className="w-4 h-4 text-gray-400"/>
                    <input 
                      type="text" 
                      value={userInfo.name} 
                      onChange={(e) => setUserInfo({...userInfo, name: e.target.value})}
                      className="bg-transparent border-none focus:ring-0 w-full text-gray-700 font-medium"
                    />
                 </div>
              </div>

              <div className="space-y-1">
                 <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">{currentT.email}</label>
                 <div className="flex items-center gap-2 bg-gray-100 p-3 rounded-xl border border-gray-200 opacity-60 cursor-not-allowed">
                    <User className="w-4 h-4 text-gray-400"/>
                    <input 
                      type="email" 
                      disabled
                      value={userInfo.email} 
                      className="bg-transparent border-none focus:ring-0 w-full text-gray-500 font-medium"
                    />
                 </div>
              </div>
           </div>
        </section>

        {/* Company Settings */}
        <section className="card-glass p-6 space-y-6">
           <div className="flex items-center gap-4 border-b border-gray-100 pb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-bold text-xl">
                 <Building className="w-6 h-6"/>
              </div>
              <div>
                 <h2 className="text-xl font-bold text-gray-800">{currentT.companyInfo}</h2>
                 <p className="text-sm text-gray-500">Business details for challans</p>
              </div>
           </div>

           <div className="space-y-4">
              <div className="space-y-1">
                 <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">{currentT.company}</label>
                 <input 
                    type="text" 
                    value={userInfo.companyName} 
                    onChange={(e) => setUserInfo({...userInfo, companyName: e.target.value})}
                    className="input-field py-2.5"
                 />
              </div>

              <div className="space-y-1">
                 <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">{currentT.gst}</label>
                 <input 
                    type="text" 
                    value={userInfo.gst} 
                    onChange={(e) => setUserInfo({...userInfo, gst: e.target.value})}
                    className="input-field py-2.5"
                 />
              </div>

              <div className="space-y-1">
                 <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">{currentT.address}</label>
                 <textarea 
                    rows="2"
                    value={userInfo.address} 
                    onChange={(e) => setUserInfo({...userInfo, address: e.target.value})}
                    className="input-field py-2.5"
                 />
              </div>
           </div>
        </section>

        {/* App Preferences */}
        <section className="card-glass p-6 md:col-span-2 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               <div className="space-y-4">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2 tracking-tight uppercase text-xs text-gray-400">
                    {currentT.theme}
                  </h3>
                  <div className="flex bg-gray-100 p-1 rounded-xl w-fit">
                     <button 
                       onClick={() => setTheme('light')}
                       className={`px-6 py-2 rounded-lg font-bold transition flex items-center gap-2 ${theme === 'light' ? 'bg-white shadow-sm text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
                     >
                       <Sun className="w-4 h-4"/> {currentT.light}
                     </button>
                     <button 
                       onClick={() => setTheme('dark')}
                       className={`px-6 py-2 rounded-lg font-bold transition flex items-center gap-2 ${theme === 'dark' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                     >
                       <Moon className="w-4 h-4"/> {currentT.dark}
                     </button>
                  </div>
               </div>

               <div className="space-y-4">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2 tracking-tight uppercase text-xs text-gray-400">
                    {currentT.security}
                  </h3>
                  <button className="w-full px-6 py-3 bg-white border border-gray-200 rounded-xl font-bold text-gray-700 hover:bg-gray-50 transition flex items-center justify-center gap-3">
                     <Shield className="w-5 h-5 text-green-500"/> {currentT.updatePass}
                  </button>
               </div>

               <div className="space-y-4">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2 tracking-tight uppercase text-xs text-gray-400">
                    Session
                  </h3>
                  <button onClick={handleLogout} className="w-full px-6 py-3 bg-red-50 border border-red-100 rounded-xl font-bold text-red-600 hover:bg-red-100 transition flex items-center justify-center gap-3">
                     <LogOut className="w-5 h-5"/> {currentT.logout}
                  </button>
               </div>
            </div>

            <div className="pt-6 border-t border-gray-100 flex justify-end">
               <button 
                 onClick={handleSave} 
                 disabled={loading}
                 className="btn-primary px-12 py-3 flex items-center gap-3 shadow-lg shadow-primary-100"
               >
                 <Save className="w-5 h-5"/> 
                 <span>{loading ? currentT.saving : currentT.save}</span>
               </button>
            </div>
        </section>
      </div>
    </div>
  );
}
