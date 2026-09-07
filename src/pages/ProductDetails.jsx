import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useCart } from "../CartContext";
import { useAuth } from "../AuthContext";
import { toast } from "react-toastify";
import { productAPI } from "../services/api";

export default function ProductDetails() {
  const { id } = useParams();
  const [qty, setQty] = useState(1);
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("description");

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [sidebarFeatured, setSidebarFeatured] = useState([]);

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const loadData = async () => {
      try {
        const res = await productAPI.getById(id);
        if (isMounted && res?.data) {
          setProduct(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch product:", err);
      } finally {
        if (isMounted) setLoading(false);
      }

      try {
        const allRes = await productAPI.getAll({ limit: 10 });
        if (isMounted && allRes?.data) {
          const others = allRes.data.filter((p) => p._id !== id && p.id !== parseInt(id));
          setRelatedProducts(others.slice(0, 3));
          setSidebarFeatured(others.slice(3, 6));
        }
      } catch (err) {
        console.error("Failed to fetch catalog:", err);
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.warning("Please login to write a review!");
      return;
    }
    if (!reviewComment.trim()) {
      toast.error("Please enter a review comment.");
      return;
    }

    try {
      setSubmittingReview(true);
      const prodId = product?._id || id;
      await productAPI.createReview(prodId, {
        rating: reviewRating,
        comment: reviewComment,
      });
      toast.success("Review submitted successfully!");
      setReviewComment("");
      // Reload product details to get updated reviews
      const updated = await productAPI.getById(prodId);
      if (updated?.data) {
        setProduct(updated.data);
      }
    } catch (err) {
      toast.error(err.message || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#8cc63f]"></div>
      </div>
    );
  }

  const currentProduct = product || {
    id: id || "1",
    name: "Product Not Found",
    price: 0,
    category: "General",
    image: "https://htmlbeans.com/html/petshop/images/img44.jpg",
    description: "The requested product could not be loaded from the database.",
    reviews: [],
  };

  const prodId = currentProduct._id || currentProduct.id;
  const reviewsList = currentProduct.reviews || [];

  return (
    <div className="animate-fadeIn py-16 bg-white min-h-screen font-sans text-left">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* --- BREADCRUMB NAVIGATION --- */}
        <div className="text-xs text-gray-400 mb-10 select-none">
          <Link to="/" className="hover:text-[#8cc63f] transition">
            Home
          </Link>
          <span className="mx-2">&gt;</span>
          <Link to="/shop" className="hover:text-[#8cc63f] transition">
            Shop
          </Link>
          <span className="mx-2">&gt;</span>
          <span className="text-gray-600">{currentProduct.name}</span>
        </div>

        {/* --- MAIN PAGE CONTENT GRID OVERVIEW --- */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          {/* LEFT SIDE: PRODUCT DETAILS, TABS & RELATED PRODUCTS */}
          <div className="lg:col-span-3 space-y-16">
            {/* Top Product Hero Card Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
              {/* Left Image Frame */}
              <div className="border border-gray-200 p-6 bg-white flex items-center justify-center">
                <img
                  src={currentProduct.image}
                  alt={currentProduct.name}
                  className="max-w-full h-auto object-contain max-h-[350px]"
                />
              </div>

              {/* Right Specs Info */}
              <div className="space-y-4">
                <h1 className="text-2xl font-bold text-gray-800 tracking-wide leading-tight">
                  {currentProduct.name}
                </h1>

                <div className="flex items-center gap-2 text-xs">
                  <div className="text-amber-400 flex">
                    {"★".repeat(Math.round(currentProduct.rating || 5))}
                  </div>
                  <span className="text-gray-300">|</span>
                  <span className="text-gray-400">
                    ( {reviewsList.length} customer review{reviewsList.length !== 1 ? "s" : ""} )
                  </span>
                </div>

                <div className="text-2xl font-bold text-[#8cc63f] pt-1 flex items-center gap-3">
                  <span>${Number(currentProduct.price).toFixed(2)}</span>
                  {currentProduct.oldPrice && (
                    <span className="line-through text-gray-400 text-sm font-normal">
                      ${Number(currentProduct.oldPrice).toFixed(2)}
                    </span>
                  )}
                </div>

                <p className="text-gray-400 text-xs md:text-sm leading-relaxed font-light">
                  {currentProduct.description ||
                    "Formulated directly with non-GMO proteins, real vegetables, and enriched functional lipids ensuring complete vitality."}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                      Qty:
                    </span>
                    <div className="flex border border-gray-200 items-center bg-white">
                      <button
                        onClick={() => setQty(Math.max(1, qty - 1))}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-500 font-bold text-sm transition cursor-pointer select-none"
                      >
                        -
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-gray-700">{qty}</span>
                      <button
                        onClick={() => setQty(qty + 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-500 font-bold text-sm transition cursor-pointer select-none"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      addToCart({
                        id: prodId,
                        _id: prodId,
                        name: currentProduct.name,
                        price: currentProduct.price,
                        image: currentProduct.image,
                        quantity: qty,
                      });
                      toast.success(`${currentProduct.name} added to cart successfully!`);
                    }}
                    disabled={currentProduct.soldOut}
                    className={`text-white text-[11px] font-bold px-7 py-2.5 transition duration-300 uppercase tracking-widest shadow-2xs ${
                      currentProduct.soldOut
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-[#222] hover:bg-[#8cc63f] cursor-pointer"
                    }`}
                  >
                    {currentProduct.soldOut ? "Sold Out" : "Add To Cart"}
                  </button>
                </div>

                <div className="text-[11px] text-gray-400 space-y-1.5 pt-6 border-t border-gray-100">
                  <p>
                    <span className="font-bold text-gray-700 uppercase tracking-wide">Category:</span>{" "}
                    {currentProduct.category}
                  </p>
                  <p>
                    <span className="font-bold text-gray-700 uppercase tracking-wide">Status:</span>{" "}
                    {currentProduct.soldOut ? "Out of Stock" : "In Stock"}
                  </p>
                </div>
              </div>
            </div>

            {/* Description & Reviews Section Tabs */}
            <div className="mt-12">
              <div className="flex gap-1 border-b border-gray-200">
                <button
                  onClick={() => setActiveTab("description")}
                  className={`text-xs font-bold uppercase tracking-wider px-5 py-3 transition relative cursor-pointer ${
                    activeTab === "description"
                      ? "text-[#8cc63f] border-b-2 border-[#8cc63f] -mb-[2px]"
                      : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  Description
                </button>
                <button
                  onClick={() => setActiveTab("reviews")}
                  className={`text-xs font-bold uppercase tracking-wider px-5 py-3 transition relative cursor-pointer ${
                    activeTab === "reviews"
                      ? "text-[#8cc63f] border-b-2 border-[#8cc63f] -mb-[2px]"
                      : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  Reviews ({reviewsList.length})
                </button>
              </div>

              <div className="border border-t-0 border-gray-200 p-6 md:p-8 bg-white text-xs md:text-sm text-gray-500 font-light leading-relaxed">
                {activeTab === "description" ? (
                  <div className="space-y-4">
                    <p>
                      {currentProduct.description ||
                        "Carefully formulated specifically for pet wellness, using certified quality ingredients to ensure maximum nutrition and taste."}
                    </p>
                    <p className="pt-2">
                      <span className="font-semibold text-gray-700">Suitable for :</span>{" "}
                      {currentProduct.category}
                    </p>
                    <p>
                      <span className="font-semibold text-gray-700">Quality Guarantee :</span> 100%
                      Organic and Natural certified standards
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {reviewsList.length === 0 ? (
                      <p className="text-gray-400 italic">No reviews yet. Be the first to review!</p>
                    ) : (
                      <div className="space-y-4 divide-y divide-gray-100">
                        {reviewsList.map((rev, idx) => (
                          <div key={idx} className="pt-3 first:pt-0">
                            <div className="flex items-center justify-between">
                              <h4 className="font-bold text-gray-800 text-sm">{rev.name}</h4>
                              <div className="text-amber-400 text-xs">
                                {"★".repeat(rev.rating || 5)}
                              </div>
                            </div>
                            <p className="text-gray-600 text-xs mt-1">{rev.comment}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add Review Form */}
                    <div className="pt-6 border-t border-gray-100">
                      <h4 className="font-bold text-gray-800 text-sm uppercase tracking-wide mb-3">
                        Add a Review
                      </h4>
                      <form onSubmit={handleReviewSubmit} className="space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">
                            Rating:
                          </label>
                          <select
                            value={reviewRating}
                            onChange={(e) => setReviewRating(Number(e.target.value))}
                            className="border border-gray-300 p-2 text-xs rounded-sm focus:outline-none focus:border-[#8cc63f]"
                          >
                            <option value="5">5 - Excellent</option>
                            <option value="4">4 - Good</option>
                            <option value="3">3 - Average</option>
                            <option value="2">2 - Poor</option>
                            <option value="1">1 - Terrible</option>
                          </select>
                        </div>
                        <div>
                          <textarea
                            placeholder="Write your review here..."
                            rows="3"
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            className="w-full border border-gray-300 p-3 text-xs focus:outline-none focus:border-[#8cc63f] rounded-sm"
                            required
                          ></textarea>
                        </div>
                        <button
                          type="submit"
                          disabled={submittingReview}
                          className="bg-[#8cc63f] hover:bg-[#7db335] text-white text-xs font-bold uppercase tracking-wider px-6 py-2.5 rounded-full transition shadow-sm cursor-pointer"
                        >
                          {submittingReview ? "Submitting..." : "Submit Review"}
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Related Products Grid Module */}
            {relatedProducts.length > 0 && (
              <div className="border-t border-gray-100 pt-12">
                <h2 className="text-xl font-bold text-center text-gray-800 mb-10 tracking-wide">
                  Related Products
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {relatedProducts.map((prod) => {
                    const rId = prod._id || prod.id;
                    return (
                      <div key={rId} className="bg-white flex flex-col text-left">
                        <div className="border border-gray-200 p-4 aspect-[4/5] flex items-center justify-center bg-white mb-4">
                          <Link to={`/shop/product/${rId}`}>
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="max-h-full max-w-full object-contain hover:scale-105 transition duration-300"
                            />
                          </Link>
                        </div>
                        <div className="space-y-1 px-1">
                          <h4 className="font-bold text-gray-800 text-sm hover:text-[#8cc63f] transition duration-200">
                            <Link to={`/shop/product/${rId}`}>{prod.name}</Link>
                          </h4>
                          <div className="flex items-center gap-2 text-xs font-bold text-[#8cc63f]">
                            {prod.oldPrice && (
                              <span className="text-gray-400 line-through font-normal">
                                ${Number(prod.oldPrice).toFixed(2)}
                              </span>
                            )}
                            <span>${Number(prod.price).toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT SIDE: DYNAMIC SIDEBAR */}
          <aside className="space-y-10 border-l border-gray-100 lg:pl-8 font-sans">
            {/* Widget: Categories Count Index */}
            <div className="space-y-4">
              <h3 className="font-bold text-gray-800 text-base tracking-wide uppercase">
                Categories
              </h3>
              <ul className="space-y-2.5 text-xs font-medium text-gray-500">
                {[
                  { label: "Dogs", count: 30 },
                  { label: "Cats", count: 46 },
                  { label: "Birds", count: 58 },
                  { label: "Cages", count: 20 },
                  { label: "Foods", count: 62 },
                ].map((cat, idx) => (
                  <li key={idx} className="flex items-center">
                    <span className="text-gray-300 text-[10px] mr-2">&gt;</span>
                    <Link to="/shop" className="hover:text-[#8cc63f] transition">
                      {cat.label} <span className="text-gray-400 font-normal">[{cat.count}]</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Widget: Featured Products */}
            {sidebarFeatured.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-bold text-gray-800 text-base tracking-wide uppercase">
                  Featured Products
                </h3>
                <div className="space-y-4">
                  {sidebarFeatured.map((fp) => {
                    const sfId = fp._id || fp.id;
                    return (
                      <div key={sfId} className="flex items-center gap-3 bg-white">
                        <div className="w-14 h-14 border border-gray-200 flex-shrink-0 p-1 bg-white">
                          <img
                            src={fp.image}
                            alt={fp.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="space-y-0.5">
                          <div className="text-[10px] text-yellow-400 flex">★★★★★</div>
                          <h4 className="font-semibold text-gray-700 text-xs hover:text-[#8cc63f] transition line-clamp-1">
                            <Link to={`/shop/product/${sfId}`}>{fp.name}</Link>
                          </h4>
                          <p className="text-xs font-bold text-[#8cc63f]">
                            ${Number(fp.price).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}