import React from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import AdminProducts from "./AdminProducts";
import AdminOrders from "./AdminOrders";
import { LayoutDashboard, ShoppingBag, ClipboardList, ArrowLeft, ArrowRight, BarChart3, TrendingUp, Users } from "lucide-react";

const AdminDashboard = () => {
  const location = useLocation();
  const isBaseRoute = location.pathname === "/admin" || location.pathname === "/admin/";

  return (
    <div className="flex flex-col lg:flex-row gap-8 pb-20">
      {/* Sidebar */}
      <aside className="w-full lg:w-72 shrink-0">
        <div className="card bg-white p-6 rounded-[2rem] border-2 border-gray-100 shadow-xl shadow-gray-200/50 sticky top-28">
           <div className="flex items-center gap-3 mb-8 px-2">
             <div className="bg-primary p-2 rounded-xl text-white shadow-lg shadow-primary/20"><LayoutDashboard className="w-6 h-6" /></div>
             <h2 className="text-xl font-black text-gray-900 tracking-tight italic">Admin Hub</h2>
           </div>

           <nav className="space-y-2">
             <Link 
              to="/admin" 
              className={`flex items-center gap-3 p-4 rounded-2xl font-black transition-all group ${isBaseRoute ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-gray-500 hover:bg-gray-50 hover:text-primary"}`}
            >
               <BarChart3 className="w-5 h-5 group-hover:scale-110 transition-transform" />
               <span className="uppercase tracking-widest text-[10px]">Overview</span>
             </Link>
             <Link 
              to="/admin/products" 
              className={`flex items-center gap-3 p-4 rounded-2xl font-black transition-all group ${location.pathname.includes("/products") ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-gray-500 hover:bg-gray-50 hover:text-primary"}`}
            >
               <ShoppingBag className="w-5 h-5 group-hover:scale-110 transition-transform" />
               <span className="uppercase tracking-widest text-[10px]">Inventory Mgmt</span>
             </Link>
             <Link 
              to="/admin/orders" 
              className={`flex items-center gap-3 p-4 rounded-2xl font-black transition-all group ${location.pathname.includes("/orders") ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-gray-500 hover:bg-gray-50 hover:text-primary"}`}
            >
               <ClipboardList className="w-5 h-5 group-hover:scale-110 transition-transform" />
               <span className="uppercase tracking-widest text-[10px]">Order Fulfilment</span>
             </Link>
           </nav>

           <div className="mt-8 pt-8 border-t border-gray-100 px-2 space-y-4">
              <Link to="/" className="flex items-center gap-2 text-xs font-black text-gray-400 hover:text-primary uppercase tracking-widest group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Return to Store
              </Link>
           </div>
        </div>
      </aside>
      
      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <Routes>
          <Route index element={
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid md:grid-cols-3 gap-6">
                 <div className="card p-8 bg-gradient-to-br from-primary to-green-600 rounded-[2.5rem] border-none shadow-2xl shadow-primary/20">
                   <TrendingUp className="w-8 h-8 text-white/50 mb-4" />
                   <p className="text-white/70 text-xs font-black uppercase tracking-widest italic">Daily Sales</p>
                   <h3 className="text-4xl font-black text-white tracking-tighter">₹48,290</h3>
                 </div>
                 <div className="card p-8 bg-white rounded-[2.5rem] border-2 border-gray-100 shadow-xl shadow-gray-200/50">
                    <ShoppingBag className="w-8 h-8 text-primary opacity-20 mb-4" />
                    <p className="text-gray-400 text-xs font-black uppercase tracking-widest italic">Active Orders</p>
                    <h3 className="text-4xl font-black text-gray-900 tracking-tighter">128</h3>
                 </div>
                 <div className="card p-8 bg-white rounded-[2.5rem] border-2 border-gray-100 shadow-xl shadow-gray-200/50">
                    <Users className="w-8 h-8 text-secondary opacity-20 mb-4" />
                    <p className="text-gray-400 text-xs font-black uppercase tracking-widest italic">Total Users</p>
                    <h3 className="text-4xl font-black text-gray-900 tracking-tighter">1,042</h3>
                 </div>
              </div>

              <div className="card bg-white p-10 rounded-[3rem] border-2 border-gray-100 text-center space-y-4">
                 <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100 shadow-inner">
                   <LayoutDashboard className="w-10 h-10 text-gray-300" />
                 </div>
                 <h3 className="text-2xl font-black text-gray-900 tracking-tight italic uppercase">System Status: Operational</h3>
                 <p className="text-gray-500 font-medium italic max-w-lg mx-auto">Welcome back, Administrator. The system is performing at optimal speeds. You have 4 pending reviews and 12 inventory updates remaining for today.</p>
                 <div className="pt-4">
                   <Link to="/admin/products" className="btn-primary px-8 py-3 rounded-2xl font-black uppercase tracking-tight shadow-lg shadow-primary/20 inline-flex items-center gap-2 group">
                      Review Stock
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                   </Link>
                 </div>
              </div>
            </div>
          } />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
        </Routes>
      </main>
    </div>
  );
};

export default AdminDashboard;
