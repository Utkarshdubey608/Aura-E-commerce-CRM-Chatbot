import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, 
  Line, AreaChart, Area 
} from 'recharts';
import { 
  TrendingUp, Users, Clock, Filter, Calendar, 
  Database, ArrowUpRight, LayoutDashboard, HelpCircle
} from 'lucide-react';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

const Admin = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState('7d');
  const [error, setError] = useState(null);

  const fetchLeadsFromFirebase = async () => {
    try {
      setLoading(true);
      const { initializeApp } = await import('firebase/app');
      const { getDatabase, ref, onValue } = await import('firebase/database');
      
      const app = initializeApp(firebaseConfig);
      const database = getDatabase(app);
      const leadsRef = ref(database, 'leads');
      
      onValue(leadsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const leadsArray = [];
          
          Object.entries(data).forEach(([emailKey, userLeads]) => {
            const formattedEmail = emailKey.replace(/_/g, '@').replace('_com', '.com').replace('_in', '.in');
            
            if (Array.isArray(userLeads)) {
              userLeads.forEach((leadData) => {
                leadsArray.push({
                  email: formattedEmail, 
                  lead: leadData.lead || 'Unknown Product',
                  originalQuery: leadData.orignal_user_query || leadData.original_user_query || 'N/A',
                  category: leadData.category_searched_by_user || null,
                  timestamp: leadData.timestamp
                });
              });
            } else if (typeof userLeads === 'object') {
              Object.values(userLeads).forEach((leadData) => {
                if (leadData && typeof leadData === 'object') {
                  leadsArray.push({
                    email: formattedEmail,
                    lead: leadData.lead || 'Unknown Product',
                    originalQuery: leadData.orignal_user_query || leadData.original_user_query || 'N/A',
                    category: leadData.category_searched_by_user || null,
                    timestamp: leadData.timestamp
                  });
                }
              });
            }
          });
          setLeads(leadsArray);
        } else {
          setLeads([]);
        }
        setLoading(false);
      }, (error) => {
        setError(`Firebase read error: ${error.message}`);
        setLoading(false);
      });
    
    } catch (err) {
      setError(`Failed to connect to Firebase: ${err.message}`);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeadsFromFirebase();
  }, []);

  const getFilteredData = () => {
    const now = new Date();
    const filterDays = { '1d': 1, '7d': 7, '30d': 30, 'all': 365 };
    const cutoffDate = new Date(now.getTime() - (filterDays[timeFilter] * 24 * 60 * 60 * 1000));
    return leads.filter(lead => new Date(lead.timestamp) >= cutoffDate);
  };

  const filteredLeads = getFilteredData();
  
  const getCategoryData = () => {
    const categoryCounts = {};
    filteredLeads.forEach(lead => {
      if (lead.category) {
        categoryCounts[lead.category] = (categoryCounts[lead.category] || 0) + 1;
      }
    });
    
    return Object.entries(categoryCounts)
      .map(([category, count]) => ({ 
        category, 
        count,
        percentage: ((count / filteredLeads.length) * 100).toFixed(1)
      }))
      .sort((a, b) => b.count - a.count);
  };

  const getProductData = () => {
    const productCounts = {};
    filteredLeads.forEach(lead => {
      if (lead.lead) {
        productCounts[lead.lead] = (productCounts[lead.lead] || 0) + 1;
      }
    });
    
    return Object.entries(productCounts)
      .map(([product, count]) => ({ 
        product: product.length > 15 ? product.substring(0, 15) + '...' : product,
        fullProduct: product,
        count 
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  };

  const getTimeDistribution = () => {
    const hourCounts = new Array(24).fill(0);
    filteredLeads.forEach(lead => {
      const hour = new Date(lead.timestamp).getHours();
      hourCounts[hour]++;
    });
    
    return hourCounts.map((count, hour) => ({
      hour: hour < 10 ? `0${hour}:00` : `${hour}:00`,
      searches: count,
      period: hour < 6 ? 'Night' : hour < 12 ? 'Morning' : hour < 18 ? 'Afternoon' : 'Evening'
    }));
  };

  const getInterestOverTime = () => {
    const dailyData = {};
    const categories = ["Laptop", "Mobile", "TV", "Earphones", "HardDrive", "Watch"];
    
    filteredLeads.forEach(lead => {
      const date = new Date(lead.timestamp).toISOString().split('T')[0];
      if (!dailyData[date]) {
        dailyData[date] = { date };
        categories.forEach(cat => dailyData[date][cat] = 0);
      }
      if (lead.category && categories.includes(lead.category)) {
        dailyData[date][lead.category] = (dailyData[date][lead.category] || 0) + 1;
      }
    });
    
    return Object.values(dailyData).sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  const getUserInterestData = () => {
    const userInterests = {};
    
    filteredLeads.forEach(lead => {
      if (!userInterests[lead.email]) {
        userInterests[lead.email] = {
          email: lead.email,
          interests: [],
          categories: new Set(),
          totalSearches: 0,
          lastActivity: lead.timestamp
        };
      }
      
      userInterests[lead.email].interests.push({
        product: lead.lead,
        query: lead.originalQuery,
        category: lead.category,
        timestamp: lead.timestamp
      });
      
      if (lead.category) {
        userInterests[lead.email].categories.add(lead.category);
      }
      
      userInterests[lead.email].totalSearches++;
      if (new Date(lead.timestamp) > new Date(userInterests[lead.email].lastActivity)) {
        userInterests[lead.email].lastActivity = lead.timestamp;
      }
    });
    
    return Object.values(userInterests)
      .map(user => ({
        ...user,
        categories: Array.from(user.categories),
        topCategory: user.interests.reduce((acc, interest) => {
          if (!interest.category) return acc;
          acc[interest.category] = (acc[interest.category] || 0) + 1;
          return acc;
        }, {}),
      }))
      .map(user => ({
        ...user,
        primaryInterest: Object.keys(user.topCategory).length > 0 
          ? Object.entries(user.topCategory).sort((a, b) => b[1] - a[1])[0][0]
          : 'Mixed'
      }))
      .sort((a, b) => b.totalSearches - a.totalSearches);
  };

  const categoryData = getCategoryData();
  const productData = getProductData();
  const timeDistribution = getTimeDistribution();
  const interestOverTime = getInterestOverTime(); // FIXED HERE
  const recentLeads = [...filteredLeads].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 10);
  const userInterestData = getUserInterestData();

  const totalLeads = filteredLeads.length;
  const categoriesWithData = categoryData.length;
  const mostPopularCategory = categoryData[0]?.category || 'N/A';
  const avgLeadsPerDay = Math.round(totalLeads / (timeFilter === '1d' ? 1 : timeFilter === '7d' ? 7 : 30));

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const getCategoryBadgeClass = (category) => {
    const base = "px-2.5 py-1 rounded-md text-xs font-semibold tracking-wide inline-flex items-center backdrop-blur-sm";
    const types = {
      'Laptop': 'bg-indigo-50/80 text-indigo-700 border border-indigo-100/60',
      'Mobile': 'bg-emerald-50/80 text-emerald-700 border border-emerald-100/60',
      'TV': 'bg-violet-50/80 text-violet-700 border border-violet-100/60',
      'Earphones': 'bg-amber-50/80 text-amber-700 border border-amber-100/60',
      'HardDrive': 'bg-rose-50/80 text-rose-700 border border-rose-100/60',
      'Watch': 'bg-pink-50/80 text-pink-700 border border-pink-100/60'
    };
    return `${base} ${types[category] || 'bg-slate-100/80 text-slate-600 border border-slate-200/60'}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-tr from-slate-100 via-indigo-50/20 to-sky-50 flex flex-col items-center justify-center font-sans">
        <div className="bg-white/70 backdrop-blur-xl p-8 rounded-2xl shadow-xl border border-white/60 text-center max-w-sm w-full">
          <div className="w-12 h-12 rounded-xl bg-indigo-600/10 backdrop-blur-sm flex items-center justify-center mx-auto mb-4 text-indigo-600 animate-spin">
            <Database className="w-6 h-6" />
          </div>
          <h3 className="text-slate-900 font-semibold text-lg mb-1">Connecting Stream</h3>
          <p className="text-slate-500 text-sm">Synchronizing live operational metrics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-tr from-slate-100 via-indigo-50/20 to-sky-50 flex items-center justify-center p-4">
        <div className="bg-white/70 backdrop-blur-xl p-6 rounded-2xl shadow-xl border border-rose-100/50 text-center max-w-md w-full">
          <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center mx-auto mb-4 text-rose-600">
            <HelpCircle className="w-6 h-6" />
          </div>
          <p className="text-slate-900 font-medium mb-4">{error}</p>
          <button 
            onClick={fetchLeadsFromFirebase}
            className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 shadow-sm shadow-indigo-100 transition-all backdrop-blur-sm"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-100 via-indigo-50/10 to-sky-50/50 text-slate-800 font-sans antialiased p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Glassmorphic Navbar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-200/40">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-md shadow-indigo-100 backdrop-blur-sm">
                <LayoutDashboard className="w-5 h-5" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Analytics Hub</h1>
            </div>
            <p className="text-sm text-slate-500">Real-time intent-mapping engine & buyer routing data.</p>
          </div>
          
          <div className="flex items-center gap-3 self-start md:self-center">
            <div className="flex items-center gap-2 bg-white/60 backdrop-blur-md px-3 py-2 rounded-xl border border-white/60 shadow-sm">
              <Calendar className="w-4 h-4 text-indigo-600" />
              <select 
                value={timeFilter} 
                onChange={(e) => setTimeFilter(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="1d">Today</option>
                <option value="7d">Past 7 days</option>
                <option value="30d">Past 30 days</option>
                <option value="all">All Records</option>
              </select>
            </div>
          </div>
        </div>

        {/* Dynamic Glassmorphic Metric Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
          {[
            { label: 'Total Leads', val: totalLeads, icon: Users, color: 'text-indigo-600 bg-indigo-50/40 border-t-indigo-500' },
            { label: 'Active Channels', val: categoriesWithData, icon: Filter, color: 'text-emerald-600 bg-emerald-50/40 border-t-emerald-500' },
            { label: 'Top Segment', val: mostPopularCategory, icon: TrendingUp, color: 'text-violet-600 bg-violet-50/40 border-t-violet-500', isText: true },
            { label: 'Daily Momentum', val: avgLeadsPerDay, icon: Clock, color: 'text-amber-600 bg-amber-50/40 border-t-amber-500' },
            { label: 'Unique Users', val: userInterestData.length, icon: Users, color: 'text-rose-600 bg-rose-50/40 border-t-rose-500' }
          ].map((card, i) => (
            <div key={i} className={`bg-white/60 backdrop-blur-md rounded-2xl p-5 border-t-2 border-x border-b border-white/60 shadow-sm flex flex-col justify-between ${card.color.split(' ')[2]}`}>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{card.label}</span>
                <div className={`p-2 rounded-xl backdrop-blur-sm ${card.color.split(' ')[1]} ${card.color.split(' ')[0]}`}>
                  <card.icon className="w-4 h-4" />
                </div>
              </div>
              <div className={`font-bold tracking-tight text-slate-900 ${card.isText ? 'text-lg md:text-xl truncate' : 'text-2xl md:text-3xl'}`}>
                {card.val}
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Glassmorphic Data Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
          
          {/* Segment Mix */}
          <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold tracking-tight text-slate-900 text-lg">Category Saturation</h3>
              <span className="text-xs text-slate-400 font-medium">Distribution ratio</span>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="count"
                  >
                    {categoryData.map((e, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.85)', borderRadius: '16px', border: '1px solid rgba(226, 232, 240, 0.8)', backdropFilter: 'blur(8px)', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)' }}
                    formatter={(v) => [`${v} Intersections`, 'Volume']} 
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100/60">
              {categoryData.slice(0, 3).map((item, idx) => (
                <div key={idx} className="text-center">
                  <p className="text-[11px] font-medium text-slate-400 truncate">{item.category}</p>
                  <p className="text-sm font-bold text-slate-800">{item.percentage}%</p>
                </div>
              ))}
            </div>
          </div>

          {/* Core Velocity */}
          <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold tracking-tight text-slate-900 text-lg">High-Intent Products</h3>
              <span className="text-xs text-slate-400 font-medium">Conversion velocity</span>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productData} layout="vertical" margin={{ left: 10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis dataKey="product" type="category" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 12, fontWeight: 500 }} width={90} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.85)', borderRadius: '16px', border: '1px solid rgba(226, 232, 240, 0.8)', backdropFilter: 'blur(8px)' }}
                    formatter={(v, n, p) => [`${v} Requests`, p.payload.fullProduct]} 
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[0, 6, 6, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chronological Density */}
          <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6">
            <h3 className="font-bold tracking-tight text-slate-900 text-lg mb-6">Hourly Activity Wave</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeDistribution}>
                  <defs>
                    <linearGradient id="purpleWave" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} interval={3} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.85)', borderRadius: '16px', border: '1px solid rgba(226, 232, 240, 0.8)', backdropFilter: 'blur(8px)' }} />
                  <Area type="monotone" dataKey="searches" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#purpleWave)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sequential Lifecycle Trends */}
          <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6">
            <h3 className="font-bold tracking-tight text-slate-900 text-lg mb-6">Cross-Channel Progression</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={interestOverTime}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={(d) => d.split('-')[2]} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.85)', borderRadius: '16px', border: '1px solid rgba(226, 232, 240, 0.8)', backdropFilter: 'blur(8px)' }} />
                  {["Laptop", "Mobile", "TV", "Earphones"].map((cat, idx) => (
                    <Line key={cat} type="monotone" dataKey={cat} stroke={COLORS[idx]} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Inbound Intent Ledger */}
        <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100/60 flex items-center justify-between">
            <div>
              <h3 className="font-bold tracking-tight text-slate-900 text-lg">Inbound Intent Ledger</h3>
              <p className="text-xs text-slate-400 mt-0.5">Sequential downstream ingestion feed</p>
            </div>
            <div className="text-xs font-semibold text-indigo-600 bg-indigo-50/80 backdrop-blur-sm px-2.5 py-1 rounded-md border border-indigo-100/50 flex items-center gap-1">
              Live Feed <ArrowUpRight className="w-3 h-3" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/40 border-b border-slate-100/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="p-4">Account Identifier</th>
                  <th className="p-4">Target Node</th>
                  <th className="p-4">Raw Inbound Prompt</th>
                  <th className="p-4">Classification</th>
                  <th className="p-4 text-right">Ingest Window</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/60 text-xs">
                {recentLeads.map((lead, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/40 transition-colors">
                    <td className="p-4 font-semibold text-slate-900">{lead.email}</td>
                    <td className="p-4 text-slate-600 font-medium">{lead.lead}</td>
                    <td className="p-4 text-slate-400 max-w-xs truncate font-mono text-[11px]">{lead.originalQuery}</td>
                    <td className="p-4">
                      <span className={getCategoryBadgeClass(lead.category)}>
                        {lead.category || 'Unassigned'}
                      </span>
                    </td>
                    <td className="p-4 text-right text-slate-400 font-medium">
                      {new Date(lead.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Aggregated Consumer Interest Cohorts */}
        <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6">
          <h3 className="font-bold tracking-tight text-slate-900 text-lg mb-1">Target Account Aggregations</h3>
          <p className="text-xs text-slate-400 mb-6">Inbound session affinity mapped by unique identity keys</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {userInterestData.slice(0, 6).map((user) => (
              <div key={user.email} className="bg-slate-50/30 backdrop-blur-sm rounded-xl p-4 border border-slate-200/40 hover:border-slate-300/60 transition-all flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-indigo-50/80 text-indigo-600 font-bold text-xs flex items-center justify-center shrink-0 backdrop-blur-sm">
                        {user.email.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate" title={user.email}>{user.email}</p>
                        <p className="text-[10px] text-slate-400 font-medium">{user.totalSearches} interactions tracked</p>
                      </div>
                    </div>
                    <span className={getCategoryBadgeClass(user.primaryInterest)}>
                      {user.primaryInterest}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2">
                    <div className="space-y-1.5">
                      {user.interests.slice(0, 2).map((interest, idx) => (
                        <div key={idx} className="bg-white/70 backdrop-blur-sm p-2 rounded-lg border border-white/60 shadow-sm text-[11px]">
                          <p className="font-semibold text-slate-800 truncate">{interest.product}</p>
                          <p className="text-slate-400 truncate italic mt-0.5">"{interest.query}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/40 flex items-center justify-between text-[10px] font-medium text-slate-400">
                  <span>Last Vector Check</span>
                  <span className="text-slate-500">{new Date(user.lastActivity).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Admin;