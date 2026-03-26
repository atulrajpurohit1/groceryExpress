import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchProductById } from "../services/api";
import { useCart } from "../context/CartContext";
import Loader from "../components/common/Loader";
import { ShoppingCart, ArrowLeft, Plus, Minus, ShieldCheck, Truck, RefreshCcw, Edit, Trash2 } from "lucide-react";
import { deleteProduct } from "../services/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart, cartItems, updateQuantity } = useCart();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        const response = await fetchProductById(id);
        setProduct(response.data);
      } catch (err) {
        toast.error("Failed to load product details");
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  if (loading) return <Loader fullPage />;
  if (!product) return <div className="text-center py-20 font-bold text-gray-500 italic">Product not found</div>;

  const cartItem = cartItems.find((item) => item.product.id === product.id);

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteProduct(product.id);
        toast.success("Product deleted successfully");
        navigate("/");
      } catch (error) {
         toast.error("Failed to delete product");
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-primary mb-8 font-bold transition-colors group">
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span>Back to Store</span>
      </Link>

      <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-start">
        {/* Product Image */}
        <div className="card p-8 bg-white rounded-3xl sticky top-28">
           <img
            src={product.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600"}
            alt={product.name}
            className="w-full h-auto aspect-square object-contain mx-auto"
          />
        </div>

        {/* Product Info */}
        <div className="space-y-8">
          <div>
            <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-xs font-black uppercase tracking-widest rounded-full mb-3 border border-primary/20">
              {product.category}
            </span>
            <h1 className="text-3xl md:text-5xl font-black text-gray-900 mb-2 leading-tight">
              {product.name}
            </h1>
            <p className="text-gray-500 font-medium">500 g • Store: FreshGrocery</p>
            {isAdmin && (
               <div className="flex gap-3 mt-4">
                 <Link to="/admin/products" className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-black text-xs uppercase tracking-widest transition-all">
                    <Edit className="w-4 h-4" />
                    Edit in Panel
                 </Link>
                 <button onClick={handleDelete} className="flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl font-black text-xs uppercase tracking-widest transition-all">
                    <Trash2 className="w-4 h-4" />
                    Delete Now
                 </button>
               </div>
            )}
          </div>

          <div className="flex items-baseline gap-4">
            <span className="text-4xl font-black text-gray-900">₹{product.price}</span>
            {product.oldPrice && (
              <span className="text-xl text-gray-400 line-through">₹{product.oldPrice}</span>
            )}
            <span className="bg-primary/10 text-primary px-2 py-1 rounded-lg text-sm font-bold">
              Best Price
            </span>
          </div>

          <div className="bg-gray-100/50 p-6 rounded-2xl border border-gray-100">
             <h3 className="font-bold text-gray-800 mb-3">About the Product</h3>
             <p className="text-gray-600 leading-relaxed italic">
               {product.description || "Fresh and high-quality product delivered straight to your home. We ensure the best selection of groceries for your daily needs."}
             </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 border-t border-gray-100">
            {!cartItem && (
              <div className="flex items-center bg-gray-100 border border-gray-200 rounded-2xl overflow-hidden self-stretch sm:self-auto">
                <button 
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="p-4 hover:bg-gray-200 transition-colors"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <span className="w-12 text-center font-bold text-xl">{quantity}</span>
                <button 
                  onClick={() => setQuantity(q => q + 1)}
                  className="p-4 hover:bg-gray-200 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            )}

            {cartItem ? (
              <button 
                disabled
                className="flex-1 btn-primary py-5 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-primary/30"
              >
                <ShieldCheck className="w-6 h-6" />
                <span className="text-xl">Already in Cart</span>
              </button>
            ) : (
              <button 
                onClick={handleAddToCart}
                className="flex-1 btn-primary py-5 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-primary/30 active:scale-95 transition-all text-xl"
              >
                <ShoppingCart className="w-6 h-6" />
                <span>Add to Cart</span>
              </button>
            )}
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8 border-t border-gray-100">
             <div className="flex items-center gap-3 p-3">
               <div className="bg-blue-50 p-2 rounded-lg text-blue-600"><Truck className="w-5 h-5" /></div>
               <span className="text-xs font-bold text-gray-600">Free Express Delivery</span>
             </div>
             <div className="flex items-center gap-3 p-3">
               <div className="bg-green-50 p-2 rounded-lg text-green-600"><ShieldCheck className="w-5 h-5" /></div>
               <span className="text-xs font-bold text-gray-600">100% Quality Assurance</span>
             </div>
             <div className="flex items-center gap-3 p-3">
               <div className="bg-purple-50 p-2 rounded-lg text-purple-600"><RefreshCcw className="w-5 h-5" /></div>
               <span className="text-xs font-bold text-gray-600">Easy Returns Policy</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
