import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { User, Mail, Lock, ArrowRight, UserPlus, ShieldCheck } from "lucide-react";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminSecret, setAdminSecret] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await register({ name, email, password, adminSecret });
    } catch (error) {
      // Error handled in context
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4 shadow-2xl shadow-gray-200/50 rounded-[2.5rem] bg-white border border-gray-100 mt-10 relative overflow-hidden group">
      {/* Background Decorative Element */}
      <div className="absolute -top-24 -left-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors duration-700"></div>
      
      <div className="relative z-10">
        <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-8 rotate-[-3deg] shadow-inner shadow-primary/5">
          <UserPlus className="w-10 h-10 text-primary" />
        </div>
        
        <h2 className="text-4xl font-black mb-2 text-center text-gray-900 tracking-tight">Join Us today!</h2>
        <p className="text-center text-gray-500 font-medium mb-10 italic">Freshness is just a few clicks away.</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                className="input pl-12 py-4 bg-gray-50/50 border-gray-200 focus:bg-white"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Blinkit User"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                className="input pl-12 py-4 bg-gray-50/50 border-gray-200 focus:bg-white"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="email@example.com"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Create Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                className="input pl-12 py-4 bg-gray-50/50 border-gray-200 focus:bg-white"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Admin Secret (Optional)</label>
            <div className="relative">
              <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                className="input pl-12 py-4 bg-gray-50/50 border-gray-200 focus:bg-white border-dashed"
                value={adminSecret}
                onChange={(e) => setAdminSecret(e.target.value)}
                placeholder="Enter code for admin role"
              />
            </div>
          </div>
          
          <button 
            type="submit" 
            disabled={isLoading}
            className="btn-primary w-full py-5 rounded-2xl flex items-center justify-center gap-3 text-xl shadow-xl shadow-primary/20 active:scale-95 transition-all relative overflow-hidden"
          >
            {isLoading ? (
               <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight className="w-6 h-6" />
              </>
            )}
          </button>
        </form>
        
        <div className="mt-8 text-center bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
          <p className="text-sm text-gray-600 font-medium italic">
            Already a member? <Link to="/login" className="text-primary font-black underline decoration-2 underline-offset-4 hover:text-primary/80 transition-colors tracking-tight">Log In here</Link>
          </p>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-primary">
           <ShieldCheck className="w-4 h-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.2em]">100% Data Privacy</span>
        </div>
      </div>
    </div>
  );
};

export default Register;
