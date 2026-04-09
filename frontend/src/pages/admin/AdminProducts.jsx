import React, { useState, useEffect } from "react";
import { fetchProducts, addProduct, updateProduct, deleteProduct } from "../../services/api";
import { Plus, Edit2, Trash2, X, Upload, Package, ArrowRight, Save } from "lucide-react";
import { toast } from "react-hot-toast";
import Loader from "../../components/common/Loader";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    oldPrice: "",
    category: "Vegetables",
    description: "",
    image: null,
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await fetchProducts({ limit: 100 });
      setProducts(response.data.products || []);
    } catch (err) {
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFormData((prev) => ({ ...prev, image: e.target.files[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append("name", formData.name);
    data.append("price", formData.price);
    data.append("category", formData.category);
    data.append("description", formData.description);
    if (formData.oldPrice) data.append("oldPrice", formData.oldPrice);
    if (formData.image) data.append("image", formData.image);

    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, data);
        toast.success("Product updated!");
      } else {
        data.append("oldPrice", formData.oldPrice || "");
        await addProduct(data);
        toast.success("Product added!");
      }
      setIsModalOpen(false);
      loadProducts();
      resetForm();
    } catch (err) {
      toast.error("Operation failed");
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

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price,
      category: product.category,
      description: product.description || "",
      oldPrice: product.oldPrice || "",
      image: null,
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setEditingProduct(null);
    setFormData({ name: "", price: "", category: "Vegetables", description: "", image: null });
  };

  if (loading && products.length === 0) return <Loader />;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-gray-100 shadow-sm shadow-gray-200/50">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight italic">Product Inventory</h2>
          <p className="text-sm font-bold text-gray-500 italic uppercase tracking-wider">Manage your fresh stock</p>
        </div>
        <button
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="btn-primary flex items-center gap-2 px-6 py-3 rounded-2xl shadow-lg shadow-primary/20 active:scale-95 transition-all font-black uppercase tracking-tight"
        >
          <Plus className="w-5 h-5" />
          <span>Add New Stock</span>
        </button>
      </div>

      <div className="card overflow-hidden bg-white rounded-3xl border-2 border-gray-100 italic">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="p-5 font-black text-gray-900 uppercase tracking-widest text-xs">Product Details</th>
              <th className="p-5 font-black text-gray-900 uppercase tracking-widest text-xs">Category</th>
              <th className="p-5 font-black text-gray-900 uppercase tracking-widest text-xs">Price (₹)</th>
              <th className="p-5 font-black text-gray-900 uppercase tracking-widest text-xs">Old Price (₹)</th>
              <th className="p-5 font-black text-gray-900 uppercase tracking-widest text-xs text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50/50 transition-colors group">
                <td className="p-5">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gray-100 rounded-xl p-2 border border-gray-200 shadow-inner">
                      <img src={product.image} alt={product.name} className="w-full h-full object-contain group-hover:scale-110 transition-transform" />
                    </div>
                    <div>
                      <p className="font-black text-gray-900 tracking-tight">{product.name}</p>
                      <p className="text-xs font-medium text-gray-400">ID: #{product.id.slice(-6)}</p>
                    </div>
                  </div>
                </td>
                <td className="p-5">
                  <span className="px-3 py-1 bg-blue-50 text-blue-700 text-[10px] font-black uppercase tracking-widest rounded-full border border-blue-100">{product.category}</span>
                </td>
                <td className="p-5 font-black text-gray-900 text-lg tracking-tighter">₹{product.price}</td>
                <td className="p-5 font-bold text-gray-400 text-md tracking-tighter line-through">{product.oldPrice ? `₹${product.oldPrice}` : "-"}</td>
                <td className="p-5 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => openEditModal(product)} className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-xl transition-all"><Edit2 className="w-5 h-5"/></button>
                    <button onClick={() => handleDelete(product.id)} className="p-2 text-gray-400 hover:text-secondary hover:bg-secondary/10 rounded-xl transition-all"><Trash2 className="w-5 h-5"/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4 overflow-y-auto no-scrollbar py-10">
          <div className="bg-white rounded-[2rem] w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <div>
                <h3 className="text-2xl font-black text-gray-900 tracking-tight italic">{editingProduct ? "Revise Stock" : "Onboard New Stock"}</h3>
                <p className="text-sm font-bold text-primary italic uppercase tracking-widest">{editingProduct ? "Updating product records" : "Adding items to inventory"}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-red-50 text-gray-400 hover:text-secondary rounded-full transition-all"><X className="w-6 h-6"/></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                 <div className="md:col-span-2">
                   <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 italic">Product Full Name</label>
                   <input type="text" name="name" required value={formData.name} onChange={handleInputChange} className="input pl-4 py-3.5 bg-gray-50 border-gray-100 focus:bg-white" placeholder="e.g. Organic Red Tomatoes" />
                 </div>
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 italic">Unit Price (₹)</label>
                    <input type="number" name="price" required value={formData.price} onChange={handleInputChange} className="input pl-4 py-3.5 bg-gray-50 border-gray-100 focus:bg-white" placeholder="0.00" />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 italic">Old Price (₹ - Optional)</label>
                    <input type="number" name="oldPrice" value={formData.oldPrice} onChange={handleInputChange} className="input pl-4 py-3.5 bg-gray-50 border-gray-100 focus:bg-white" placeholder="0.00" />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 italic">Category Section</label>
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
              </div>

              <div>
                 <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 italic">Description / Highlights</label>
                 <textarea name="description" value={formData.description} onChange={handleInputChange} rows="3" className="input pl-4 py-3 bg-gray-50 border-gray-100 focus:bg-white italic" placeholder="Describe freshness, origin, or usage..."></textarea>
              </div>

              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 italic">Product Image Asset</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-100 border-dashed rounded-2xl bg-gray-50/50 hover:bg-primary/5 hover:border-primary/20 transition-all cursor-pointer relative group">
                  <div className="space-y-1 text-center">
                    <Upload className="mx-auto h-12 w-12 text-gray-300 group-hover:text-primary transition-colors" />
                    <div className="flex text-sm text-gray-600">
                      <label className="relative cursor-pointer rounded-md font-black text-primary hover:underline italic">
                        <span>{formData.image ? formData.image.name : "Choose an image file"}</span>
                        <input type="file" onChange={handleFileChange} className="sr-only" accept="image/*" />
                      </label>
                    </div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">PNG, JPG, GIF up to 5MB</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                 <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 border-2 border-gray-100 font-black text-gray-500 rounded-2xl hover:bg-gray-50 transition-all uppercase tracking-tight">Discard</button>
                 <button type="submit" className="flex-[2] btn-primary py-4 rounded-2xl font-black shadow-xl shadow-primary/30 flex items-center justify-center gap-2 uppercase tracking-tight">
                   {editingProduct ? <Save className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                   <span>{editingProduct ? "Propagate Changes" : "Confirm Stock-in"}</span>
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
