import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../CartContext";
import { useAuth } from "../AuthContext";
import { toast } from "react-toastify";
import { orderAPI } from "../services/api";

export default function Checkout() {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    company: "",
    country: "United States",
    address: "",
    apartment: "",
    city: "",
    state: "",
    postalCode: "",
    phone: "",
    email: "",
    paymentMethod: "Cash on Delivery",
  });

  const [submitting, setSubmitting] = useState(false);

  // Pre-fill if user exists
  useEffect(() => {
    if (user) {
      const names = (user.name || "").split(" ");
      setFormData((prev) => ({
        ...prev,
        firstName: names[0] || "",
        lastName: names.slice(1).join(" ") || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address?.street || "",
        city: user.address?.city || "",
        state: user.address?.state || "",
        postalCode: user.address?.postalCode || "",
        country: user.address?.country || "United States",
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const subTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const tax = subTotal * 0.1; // 10% tax
  const total = subTotal + tax;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      toast.warning("Your cart is empty! Please add products before checking out.");
      return;
    }

    if (!user) {
      toast.warning("Please login to place your order!");
      navigate("/login");
      return;
    }

    try {
      setSubmitting(true);

      const orderData = {
        orderItems: cart.map((item) => ({
          product: item._id || item.id,
          name: item.name,
          image: item.image,
          price: item.price,
          quantity: item.quantity,
        })),
        shippingAddress: {
          fullName: `${formData.firstName} ${formData.lastName}`.trim(),
          email: formData.email,
          phone: formData.phone,
          address: formData.apartment
            ? `${formData.address}, ${formData.apartment}`
            : formData.address,
          city: formData.city,
          postalCode: formData.postalCode,
          country: formData.country,
        },
        paymentMethod: formData.paymentMethod,
        itemsPrice: Number(subTotal.toFixed(2)),
        shippingPrice: 0,
        taxPrice: Number(tax.toFixed(2)),
        totalPrice: Number(total.toFixed(2)),
      };

      const res = await orderAPI.create(orderData);
      if (res?.success) {
        clearCart();
        toast.success("Order placed successfully! 🐾");
        navigate("/profile");
      } else {
        toast.error(res?.message || "Could not place order");
      }
    } catch (err) {
      toast.error(err.message || "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fadeIn bg-white pb-20 font-sans text-left">
      {/* Page Banner */}
      <div
        className="relative h-[35vh] bg-cover bg-center flex items-center justify-center text-center px-4 mb-16 border-b border-gray-100"
        style={{
          backgroundImage: `url('https://htmlbeans.com/html/petshop/images/img33.jpg')`,
        }}
      >
        <div className="absolute inset-0 bg-black/10"></div>
        <h1 className="relative z-10 text-white text-4xl md:text-5xl font-bold tracking-widest uppercase drop-shadow-xs">
          Checkout
        </h1>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {!user && (
          <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-between">
            <span className="text-amber-800 text-sm">
              Already have an account? Log in for faster checkout.
            </span>
            <Link
              to="/login"
              className="bg-[#8cc63f] text-white text-xs font-bold px-4 py-2 rounded-full uppercase"
            >
              Login
            </Link>
          </div>
        )}

        <form className="flex flex-col lg:flex-row gap-10" onSubmit={handleSubmit}>
          {/* Billing Details */}
          <div className="w-full lg:w-1/2 space-y-6">
            <h2 className="text-base font-bold text-gray-800 uppercase tracking-wide border-b border-gray-200 pb-3 mb-6">
              Billing Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div>
                <label className="block text-gray-500 font-semibold mb-2">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-200 focus:border-[#8cc63f] focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-500 font-semibold mb-2">Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-200 focus:border-[#8cc63f] focus:outline-none"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-gray-500 font-semibold mb-2">Company Name</label>
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-200 focus:border-[#8cc63f] focus:outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-gray-500 font-semibold mb-2">Country *</label>
                <select
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-200 focus:border-[#8cc63f] focus:outline-none"
                  required
                >
                  <option>United States</option>
                  <option>United Kingdom</option>
                  <option>Australia</option>
                  <option>India</option>
                  <option>Canada</option>
                  <option>Germany</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-gray-500 font-semibold mb-2">Street Address *</label>
                <input
                  type="text"
                  name="address"
                  placeholder="House number and street name"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-200 focus:border-[#8cc63f] focus:outline-none mb-3"
                  required
                />
                <input
                  type="text"
                  name="apartment"
                  placeholder="Apartment, suite, unit etc. (optional)"
                  value={formData.apartment}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-200 focus:border-[#8cc63f] focus:outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-gray-500 font-semibold mb-2">Town / City *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-200 focus:border-[#8cc63f] focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-500 font-semibold mb-2">State / Province *</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-200 focus:border-[#8cc63f] focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-500 font-semibold mb-2">Postcode / ZIP *</label>
                <input
                  type="text"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-200 focus:border-[#8cc63f] focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-500 font-semibold mb-2">Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-200 focus:border-[#8cc63f] focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-500 font-semibold mb-2">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-200 focus:border-[#8cc63f] focus:outline-none"
                  required
                />
              </div>
            </div>
          </div>

          {/* Order Summary & Payment */}
          <div className="w-full lg:w-1/2">
            <div className="space-y-8 pt-4">
              {/* Your Order Table */}
              <div className="space-y-5">
                <h2 className="text-base font-bold text-gray-800 uppercase tracking-wide text-left">
                  Your Order
                </h2>
                <div className="border border-gray-200 bg-white">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="text-gray-700 text-xs font-bold bg-white border-b border-gray-200">
                        <th className="p-4 pl-6">Products</th>
                        <th className="p-4 pr-6 text-right w-44">Total</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs text-gray-600 font-medium">
                      {cart.length === 0 ? (
                        <tr>
                          <td colSpan="2" className="p-4 text-center text-gray-400">
                            No items in cart.{" "}
                            <Link to="/shop" className="text-[#8cc63f] underline">
                              Go Shopping
                            </Link>
                          </td>
                        </tr>
                      ) : (
                        cart.map((item, idx) => (
                          <tr key={idx} className="border-b border-gray-100">
                            <td className="p-4 pl-6 text-gray-600">
                              {item.name} × {item.quantity}
                            </td>
                            <td className="p-4 pr-6 text-right font-semibold text-gray-700">
                              ${(item.price * item.quantity).toFixed(2)}
                            </td>
                          </tr>
                        ))
                      )}
                      <tr className="border-b border-gray-100 bg-white">
                        <td className="p-4 pl-6 text-gray-700 font-bold">Sub-Total</td>
                        <td className="p-4 pr-6 text-right font-bold text-gray-800 text-sm">
                          ${subTotal.toFixed(2)}
                        </td>
                      </tr>
                      <tr className="border-b border-gray-100 bg-white">
                        <td className="p-4 pl-6 text-gray-700 font-bold">Tax (10%)</td>
                        <td className="p-4 pr-6 text-right font-bold text-gray-800 text-sm">
                          ${tax.toFixed(2)}
                        </td>
                      </tr>
                      <tr className="bg-white">
                        <td className="p-4 pl-6 text-gray-700 font-bold">Total</td>
                        <td className="p-4 pr-6 text-right font-bold text-[#8cc63f] text-base">
                          ${total.toFixed(2)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-5">
                <h2 className="text-base font-bold text-gray-800 uppercase tracking-wide text-left">
                  Payment Method
                </h2>

                {/* Payment Options Container */}
                <div className="bg-[#fcfbf9] border border-gray-200 p-6 md:p-8 space-y-6 text-left">
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 text-xs font-bold text-gray-800 cursor-pointer uppercase tracking-wide">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="Cash on Delivery"
                        checked={formData.paymentMethod === "Cash on Delivery"}
                        onChange={handleChange}
                        className="accent-[#8cc63f]"
                      />
                      <span>Cash on Delivery</span>
                    </label>
                    <p className="text-[11px] text-gray-400 font-light pl-6 leading-relaxed">
                      Pay easily with cash upon package delivery right at your doorstep.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center gap-3 text-xs font-bold text-gray-800 cursor-pointer uppercase tracking-wide">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="Credit Card"
                        checked={formData.paymentMethod === "Credit Card"}
                        onChange={handleChange}
                        className="accent-[#8cc63f]"
                      />
                      <span>Credit Card / Debit Card</span>
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-3 text-xs font-bold text-gray-800 cursor-pointer uppercase tracking-wide">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="PayPal"
                        checked={formData.paymentMethod === "PayPal"}
                        onChange={handleChange}
                        className="accent-[#8cc63f]"
                      />
                      <span>Paypal</span>
                    </label>
                    <img
                      src="https://htmlbeans.com/html/petshop/images/icon02.png"
                      alt="PayPal Cards accepted"
                      className="h-5 object-contain ml-1"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4 border-t border-gray-100">
                    <button
                      type="submit"
                      disabled={submitting || cart.length === 0}
                      className="bg-[#00b2ff] hover:bg-[#009ed4] text-white font-bold text-[10px] px-10 py-3.5 rounded-full uppercase tracking-widest transition-all duration-300 cursor-pointer shadow-2xs disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {submitting ? "Placing Order..." : "Place Your Order"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}