import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { toast } from "react-toastify";
import { orderAPI } from "../services/api";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    try {
      const res = await orderAPI.cancel(orderId);
      if (res?.success) {
        toast.info("Order cancelled successfully");
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, status: "Cancelled" } : o))
        );
      }
    } catch (err) {
      toast.error(err.message || "Failed to cancel order");
    }
  };

  useEffect(() => {
    let isMounted = true;
    if (user) {
      setLoadingOrders(true);
      orderAPI
        .getMyOrders()
        .then((res) => {
          if (isMounted && res?.data) {
            setOrders(res.data);
          }
        })
        .catch((err) => {
          console.error("Failed to load orders:", err);
        })
        .finally(() => {
          if (isMounted) setLoadingOrders(false);
        });
    }
    return () => {
      isMounted = false;
    };
  }, [user]);

  if (!user) {
    return (
      <div className="text-center py-20 min-h-[50vh] flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Please login to view this page.</h2>
        <button
          onClick={() => navigate("/login")}
          className="bg-[#8cc63f] text-white px-8 py-3 rounded-full font-bold uppercase tracking-wide text-xs shadow-sm hover:bg-[#7db335] transition"
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn pb-20 bg-white font-sans text-left min-h-screen">
      {/* Page Banner */}
      <div
        className="relative h-[35vh] bg-cover bg-center flex items-center justify-center text-center px-4 mb-12 border-b border-gray-100"
        style={{
          backgroundImage: `url('https://htmlbeans.com/html/petshop/images/img33.jpg')`,
        }}
      >
        <div className="absolute inset-0 bg-black/10"></div>
        <h1 className="relative z-10 text-white text-4xl md:text-5xl font-bold tracking-widest uppercase drop-shadow-xs">
          My Account
        </h1>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 space-y-12">
        {/* User Profile Card */}
        <div className="bg-[#fcfbf9] border border-gray-200 p-8 rounded-2xl flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-20 h-20 bg-[#8cc63f]/10 border-2 border-[#8cc63f] text-[#8cc63f] rounded-full flex items-center justify-center text-3xl font-bold select-none shadow-sm">
              {user.name ? user.name.charAt(0).toUpperCase() : "👤"}
            </div>
            <div className="text-center md:text-left space-y-1">
              <div className="flex items-center gap-3 justify-center md:justify-start">
                <h2 className="text-2xl font-bold text-gray-800">{user.name}</h2>
                {user.role === "admin" && (
                  <span className="bg-purple-100 text-purple-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                    Admin
                  </span>
                )}
              </div>
              <p className="text-gray-500 text-sm">{user.email}</p>
              {user.phone && <p className="text-gray-400 text-xs">📞 {user.phone}</p>}
              {user.address?.city && (
                <p className="text-gray-400 text-xs">
                  📍 {user.address.city}, {user.address.country}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/shop"
              className="bg-[#8cc63f] hover:bg-[#7db335] text-white font-bold text-xs px-6 py-3 rounded-full uppercase tracking-wider transition shadow-sm"
            >
              Shop Now
            </Link>
            <button
              onClick={() => {
                logout();
                toast.info("Logged out successfully!");
                navigate("/");
              }}
              className="bg-red-500 hover:bg-red-600 text-white font-bold text-xs px-6 py-3 rounded-full uppercase tracking-wider transition cursor-pointer shadow-sm"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Order History Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-gray-200 pb-4">
            <h3 className="text-xl font-bold text-gray-800 uppercase tracking-wide">
              Order History
            </h3>
            <span className="text-xs text-gray-500 font-semibold">
              Total Orders: {orders.length}
            </span>
          </div>

          {loadingOrders ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-[#8cc63f]"></div>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 border border-gray-100 rounded-xl space-y-3">
              <p className="text-gray-500 text-sm">You haven't placed any orders yet.</p>
              <Link
                to="/shop"
                className="inline-block bg-[#8cc63f] text-white text-xs font-bold px-6 py-2.5 rounded-full uppercase tracking-wider"
              >
                Browse Shop
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-xs transition"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4 mb-4">
                    <div>
                      <span className="text-xs text-gray-400 uppercase tracking-wider">
                        Order ID:
                      </span>
                      <p className="font-mono text-xs font-bold text-gray-800">{order._id}</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-400 uppercase tracking-wider">Date:</span>
                      <p className="text-xs font-semibold text-gray-700">
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-400 uppercase tracking-wider">
                        Payment:
                      </span>
                      <p className="text-xs font-semibold text-gray-700">
                        {order.paymentMethod}{" "}
                        <span
                          className={`text-[10px] ml-1 px-2 py-0.5 rounded-full font-bold ${
                            order.isPaid
                              ? "bg-green-100 text-green-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {order.isPaid ? "Paid" : "Pending"}
                        </span>
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-400 uppercase tracking-wider">
                        Status:
                      </span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span
                          className={`inline-block text-xs font-bold px-3 py-1 rounded-full uppercase ${
                            order.status === "Delivered"
                              ? "bg-green-100 text-green-800"
                              : order.status === "Cancelled"
                              ? "bg-red-100 text-red-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {order.status}
                        </span>
                        {order.status === "Pending" && (
                          <button
                            onClick={() => handleCancelOrder(order._id)}
                            className="text-[10px] text-red-500 hover:text-red-700 underline font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                    <div>
                      <span className="text-xs text-gray-400 uppercase tracking-wider">
                        Total Amount:
                      </span>
                      <p className="text-base font-bold text-[#8cc63f]">
                        ${Number(order.totalPrice).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {order.orderItems?.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 bg-[#fafafa] p-3 rounded-lg border border-gray-100"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 object-contain bg-white border border-gray-200 p-1 rounded"
                        />
                        <div className="space-y-0.5">
                          <p className="text-xs font-semibold text-gray-800 line-clamp-1">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-gray-500">
                            Qty: {item.quantity} × ${Number(item.price).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}