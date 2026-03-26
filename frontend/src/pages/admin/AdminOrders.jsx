import React, { useState, useEffect } from "react";
import { fetchAllOrders, updateOrderStatus } from "../../services/api";
import { ShoppingBag, Clock, CheckCircle, Truck, ArrowRight, User, MapPin } from "lucide-react";
import { toast } from "react-hot-toast";
import Loader from "../../components/common/Loader";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await fetchAllOrders();
      setOrders(response.data.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (err) {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await updateOrderStatus(id, status);
      toast.success(`Status updated to ${status}`);
      loadOrders();
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  if (loading && orders.length === 0) return <Loader />;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm shadow-gray-200/50">
        <h2 className="text-2xl font-black text-gray-900 tracking-tight italic">Global Order Log</h2>
        <p className="text-sm font-bold text-gray-500 italic uppercase tracking-wider">Monitor and fulfill customer requests</p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="card bg-white rounded-3xl border-2 border-gray-100 overflow-hidden hover:border-primary/20 transition-all">
            <div className="p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                 <div className="bg-gray-100 p-4 rounded-2xl text-gray-400 shadow-inner">
                   <ShoppingBag className="w-6 h-6" />
                 </div>
                 <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic">Order #{order.id.slice(-8)}</span>
                      <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                      <span className="text-xs font-bold text-gray-500 italic">{new Date(order.createdAt).toLocaleString()}</span>
                    </div>
                    <h3 className="text-lg font-black text-gray-900 leading-none flex items-center gap-2">
                       <User className="w-4 h-4 text-primary" />
                       {order.userId?.name || "Anonymous User"}
                    </h3>
                 </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 lg:gap-8 flex-1 lg:justify-end">
                 <div className="flex flex-col items-center sm:items-end">
                   <span className="text-xl font-black text-primary tracking-tight">₹{order.totalAmount}</span>
                   <span className="text-xs font-bold text-gray-400 italic">{order.items.length} products</span>
                 </div>
                 
                 <div className="flex flex-wrap justify-center gap-2">
                    {["Pending", "Processing", "Shipped", "Delivered", "Cancelled"].map((status) => (
                      <button
                        key={status}
                        onClick={() => handleStatusUpdate(order.id, status)}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border ${
                          order.status === status
                            ? "bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-105"
                            : "bg-gray-50 text-gray-400 border-gray-100 hover:border-primary/30 hover:text-primary"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                 </div>
              </div>
            </div>

            <div className="bg-gray-50/50 px-6 py-4 border-t border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
               <div className="flex items-center gap-2 text-xs font-bold text-gray-500 italic">
                 <MapPin className="w-4 h-4 text-primary" />
                 <span className="truncate max-w-md">{order.shippingAddress}</span>
               </div>
               <div className="flex -space-x-3 overflow-hidden">
                 {order.items.slice(0, 3).map((item, i) => (
                   <div key={i} className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-white p-1 border border-gray-100">
                     <img src={item.productId?.image} alt="" className="h-full w-full object-contain" />
                   </div>
                 ))}
                 {order.items.length > 3 && (
                   <div className="flex items-center justify-center h-8 w-8 rounded-full ring-2 ring-white bg-gray-200 text-[10px] font-black text-gray-600">
                     +{order.items.length - 3}
                   </div>
                 )}
               </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminOrders;
