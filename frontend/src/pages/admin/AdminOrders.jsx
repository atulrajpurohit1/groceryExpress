import React, { useState, useEffect } from "react";
import { fetchAllOrders, updateOrderStatus } from "../../services/api";
import {
  ShoppingBag,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  User,
  MapPin,
  ChevronDown,
  ChevronUp,
  Package,
  Phone,
  Mail,
  Filter,
  Search,
  RefreshCw,
  AlertTriangle,
  Check,
  X,
} from "lucide-react";
import { toast } from "react-hot-toast";
import Loader from "../../components/common/Loader";

const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    icon: Clock,
  },
  processing: {
    label: "Accepted",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
    icon: Package,
  },
  shipped: {
    label: "Shipped",
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
    dot: "bg-indigo-500",
    icon: Truck,
  },
  delivered: {
    label: "Delivered",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    icon: CheckCircle,
  },
  cancelled: {
    label: "Rejected",
    color: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
    icon: XCircle,
  },
};

const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status?.toLowerCase()] || STATUS_CONFIG.pending;
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider border ${config.color}`}
    >
      <span className={`w-2 h-2 rounded-full ${config.dot} animate-pulse`}></span>
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
};

const OrderCard = ({ order, onAccept, onReject, onStatusChange }) => {
  const [expanded, setExpanded] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const status = order.status?.toLowerCase();
  const isPending = status === "pending";
  const isTerminal = status === "delivered" || status === "cancelled";

  const formatAddress = (addr) => {
    if (!addr) return "No address provided";
    if (typeof addr === "string") return addr;
    const parts = [addr.street, addr.city, addr.state, addr.zipCode].filter(Boolean);
    return parts.join(", ") || "No address provided";
  };

  const handleAction = async (action, newStatus) => {
    setActionLoading(action);
    try {
      if (action === "accept") {
        await onAccept(order.id);
      } else if (action === "reject") {
        await onReject(order.id);
      } else {
        await onStatusChange(order.id, newStatus);
      }
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div
      className={`bg-white rounded-[2rem] border-2 overflow-hidden transition-all duration-300 hover:shadow-xl ${
        isPending
          ? "border-amber-200 shadow-lg shadow-amber-100/50"
          : isTerminal
          ? "border-gray-100 shadow-sm opacity-80 hover:opacity-100"
          : "border-gray-100 shadow-md shadow-gray-100/50"
      }`}
    >
      {/* Header */}
      <div className="p-6 md:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          {/* Left: Order Info */}
          <div className="flex items-start gap-4 flex-1 min-w-0">
            <div
              className={`p-4 rounded-2xl shrink-0 shadow-inner ${
                isPending ? "bg-amber-50 text-amber-600" : "bg-gray-50 text-gray-400"
              }`}
            >
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic">
                  Order #{order.id?.slice(-8)}
                </span>
                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                <span className="text-xs font-bold text-gray-500 italic">
                  {new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              {/* Customer Info */}
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="text-base font-black text-gray-900 leading-tight">
                    {order.userId?.name || "Anonymous User"}
                  </h3>
                  <p className="text-xs font-medium text-gray-500 flex items-center gap-1">
                    <Mail className="w-3 h-3" />
                    {order.userId?.email || "N/A"}
                  </p>
                </div>
              </div>

              {/* Mini Product Preview */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {order.items?.slice(0, 4).map((item, i) => (
                  <div
                    key={i}
                    className="w-10 h-10 bg-gray-50 rounded-xl p-1 border border-gray-100 shrink-0"
                  >
                    <img
                      src={item.productId?.image}
                      alt=""
                      className="w-full h-full object-contain"
                    />
                  </div>
                ))}
                {order.items?.length > 4 && (
                  <div className="w-10 h-10 bg-gray-50 rounded-xl border border-gray-100 shrink-0 flex items-center justify-center">
                    <span className="text-[10px] font-black text-gray-500">
                      +{order.items.length - 4}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Status, Amount & Actions */}
          <div className="flex flex-col items-end gap-4 shrink-0">
            <StatusBadge status={order.status} />

            <div className="text-right">
              <span className="text-2xl font-black text-primary tracking-tight block">
                ₹{order.totalAmount}
              </span>
              <span className="text-[10px] uppercase font-black tracking-widest text-gray-400 italic">
                {order.items?.length} item{order.items?.length !== 1 ? "s" : ""}
              </span>
            </div>

            {/* Accept / Reject Buttons (shown only for pending) */}
            {isPending && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleAction("accept")}
                  disabled={actionLoading === "accept"}
                  className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-200/50 transition-all active:scale-95 disabled:opacity-50"
                >
                  {actionLoading === "accept" ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  Accept
                </button>
                <button
                  onClick={() => handleAction("reject")}
                  disabled={actionLoading === "reject"}
                  className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-black text-xs uppercase tracking-wider shadow-lg shadow-red-200/50 transition-all active:scale-95 disabled:opacity-50"
                >
                  {actionLoading === "reject" ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                  Reject
                </button>
              </div>
            )}

            {/* Status progression (for accepted/processing orders) */}
            {!isPending && !isTerminal && (
              <div className="flex flex-wrap gap-1.5">
                {["processing", "shipped", "delivered"].map((s) => {
                  const config = STATUS_CONFIG[s];
                  const isCurrent = status === s;
                  return (
                    <button
                      key={s}
                      onClick={() => handleAction("status", s)}
                      disabled={isCurrent || actionLoading === s}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border ${
                        isCurrent
                          ? "bg-primary text-white border-primary shadow-md shadow-primary/20 scale-105"
                          : "bg-gray-50 text-gray-400 border-gray-100 hover:border-primary/30 hover:text-primary disabled:opacity-50"
                      }`}
                    >
                      {config.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Expand Toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-center gap-1.5 pt-4 mt-4 border-t border-gray-100 text-xs font-bold text-primary hover:text-primary/80 transition-colors"
        >
          {expanded ? (
            <>
              Hide Details <ChevronUp className="w-4 h-4" />
            </>
          ) : (
            <>
              View Details <ChevronDown className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="bg-gray-50/50 border-t border-gray-100 p-6 md:p-8 space-y-6 animate-in slide-in-from-top-2 duration-200">
          {/* Items List */}
          <div>
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
              Ordered Items
            </p>
            <div className="space-y-2">
              {order.items?.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-white p-3 rounded-xl border border-gray-100 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-50 rounded-lg p-1.5 border border-gray-100">
                      <img
                        src={item.productId?.image}
                        alt={item.name || item.productId?.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-800 line-clamp-1">
                        {item.name || item.productId?.name || "Grocery Item"}
                      </p>
                      <p className="text-xs text-gray-500 font-medium">
                        {item.quantity} × ₹{item.price}
                      </p>
                    </div>
                  </div>
                  <p className="font-black text-gray-900 text-sm">
                    ₹{item.price * item.quantity}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address */}
          <div>
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
              Delivery Address
            </p>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-start gap-3">
              <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-700 leading-relaxed">
                  {formatAddress(order.shippingAddress)}
                </p>
                {order.phone && (
                  <p className="text-sm font-bold text-gray-900 mt-1 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-primary" />
                    +91 {order.phone}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Payment Info */}
          {order.paymentDetails && (
            <div>
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                Payment
              </p>
              <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
                <span className="text-sm font-bold text-gray-700">
                  {order.paymentDetails.method === "COD"
                    ? "💵 Cash on Delivery"
                    : "💳 Online Payment"}
                </span>
                <span
                  className={`text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full ${
                    order.paymentDetails.status === "Completed"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {order.paymentDetails.status || "Pending"}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const response = await fetchAllOrders();
      setOrders(
        response.data.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        )
      );
    } catch (err) {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleAccept = async (id) => {
    try {
      await updateOrderStatus(id, "processing");
      toast.success("Order accepted ✓");
      loadOrders(true);
    } catch (err) {
      toast.error("Failed to accept order");
    }
  };

  const handleReject = async (id) => {
    try {
      await updateOrderStatus(id, "cancelled");
      toast.success("Order rejected");
      loadOrders(true);
    } catch (err) {
      toast.error("Failed to reject order");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateOrderStatus(id, status);
      toast.success(`Status updated to ${STATUS_CONFIG[status]?.label || status}`);
      loadOrders(true);
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  // Stats
  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status?.toLowerCase() === "pending").length,
    accepted: orders.filter((o) =>
      ["processing", "shipped"].includes(o.status?.toLowerCase())
    ).length,
    delivered: orders.filter((o) => o.status?.toLowerCase() === "delivered").length,
    rejected: orders.filter((o) => o.status?.toLowerCase() === "cancelled").length,
  };

  // Filtered orders
  const filteredOrders = orders.filter((order) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "pending" && order.status?.toLowerCase() === "pending") ||
      (filter === "accepted" &&
        ["processing", "shipped"].includes(order.status?.toLowerCase())) ||
      (filter === "delivered" && order.status?.toLowerCase() === "delivered") ||
      (filter === "rejected" && order.status?.toLowerCase() === "cancelled");

    const matchesSearch =
      !searchTerm ||
      order.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.userId?.email?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  if (loading && orders.length === 0) return <Loader />;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="bg-white p-6 md:p-8 rounded-[2rem] border-2 border-gray-100 shadow-xl shadow-gray-200/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight italic">
              Order Management
            </h2>
            <p className="text-sm font-bold text-gray-500 italic uppercase tracking-wider">
              Accept, reject & track customer orders
            </p>
          </div>
          <button
            onClick={() => loadOrders(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-xs font-black uppercase tracking-wider text-gray-700 transition-all self-start"
          >
            <RefreshCw
              className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div
            onClick={() => setFilter("all")}
            className={`p-4 rounded-2xl cursor-pointer transition-all border-2 ${
              filter === "all"
                ? "bg-primary/5 border-primary/30 shadow-md shadow-primary/10"
                : "bg-gray-50 border-transparent hover:border-gray-200"
            }`}
          >
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              Total
            </p>
            <p className="text-2xl font-black text-gray-900 tracking-tight">
              {stats.total}
            </p>
          </div>
          <div
            onClick={() => setFilter("pending")}
            className={`p-4 rounded-2xl cursor-pointer transition-all border-2 ${
              filter === "pending"
                ? "bg-amber-50 border-amber-200 shadow-md shadow-amber-100/50"
                : "bg-gray-50 border-transparent hover:border-amber-100"
            }`}
          >
            <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">
              Pending
            </p>
            <p className="text-2xl font-black text-amber-700 tracking-tight">
              {stats.pending}
            </p>
          </div>
          <div
            onClick={() => setFilter("accepted")}
            className={`p-4 rounded-2xl cursor-pointer transition-all border-2 ${
              filter === "accepted"
                ? "bg-blue-50 border-blue-200 shadow-md shadow-blue-100/50"
                : "bg-gray-50 border-transparent hover:border-blue-100"
            }`}
          >
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">
              Accepted
            </p>
            <p className="text-2xl font-black text-blue-700 tracking-tight">
              {stats.accepted}
            </p>
          </div>
          <div
            onClick={() => setFilter("delivered")}
            className={`p-4 rounded-2xl cursor-pointer transition-all border-2 ${
              filter === "delivered"
                ? "bg-emerald-50 border-emerald-200 shadow-md shadow-emerald-100/50"
                : "bg-gray-50 border-transparent hover:border-emerald-100"
            }`}
          >
            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">
              Delivered
            </p>
            <p className="text-2xl font-black text-emerald-700 tracking-tight">
              {stats.delivered}
            </p>
          </div>
          <div
            onClick={() => setFilter("rejected")}
            className={`p-4 rounded-2xl cursor-pointer transition-all border-2 ${
              filter === "rejected"
                ? "bg-red-50 border-red-200 shadow-md shadow-red-100/50"
                : "bg-gray-50 border-transparent hover:border-red-100"
            }`}
          >
            <p className="text-[10px] font-black text-red-600 uppercase tracking-widest">
              Rejected
            </p>
            <p className="text-2xl font-black text-red-700 tracking-tight">
              {stats.rejected}
            </p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search by order ID, customer name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white border-2 border-gray-100 rounded-2xl py-4 pl-14 pr-6 text-sm font-medium text-gray-900 placeholder-gray-400 focus:outline-none focus:border-primary/30 focus:ring-2 focus:ring-primary/10 transition-all shadow-sm"
        />
      </div>

      {/* Pending orders alert */}
      {stats.pending > 0 && filter !== "pending" && (
        <button
          onClick={() => setFilter("pending")}
          className="w-full flex items-center gap-3 p-4 bg-amber-50 border-2 border-amber-200 rounded-2xl text-amber-800 hover:bg-amber-100 transition-all"
        >
          <AlertTriangle className="w-5 h-5 text-amber-600 animate-pulse" />
          <span className="text-sm font-black">
            {stats.pending} order{stats.pending !== 1 ? "s" : ""} awaiting your
            review!
          </span>
          <span className="text-xs font-bold uppercase tracking-wider ml-auto">
            View Pending →
          </span>
        </button>
      )}

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-[2rem] border-2 border-gray-100">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100 shadow-inner">
              <ShoppingBag className="w-10 h-10 text-gray-300" />
            </div>
            <h3 className="text-xl font-black text-gray-800 tracking-tight">
              No orders found
            </h3>
            <p className="text-gray-500 font-medium mt-1">
              {searchTerm
                ? "Try a different search term"
                : "No orders match the selected filter"}
            </p>
          </div>
        ) : (
          filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onAccept={handleAccept}
              onReject={handleReject}
              onStatusChange={handleStatusChange}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
