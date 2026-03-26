import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Plus, Minus, Edit2, Trash2 } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

const ProductCard = ({ product, onEdit, onDelete }) => {
  const { addToCart, cartItems, updateQuantity, removeFromCart } = useCart();
  const { isAdmin } = useAuth();
  const cartItem = cartItems.find((item) => item.product.id === product.id);
  const navigate = useNavigate();

  return (
    <div className="card group overflow-hidden flex flex-col h-full bg-white rounded-2xl border border-gray-100 hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-300 relative">
      {/* Admin Action Buttons — top-right overlay */}
      {isAdmin && (
        <div className="absolute top-2 right-2 z-20 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit?.(product); }}
            className="p-2 bg-white/90 backdrop-blur-sm text-blue-600 hover:bg-blue-600 hover:text-white rounded-xl shadow-lg border border-blue-100 transition-all duration-200 active:scale-90"
            title="Edit Product"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete?.(product.id); }}
            className="p-2 bg-white/90 backdrop-blur-sm text-red-500 hover:bg-red-500 hover:text-white rounded-xl shadow-lg border border-red-100 transition-all duration-200 active:scale-90"
            title="Delete Product"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}

      <Link 
        to="/checkout" 
        state={{ buyNowItem: { product, quantity: 1 } }} 
        className="relative aspect-square overflow-hidden bg-white block"
      >
        <img
          src={product.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400"}
          alt={product.name}
          className="w-full h-full object-contain p-6 mix-blend-multiply group-hover:scale-110 transition-transform duration-500 will-change-transform"
        />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {product.category && (
            <span className="bg-white/90 backdrop-blur-sm text-gray-800 text-[10px] font-black tracking-widest uppercase px-2 py-1 rounded-lg border border-gray-100 shadow-sm">
              {product.category}
            </span>
          )}
          {product.discount > 0 && (
            <span className="bg-secondary text-white text-[10px] font-black tracking-widest uppercase px-2 py-1 rounded-lg shadow-sm shadow-secondary/20">
              {Math.round((product.discount / (product.price + product.discount)) * 100)}% OFF
            </span>
          )}
        </div>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <Link to={`/product/${product.id}`} className="mb-1">
          <h3 className="font-bold text-gray-800 line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <p className="text-xs text-gray-500 mb-2">
            {product.stock > 0 ? `In Stock (${product.stock})` : "500 g"}
          </p>
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <div className="flex flex-col">
            <span className="text-lg font-black text-gray-900 leading-none">₹{product.price}</span>
            {product.discount > 0 && (
              <span className="text-xs text-gray-400 line-through mt-0.5">₹{product.price + product.discount}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={(e) => { 
                e.preventDefault(); 
                e.stopPropagation(); 
                navigate('/checkout', { state: { buyNowItem: { product, quantity: 1 } } });
              }}
              className="bg-secondary text-white font-bold py-2 px-3 lg:px-4 rounded-xl hover:bg-secondary/90 transition-all duration-300 active:scale-95 shadow-lg shadow-secondary/20"
            >
              <span className="text-xs lg:text-sm">BUY</span>
            </button>
            
            {cartItem ? (
              <button
                disabled
                className="flex items-center justify-center gap-1 lg:gap-2 bg-gray-100 text-gray-400 font-bold py-2 px-3 lg:px-4 rounded-xl cursor-default"
              >
                <span className="text-xs lg:text-sm">ADDED</span>
              </button>
            ) : (
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); addToCart(product, 1) }}
                className="group/btn flex items-center justify-center gap-1 lg:gap-2 bg-white border-2 border-primary/10 text-primary font-bold py-2 px-3 lg:px-4 rounded-xl hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 active:scale-95"
              >
                <span className="text-xs lg:text-sm">ADD</span>
                <Plus className="w-4 h-4 hidden lg:block" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
