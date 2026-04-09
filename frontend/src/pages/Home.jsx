import React, { useState, useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { fetchProducts, addProduct, updateProduct, deleteProduct } from "../services/api";
import ProductCard from "../components/ui/ProductCard";
import Loader from "../components/common/Loader";
import { ChevronLeft, ChevronRight, SlidersHorizontal, Package, Plus, X, Upload, Save } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-hot-toast";

const CATEGORIES = ["All", "Vegetables", "Fruits", "Dairy", "Bakery", "Beverages", "Snacks", "Household"];

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAdmin } = useAuth();

  // Admin modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    oldPrice: "",
    category: "Vegetables",
    description: "",
    stock: "",
    image: null,
  });

  const page = parseInt(searchParams.get("page")) || 1;
  const category = searchParams.get("category") || "All";
  const search = searchParams.get("search") || "";

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {
        page,
        limit: 12,
        category: category === "All" ? "" : category,
        search,
      };
      const response = await fetchProducts(params);
      setProducts(response.data.products || []);
      setTotalPages(response.data.totalPages || 1);
    } catch (err) {
      if (!err.response) {
        setError("Cannot connect to the backend server. Please check your internet connection or if the server is offline.");
      } else {
        setError("Failed to load products. Server responded with an error.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [page, category, search]);

  const handleCategoryChange = (cat) => {
    setSearchParams({ category: cat, page: 1, search: "" });
  };

  const handlePageChange = (newPage) => {
    setSearchParams((prev) => {
      prev.set("page", newPage);
      return prev;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ─── Admin handlers ───────────────────────────────────────
  const resetForm = () => {
    setEditingProduct(null);
    setFormData({ name: "", price: "", oldPrice: "", category: "Vegetables", description: "", stock: "", image: null });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFormData((prev) => ({ ...prev, image: e.target.files[0] }));
  };

  const openAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price,
      oldPrice: product.oldPrice || "",
      category: product.category,
      description: product.description || "",
      stock: product.stock || "",
      image: null,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append("name", formData.name);
    data.append("price", formData.price);
    data.append("category", formData.category);
    data.append("description", formData.description);
    data.append("stock", formData.stock);
    if (formData.oldPrice) data.append("oldPrice", formData.oldPrice);
    if (formData.image) data.append("image", formData.image);

    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, data);
        toast.success("Product updated!");
      } else {
        await addProduct(data);
        toast.success("Product added!");
      }
      setIsModalOpen(false);
      resetForm();
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteProduct(id);
        toast.success("Product deleted");
        loadProducts();
      } catch (err) {
        toast.error("Delete failed");
      }
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Hero / Banner */}
      <section className="relative h-48 md:h-64 rounded-3xl overflow-hidden bg-brand-yellow flex items-center px-8 md:px-16 shadow-inner shadow-black/5">
        <div className="max-w-md z-10">
          <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-2 leading-tight">
            Freshness <br /> Delivered in Minutes!
          </h2>
          <p className="text-gray-700 font-medium">Get up to 20% off on your first order.</p>
        </div>
        <div className="absolute right-0 top-0 h-full w-1/2 opacity-20 pointer-events-none">
           <Package className="w-full h-full text-black rotate-12" />
        </div>
      </section>

      {/* Category Filter */}
      <div className="sticky top-20 z-40 bg-gray-50/95 backdrop-blur-md py-4 -mx-4 px-4 overflow-x-auto no-scrollbar flex items-center gap-3">
        <div className="flex items-center gap-2 mr-2 border-r border-gray-200 pr-4 shrink-0">
          <SlidersHorizontal className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">Categories</span>
        </div>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all duration-300 border shadow-sm ${
              category === cat
                ? "bg-primary text-white border-primary shadow-primary/20 scale-105"
                : "bg-white text-gray-600 border-gray-100 hover:border-primary hover:text-primary"
            }`}
          >
            {cat}
          </button>
        ))}

        {/* Admin: Add Product Button in category bar */}
        {isAdmin && (
          <button
            onClick={openAddModal}
            className="ml-auto shrink-0 flex items-center gap-2 px-5 py-2 rounded-full text-sm font-black bg-primary text-white border border-primary shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all active:scale-95 uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        )}
      </div>

      {/* Product Grid */}
      {loading ? (
        <Loader />
      ) : error ? (
        <div className="bg-red-50 text-red-600 p-8 md:p-12 rounded-[2.5rem] text-center border-2 border-red-100/50 shadow-xl shadow-red-500/5 animate-in fade-in zoom-in duration-500">
          <div className="bg-red-100 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 rotate-3">
             <Package className="w-10 h-10 text-red-500" />
          </div>
          <h3 className="text-2xl font-black text-gray-900 mb-2 tracking-tight">Backend Unavailable</h3>
          <p className="text-gray-500 font-medium italic mb-8 max-w-md mx-auto">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="btn-secondary px-10 py-4 rounded-2xl font-black shadow-lg shadow-secondary/20 active:scale-95 transition-all"
          >
            Retry Connection
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 space-y-4">
          <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 italic">No products found</h3>
          <p className="text-gray-500 italic">Try adjusting your filters or search query.</p>
          <button 
            onClick={() => setSearchParams({ category: "All", page: 1, search: "" })}
            className="text-primary font-bold hover:underline"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onEdit={openEditModal}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 pt-12">
              <button
                disabled={page === 1}
                onClick={() => handlePageChange(page - 1)}
                className="p-3 rounded-xl bg-white border border-gray-100 shadow-sm hover:shadow-md disabled:opacity-30 transition-all active:scale-90"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div className="flex gap-2">
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => handlePageChange(i + 1)}
                    className={`w-10 h-10 rounded-xl font-bold transition-all ${
                      page === i + 1
                        ? "bg-primary text-white shadow-lg shadow-primary/20"
                        : "bg-white border border-gray-100 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                disabled={page === totalPages}
                onClick={() => handlePageChange(page + 1)}
                className="p-3 rounded-xl bg-white border border-gray-100 shadow-sm hover:shadow-md disabled:opacity-30 transition-all active:scale-90"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          )}
        </>
      )}

      {/* ─── Admin Product Modal ─────────────────────────────── */}
      {isAdmin && isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4 overflow-y-auto no-scrollbar py-10">
          <div className="bg-white rounded-[2rem] w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <div>
                <h3 className="text-2xl font-black text-gray-900 tracking-tight">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h3>
                <p className="text-sm font-bold text-primary uppercase tracking-widest">
                  {editingProduct ? "Update product details" : "Fill in the product details"}
                </p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-red-50 text-gray-400 hover:text-secondary rounded-full transition-all">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Product Name</label>
                  <input type="text" name="name" required value={formData.name} onChange={handleInputChange} className="input pl-4 py-3.5 bg-gray-50 border-gray-100 focus:bg-white" placeholder="e.g. Organic Red Tomatoes" />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Price (₹)</label>
                  <input type="number" name="price" required value={formData.price} onChange={handleInputChange} className="input pl-4 py-3.5 bg-gray-50 border-gray-100 focus:bg-white" placeholder="0.00" />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Old Price (₹ - Optional)</label>
                  <input type="number" name="oldPrice" value={formData.oldPrice} onChange={handleInputChange} className="input pl-4 py-3.5 bg-gray-50 border-gray-100 focus:bg-white" placeholder="0.00" />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Category</label>
                  <select name="category" value={formData.category} onChange={handleInputChange} className="input pl-4 py-3.5 bg-gray-50 border-gray-100 focus:bg-white font-bold">
                    <option>Vegetables</option>
                    <option>Fruits</option>
                    <option>Dairy</option>
                    <option>Bakery</option>
                    <option>Beverages</option>
                    <option>Snacks</option>
                    <option>Household</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Stock Quantity</label>
                  <input type="number" name="stock" value={formData.stock} onChange={handleInputChange} className="input pl-4 py-3.5 bg-gray-50 border-gray-100 focus:bg-white" placeholder="0" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Description</label>
                <textarea name="description" value={formData.description} onChange={handleInputChange} rows="3" className="input pl-4 py-3 bg-gray-50 border-gray-100 focus:bg-white" placeholder="Describe the product..."></textarea>
              </div>

              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Product Image</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-100 border-dashed rounded-2xl bg-gray-50/50 hover:bg-primary/5 hover:border-primary/20 transition-all cursor-pointer relative group">
                  <div className="space-y-1 text-center">
                    <Upload className="mx-auto h-12 w-12 text-gray-300 group-hover:text-primary transition-colors" />
                    <div className="flex text-sm text-gray-600">
                      <label className="relative cursor-pointer rounded-md font-black text-primary hover:underline">
                        <span>{formData.image ? formData.image.name : "Choose an image file"}</span>
                        <input type="file" onChange={handleFileChange} className="sr-only" accept="image/*" />
                      </label>
                    </div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">PNG, JPG, GIF up to 5MB</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 border-2 border-gray-100 font-black text-gray-500 rounded-2xl hover:bg-gray-50 transition-all uppercase tracking-tight">
                  Cancel
                </button>
                <button type="submit" className="flex-[2] btn-primary py-4 rounded-2xl font-black shadow-xl shadow-primary/30 flex items-center justify-center gap-2 uppercase tracking-tight">
                  {editingProduct ? <Save className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                  <span>{editingProduct ? "Update Product" : "Add Product"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
