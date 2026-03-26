import React, { useState, useEffect } from "react";
import { fetchUserOrders, updateOrderStatus } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/common/Loader";
import { Package, Clock, CheckCircle, Truck, MapPin, ChevronDown, ChevronUp, XCircle, ShoppingBag } from "lucide-react";
import { toast } from "react-hot-toast";

const OrderTimeline = ({ status }) => {
  const steps = ["Pending", "Processing", "Shipped", "Delivered"];
  
  if (status === "Cancelled") {
    return (
      <div className="flex items-center gap-3 bg-red-50 text-red-600 p-4 rounded-2xl border border-red-100">
        <XCircle className="w-6 h-6" />
        <div>
          <p className="font-bold">Order Cancelled</p>
          <p className="text-xs">Your order has been safely cancelled.</p>
        </div>
      </div>
    );
  }

  const currentStepIdx = steps.indexOf(status) !== -1 ? steps.indexOf(status) : 0;

  return (
    <div className="py-4">
      <div className="flex items-center justify-between relative">
         <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 rounded-full z-0"></div>
         <div 
           className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-green-500 rounded-full z-0 transition-all duration-500"
           style={{ width: `${(currentStepIdx / (steps.length - 1)) * 100}%` }}
         ></div>

         {steps.map((step, idx) => {
           const isCompleted = idx <= currentStepIdx;
           const isActive = idx === currentStepIdx;
           return (
             <div key={step} className="relative z-10 flex flex-col items-center gap-2 bg-white px-2">
               <div className={`w-6 h-6 md:w-8 md:h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${isCompleted ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-gray-200 text-gray-300'}`}>
                 {isCompleted ? <CheckCircle className="w-4 h-4" /> : <div className="w-2 h-2 rounded-full bg-gray-200"></div>}
               </div>
               <span className={`text-[10px] md:text-xs font-bold uppercase tracking-wider ${isActive ? 'text-green-600' : isCompleted ? 'text-gray-800' : 'text-gray-400'}`}>
                 {step}
               </span>
             </div>
           );
         })}
      </div>
    </div>
  );
};

const OrderItem = ({ order, onCancel }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const date = new Date(order.createdAt).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
  });

  const handleCancel = async (e) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to cancel this order?")) {
      setCancelling(true);
      await onCancel(order.id);
      setCancelling(false);
    }
  };

  const canCancel = order.status === "Pending" || order.status === "Processing";

  return (
    <div className="card bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden mb-6">
      <div 
        className="p-5 md:p-6 cursor-pointer flex flex-col gap-5"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex flex-col gap-4">
           {/* Product Photos First */}
           <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
             {order.items.slice(0, 5).map((item, idx) => (
                <div key={idx} className="w-16 h-16 bg-gray-50 rounded-2xl p-2 border border-gray-100 shrink-0 shadow-sm">
                  <img 
                    src={item.productId?.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200"} 
                    alt={item.productId?.name} 
                    className="w-full h-full object-contain" 
                  />
                </div>
             ))}
             {order.items.length > 5 && (
                <div className="w-16 h-16 bg-gray-50 rounded-2xl border border-gray-100 shrink-0 flex items-center justify-center shadow-sm">
                  <span className="text-xs font-black text-gray-500">+{order.items.length - 5}</span>
                </div>
             )}
           </div>

           {/* Order ID and Date Below Photos */}
           <div className="flex justify-between items-end">
             <div>
               <h3 className="font-black text-gray-900 text-lg leading-tight uppercase tracking-tight">#{order.id.slice(-6)}</h3>
               <p className="text-xs font-bold text-gray-500 mt-0.5">{date}</p>
             </div>
             <div className="text-right">
               <span className="text-2xl font-black text-primary block leading-none tracking-tight">₹{order.totalAmount}</span>
               <span className="text-[10px] uppercase font-black tracking-widest text-gray-400 mt-1 block">{order.items.length} items</span>
             </div>
           </div>
        </div>

        <OrderTimeline status={order.status} />

        <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-2">
           <div className="flex gap-2">
             {canCancel && (
               <button 
                 onClick={handleCancel}
                 disabled={cancelling}
                 className="px-4 py-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-100 disabled:opacity-50"
               >
                 {cancelling ? "Cancelling..." : "Cancel Order"}
               </button>
             )}
           </div>
           <div className="flex items-center gap-1 text-xs font-bold text-primary hover:text-primary/80 transition-colors">
             {isOpen ? <>Hide Details <ChevronUp className="w-4 h-4"/></> : <>View Details <ChevronDown className="w-4 h-4"/></>}
           </div>
        </div>
      </div>

      {isOpen && (
        <div className="bg-gray-50/50 p-5 md:p-6 border-t border-gray-100 animate-in slide-in-from-top-2 duration-200">
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Items Summary</p>
          <div className="space-y-3 mb-6">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                 <div className="flex items-center gap-3">
                   <div className="w-12 h-12 bg-gray-50 rounded-lg p-1.5 border border-gray-100">
                     <img 
                      src={item.productId?.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200"} 
                      alt={item.productId?.name} 
                      className="w-full h-full object-contain" 
                    />
                   </div>
                   <div>
                     <p className="text-sm font-bold text-gray-800 line-clamp-1">{item.productId?.name || "Grocery Item"}</p>
                     <p className="text-xs text-gray-500 font-medium">{item.quantity} x ₹{item.price}</p>
                   </div>
                 </div>
                 <p className="font-black text-gray-900 text-sm">₹{item.price * item.quantity}</p>
              </div>
            ))}
          </div>

          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Delivery Info</p>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-start gap-3">
             <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
             <div>
               <p className="text-sm font-medium text-gray-700 leading-relaxed">{order.shippingAddress}</p>
               <p className="text-sm font-bold text-gray-900 mt-1">Phone: +91 {order.phone}</p>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await fetchUserOrders(user.id);
      setOrders(response.data.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (err) {
      toast.error("Failed to load your orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadOrders();
  }, [user]);

  const handleCancelOrder = async (orderId) => {
    try {
      await updateOrderStatus(orderId, "Cancelled");
      toast.success("Order cancelled successfully");
      loadOrders(); // Refresh to catch updated status 
    } catch (err) {
      toast.error("Failed to cancel order");
    }
  };

  if (loading) return <Loader fullPage />;

  return (
    <div className="max-w-3xl mx-auto pb-20 px-4">
      <div className="mb-8 mt-4">
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
          My Details <span className="bg-gray-100 text-gray-500 text-sm px-3 py-1 rounded-full">{orders.length}</span>
        </h1>
        <p className="text-gray-500 mt-1 font-medium">Track your recent orders and grocery history.</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20 card bg-white rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
            <Package className="w-10 h-10 text-gray-300" />
          </div>
          <h3 className="text-xl font-black text-gray-800 tracking-tight">No orders yet</h3>
          <p className="text-gray-500 font-medium mb-6">Your fresh groceries history will appear here.</p>
          <button onClick={() => window.location.href = "/"} className="btn-primary px-8 py-3 rounded-xl font-bold">Start Shopping</button>
        </div>
      ) : (
        <div className="">
          {orders.map((order) => (
            <OrderItem key={order.id} order={order} onCancel={handleCancelOrder} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
