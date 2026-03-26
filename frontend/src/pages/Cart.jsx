import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { ShoppingBasket, Trash2, Plus, Minus, ArrowRight, ShoppingBag, Truck } from "lucide-react";

const Cart = () => {
  const { cartItems, cartTotal, updateQuantity, removeFromCart, loading } = useCart();
  const navigate = useNavigate();

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="w-12 h-12 border-4 border-gray-100 border-t-primary rounded-full animate-spin mb-4"></div>
      <p className="text-gray-500 font-bold italic">Loading your basket...</p>
    </div>
  );

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4 text-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="bg-white w-24 h-24 rounded-full flex items-center justify-center mx-auto shadow-sm border border-gray-100 shadow-gray-200/50">
          <ShoppingBag className="w-12 h-12 text-gray-300" />
        </div>
        <h2 className="text-3xl font-black text-gray-900 leading-tight">Your cart is empty</h2>
        <p className="text-gray-500 font-medium italic">Looks like you haven't added anything to your cart yet.</p>
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-2xl font-black text-lg hover:shadow-xl hover:shadow-primary/30 transition-all active:scale-95"
        >
          <span>Start Shopping</span>
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-primary/10 p-2 rounded-xl text-primary"><ShoppingBasket className="w-6 h-6" /></div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Your Cart <span className="text-gray-400">({cartItems.length} items)</span></h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div key={item.id || item.product.id} className="card p-4 md:p-6 bg-white rounded-3xl flex items-center gap-4 md:gap-6 group hover:border-primary/20 transition-all">
              <Link to={`/product/${item.product.id}`} className="shrink-0 w-20 md:w-32 aspect-square bg-gray-50 rounded-2xl p-2 md:p-4 border border-gray-100 group-hover:bg-primary/5 transition-colors">
                <img
                  src={item.product.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200"}
                  alt={item.product.name}
                  className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                />
              </Link>
              
              <div className="flex-1 min-w-0">
                <Link to={`/product/${item.product.id}`} className="block">
                  <h3 className="text-lg font-black text-gray-900 mb-1 truncate hover:text-primary transition-colors">{item.product.name}</h3>
                  <p className="text-xs text-gray-500 font-medium italic">500 g • ₹{item.product.price} / unit</p>
                </Link>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-4">
                <div className="flex items-center gap-3 bg-gray-100 p-1 rounded-xl border border-gray-200">
                  <button
                    onClick={() => updateQuantity(item.id || item.product.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    className={`p-1 rounded-lg transition-all shadow-none ${item.quantity <= 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:text-primary hover:bg-white hover:shadow-sm'}`}
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <span className="w-6 text-center font-black text-lg">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id || item.product.id, item.quantity + 1)}
                    className="p-1 rounded-lg text-gray-500 hover:text-primary hover:bg-white transition-all shadow-none hover:shadow-sm"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="text-right flex flex-col items-end">
                   <p className="text-xl font-black text-gray-900">₹{item.product.price * item.quantity}</p>
                   <button 
                    onClick={() => removeFromCart(item.id || item.product.id)}
                    className="text-gray-400 hover:text-secondary transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="space-y-6 sticky top-28">
          <div className="card p-6 md:p-8 bg-white rounded-3xl border-2 border-primary/10 shadow-xl shadow-primary/5">
            <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">Order Summary</h2>
            
            <div className="space-y-4 text-gray-600 font-medium italic">
              <div className="flex justify-between items-center text-sm md:text-base">
                <span>Subtotal ({cartItems.length} items)</span>
                <span className="text-gray-900 font-bold">₹{cartTotal}</span>
              </div>
              <div className="flex justify-between items-center text-sm md:text-base">
                <span>Delivery Charge</span>
                <span className="text-primary font-black">FREE</span>
              </div>
              <div className="h-px bg-gray-100 my-2"></div>
              <div className="flex justify-between items-center">
                <span className="text-lg md:text-xl font-black text-gray-900">Total Amount</span>
                <span className="text-2xl md:text-3xl font-black text-primary tracking-tight">₹{cartTotal}</span>
              </div>
            </div>

            <button
              onClick={() => navigate("/checkout")}
              className="w-full mt-8 btn-primary py-4 md:py-5 rounded-2xl flex items-center justify-center gap-3 text-lg md:text-xl shadow-xl shadow-primary/20 active:scale-95 transition-all"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>

          <div className="bg-green-50/50 p-4 border border-green-100 rounded-2xl flex items-center gap-4 text-green-700 italic">
             <div className="bg-green-100 p-2 rounded-lg"><Truck className="w-5 h-5" /></div>
             <p className="text-xs font-bold leading-tight">Yay! You saved <span className="font-black underline italic">₹49</span> on delivery fees.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
