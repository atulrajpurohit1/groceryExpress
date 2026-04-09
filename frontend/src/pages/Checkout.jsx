import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { placeOrder } from "../services/api";
import { toast } from "react-hot-toast";
import { MapPin, CreditCard, ShoppingBag, ArrowRight, ShieldCheck, Truck } from "lucide-react";

const Checkout = () => {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    phone: "",
  });

  const buyNowItem = location.state?.buyNowItem;
  const checkoutItems = buyNowItem ? [buyNowItem] : cartItems;
  const checkoutTotal = buyNowItem ? buyNowItem.product.price * buyNowItem.quantity : cartTotal;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (checkoutItems.length === 0) return toast.error("Nothing to checkout");

    try {
      setLoading(true);
      const orderData = {
        userId: user.id,
        items: checkoutItems.map((item) => ({
          productId: item.product.id,
          name: item.product.name, // Added missing required field
          quantity: item.quantity,
          price: item.product.price,
        })),
        totalAmount: checkoutTotal,
        shippingAddress: {
          street: address.street,
          city: address.city,
          state: address.state,
          zipCode: address.zipCode,
        },
        paymentDetails: {
          method: paymentMethod,
          status: paymentMethod === "COD" ? "Pending" : "Completed"
        },
        phone: address.phone,
      };

      await placeOrder(orderData);
      toast.success("Order placed successfully!");
      if (!buyNowItem) {
        clearCart();
      }
      navigate("/orders");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  if (checkoutItems.length === 0) {
    navigate("/");
    return null;
  }

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-primary/10 p-2 rounded-xl text-primary"><MapPin className="w-6 h-6" /></div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Checkout</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        {/* Shipping Form */}
        <div className="lg:col-span-2">
          <form id="checkout-form" onSubmit={handleSubmit} className="card p-8 md:p-10 bg-white rounded-3xl space-y-8 border-2 border-gray-100">
            <div>
               <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-3">
                 <Truck className="w-5 h-5 text-primary" />
                 Shipping Information
               </h2>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wide">Street Address</label>
                  <input
                    type="text"
                    name="street"
                    required
                    value={address.street}
                    onChange={handleInputChange}
                    className="input pl-4 py-3 md:py-4 bg-gray-50 border-gray-200 focus:bg-white"
                    placeholder="House No, Building Name, Street"
                  />
                </div>
                <div>
                  <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wide">City</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={address.city}
                    onChange={handleInputChange}
                    className="input pl-4 py-3 md:py-4 bg-gray-50 border-gray-200 focus:bg-white"
                    placeholder="City"
                  />
                </div>
                <div>
                  <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wide">Pincode</label>
                  <input
                    type="text"
                    name="zipCode"
                    required
                    value={address.zipCode}
                    onChange={handleInputChange}
                    className="input pl-4 py-3 md:py-4 bg-gray-50 border-gray-200 focus:bg-white"
                    placeholder="6-digit ZIP"
                  />
                </div>
                <div>
                  <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wide">State</label>
                  <input
                    type="text"
                    name="state"
                    required
                    value={address.state}
                    onChange={handleInputChange}
                    className="input pl-4 py-3 md:py-4 bg-gray-50 border-gray-200 focus:bg-white"
                    placeholder="State"
                  />
                </div>
                <div>
                  <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wide">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={address.phone}
                    onChange={handleInputChange}
                    className="input pl-4 py-3 md:py-4 bg-gray-50 border-gray-200 focus:bg-white"
                    placeholder="10-digit Mobile"
                  />
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-gray-100">
               <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-3">
                 <CreditCard className="w-5 h-5 text-primary" />
                 Payment Method
               </h2>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <label className={`p-5 border-2 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${paymentMethod === 'COD' ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-primary/50'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-6 h-6 rounded-full border-4 flex items-center justify-center ${paymentMethod === 'COD' ? 'border-primary bg-white' : 'border-gray-300'}`}>
                      </div>
                      <div>
                        <span className="font-black text-gray-900 block">Cash on Delivery</span>
                        <span className="text-xs text-gray-500 font-bold">Pay when you receive</span>
                      </div>
                    </div>
                    <ShieldCheck className={`w-8 h-8 ${paymentMethod === 'COD' ? 'text-primary' : 'text-gray-300'}`} />
                    <input type="radio" name="paymentMethod" value="COD" checked={paymentMethod === 'COD'} onChange={(e) => setPaymentMethod(e.target.value)} className="hidden" />
                 </label>

                 <label className={`p-5 border-2 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${paymentMethod === 'ONLINE' ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-primary/50'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-6 h-6 rounded-full border-4 flex items-center justify-center ${paymentMethod === 'ONLINE' ? 'border-primary bg-white' : 'border-gray-300'}`}>
                      </div>
                      <div>
                        <span className="font-black text-gray-900 block">Online Payment</span>
                        <span className="text-xs text-gray-500 font-bold">Cards, UPI, Netbanking</span>
                      </div>
                    </div>
                    <CreditCard className={`w-8 h-8 ${paymentMethod === 'ONLINE' ? 'text-primary' : 'text-gray-300'}`} />
                    <input type="radio" name="paymentMethod" value="ONLINE" checked={paymentMethod === 'ONLINE'} onChange={(e) => setPaymentMethod(e.target.value)} className="hidden" />
                 </label>
               </div>
            </div>
          </form>
        </div>

        {/* Order Summary */}
        <div className="space-y-6 lg:sticky lg:top-28">
           <div className="card p-8 bg-white rounded-3xl border-2 border-primary/10 shadow-xl shadow-primary/5">
             <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">Order Review</h2>
             
             <div className="max-h-64 overflow-y-auto no-scrollbar space-y-4 mb-8">
               {checkoutItems.map((item) => (
                 <div key={item.product.id || item.product._id} className="flex items-center gap-4 group">
                    <div className="w-12 h-12 bg-gray-100 rounded-xl p-2 shrink-0 border border-gray-100 group-hover:bg-primary/5 transition-colors">
                      <img src={item.product.image} alt={item.product.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate dark:text-white">{item.product.name}</p>
                      <p className="text-xs text-gray-500">{item.quantity} x ₹{item.product.price}</p>
                    </div>
                    <p className="text-sm font-black text-gray-900 dark:text-primary">₹{item.product.price * item.quantity}</p>
                 </div>
               ))}
             </div>

             <div className="space-y-4 text-gray-600 font-medium italic border-t border-gray-100 pt-6">
               <div className="flex justify-between items-center text-sm md:text-base">
                 <span>Subtotal</span>
                 <span className="text-gray-900 font-bold dark:text-white">₹{checkoutTotal}</span>
               </div>
               <div className="flex justify-between items-center text-sm md:text-base">
                 <span>Shipping</span>
                 <span className="text-primary font-black">FREE</span>
               </div>
               <div className="h-px bg-gray-100 my-2 dark:bg-gray-700"></div>
               <div className="flex justify-between items-center">
                 <span className="text-lg md:text-xl font-black text-gray-900 dark:text-gray-100">Final Total</span>
                 <span className="text-2xl md:text-3xl font-black text-primary tracking-tight">₹{checkoutTotal}</span>
               </div>
             </div>

             <button
               form="checkout-form"
               disabled={loading}
               className="w-full mt-8 btn-primary py-4 md:py-5 rounded-2xl flex items-center justify-center gap-3 text-lg md:text-xl shadow-xl shadow-primary/30 active:scale-95 transition-all disabled:opacity-50"
             >
               {loading ? (
                 <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
               ) : (
                 <>
                   <span>Place Your Order</span>
                   <ArrowRight className="w-6 h-6" />
                 </>
               )}
             </button>
           </div>
           
           <div className="bg-blue-50/50 p-4 border border-blue-100 rounded-2xl flex items-center gap-4 text-blue-700 italic">
             <div className="bg-blue-100 p-2 rounded-lg"><ShoppingBag className="w-5 h-5" /></div>
             <p className="text-xs font-bold leading-tight uppercase tracking-wider">Fastest Delivery Guaranteed within 24 Hours</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
