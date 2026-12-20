"use client";
import React, { useState } from "react";
import Link from "next/link";
import { X, ShoppingBag, Trash2, Shield, ArrowRight, CheckCircle2, ArrowLeft, CreditCard, Sparkles, Minus, Plus } from "lucide-react";
import confetti from "canvas-confetti";
import { initiateRazorpayPayment } from "@/lib/razorpay";
import { emitLiveSync, subscribeLiveSync } from "@/lib/liveSync";
import { useCurrency } from "@/context/CurrencyContext";
import AddressDropdownFields from "@/components/AddressDropdownFields";
import { validateIndianAddress } from "@/lib/indiaLocations";

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  cartNotice = "",
  onClearCartNotice,
  onUpdateQuantity,
  onRemoveCartItem,
}) {
  const [step, setStep] = useState("cart"); // 'cart' | 'checkout' | 'confirmed'
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const paymentMethod = "Razorpay (UPI, Cards, NetBanking)";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [placedOrderIds, setPlacedOrderIds] = useState([]);
  const [pendingOrderIds, setPendingOrderIds] = useState([]);
  const [publicPaymentSettings, setPublicPaymentSettings] = useState(null);
  const { formatPrice } = useCurrency();

  const loadPaymentSettings = React.useCallback(() => {
    fetch("/api/public/payment-settings", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          setPublicPaymentSettings(data.settings);
        }
      })
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    loadPaymentSettings();
    return subscribeLiveSync(["payment_settings", "all"], loadPaymentSettings);
  }, [loadPaymentSettings]);

  React.useEffect(() => {
    if (isOpen) {
      loadPaymentSettings();
    }
  }, [isOpen, loadPaymentSettings]);

  // Clear pendingOrderIds whenever cart contents/quantities change so retries never pay a stale order
  const cartSignature = cart.map((i) => `${i.id}:${i.quantity || 1}:${i.price}`).join("|");
  React.useEffect(() => {
    setPendingOrderIds([]);
    setError("");
  }, [cartSignature]);

  if (!isOpen) return null;

  const total = cart.reduce((acc, item) => acc + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0);
  const totalQty = cart.reduce((acc, item) => acc + (Number(item.quantity) || 1), 0);

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError("Please enter your full name and email address.");
      return;
    }
    const addrCheck = validateIndianAddress({
      streetAddress: address,
      city,
      state,
      pincode,
    });
    if (!addrCheck.valid) {
      setError(addrCheck.error || "Please complete a valid Indian shipping address.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      let createdOrderIds = pendingOrderIds;

      if (!createdOrderIds || createdOrderIds.length === 0) {
        const res = await fetch("/api/shop/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({
            customerName: name.trim(),
            customerEmail: email.trim().toLowerCase(),
            customerPhone: phone.trim(),
            shippingAddress: address.trim(),
            city: city.trim(),
            state: state.trim(),
            pincode: pincode.trim(),
            items: cart,
            paymentMethod,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to place order");
        }

        createdOrderIds = data.orderIds || [];
        setPendingOrderIds(createdOrderIds);
        emitLiveSync(["orders"]);
      }

      if (publicPaymentSettings && publicPaymentSettings.razorpayEnabled === false) {
        setError("Razorpay online checkout is currently paused by the atelier. Please try again shortly.");
        setLoading(false);
        return;
      }

      // Launch Razorpay Checkout immediately
      const primaryOrderId = createdOrderIds[0] || `AV-SHOP-${Date.now().toString().slice(-6)}`;
      await initiateRazorpayPayment({
        amount: total,
        orderId: primaryOrderId,
        orderIds: createdOrderIds,
        orderType: "shop_order",
        title: `Artiste Viva Order (${totalQty} item${totalQty > 1 ? 's' : ''})`,
        customerName: name.trim(),
        customerEmail: email.trim().toLowerCase(),
        customerPhone: phone.trim(),
        onSuccess: () => {
          setPlacedOrderIds(createdOrderIds);
          setPendingOrderIds([]);
          setStep("confirmed");
          cart.forEach((item) => onRemoveCartItem(item.id));
          confetti({ particleCount: 120, spread: 80, origin: { y: 0.55 } });
          emitLiveSync(["orders"]);
          setLoading(false);
        },
        onError: (rzpErr) => {
          setError(`Razorpay Payment Failed: ${rzpErr?.message || "Transaction could not be completed."} Order ${createdOrderIds.join(", ")} is saved — please retry payment.`);
          setLoading(false);
        },
        onDismiss: () => {
          setError(`Payment window closed before completion. Order ${createdOrderIds.join(", ")} is saved as unpaid — click Pay via Razorpay to retry.`);
          setLoading(false);
        },
      });
      return;
    } catch (err) {
      setError(err.message || "An error occurred while placing order.");
      setLoading(false);
    }
  };

  const handleResetAndClose = () => {
    setStep("cart");
    setError("");
    setPlacedOrderIds([]);
    setPendingOrderIds([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#FAF8F5] bg-paper-ruled border-l border-[#E8E1D4] h-full flex flex-col justify-between p-4 sm:p-6 text-left shadow-2xl overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-4 shrink-0">
          <div className="flex items-center gap-2">
            {step === "checkout" && (
              <button
                onClick={() => {
                  setPendingOrderIds([]);
                  setError("");
                  setStep("cart");
                }}
                className="p-1 text-[#6F6A60] hover:text-[#171717] mr-1 cursor-pointer"
                aria-label="Back to Cart"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <ShoppingBag className="w-5 h-5 text-[#8C6D2B]" />
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-serif text-[#171717] uppercase tracking-tight">
                {step === "cart" && `Shopping Bag (${cart.reduce((acc, item) => acc + (item.quantity || 1), 0)})`}
                {step === "checkout" && "Secure Checkout"}
                {step === "confirmed" && "Order Confirmed"}
              </h3>
              {step === "cart" && <span className="tag-mustard text-[10px]">IN BAG</span>}
              {step === "checkout" && <span className="tag-mint text-[10px]">ESCROW SECURE</span>}
              {step === "confirmed" && <span className="tag-coral text-[10px]">CONFIRMED</span>}
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-1 text-[#6F6A60] hover:text-[#171717] cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content View 1: Cart Items */}
        {step === "cart" && (
          <>
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {cartNotice && (
                <div className="p-3 bg-amber-50 border border-amber-300 text-amber-900 text-xs rounded-sm flex items-start justify-between gap-2 shadow-2xs">
                  <span className="leading-snug">{cartNotice}</span>
                  {onClearCartNotice && (
                    <button
                      type="button"
                      onClick={onClearCartNotice}
                      className="text-amber-800 hover:text-amber-950 font-bold shrink-0 cursor-pointer"
                      aria-label="Dismiss notice"
                    >
                      ×
                    </button>
                  )}
                </div>
              )}
              {cart.length === 0 ? (
                <div className="text-center py-16 space-y-3 text-[#6F6A60]">
                  <ShoppingBag className="w-12 h-12 stroke-[1] mx-auto text-[#E8E1D4]" />
                  <p className="text-sm">Your shopping bag is empty.</p>
                  <p className="text-xs text-[#6F6A60]/70">Explore handpicked art items and add them to your collection.</p>
                </div>
              ) : (
                cart.map((item) => {
                  const qty = Math.max(1, Number(item.quantity) || 1);
                  const unitPrice = Number(item.price) || 0;
                  const lineTotal = unitPrice * qty;
                  const rawStock = Number(item.stock);
                  const maxStock = rawStock > 0 ? rawStock : 50;
                  const imgSrc = item.image || item.images?.[0] || "/logo.png";
                  const itemName = item.name || item.title || "Original Artwork";
                  const artistName = item.artist || item.artisanName || "Artiste Viva Artisan";
                  const itemHref = `/shop/${item.slug || item.id}`;

                  return (
                    <div
                      key={item.id}
                      className="p-3 bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm flex items-start gap-3 sm:gap-4 shadow-2xs hover:border-[#B99A5B]/60 transition-colors"
                    >
                      <Link
                        href={itemHref}
                        onClick={handleResetAndClose}
                        className="relative shrink-0 block rounded-sm overflow-hidden border border-[#E8E1D4] bg-[#FAF8F2] hover:opacity-90 transition-opacity"
                        title={`Open ${itemName} in Shop`}
                      >
                        <img
                          src={imgSrc}
                          alt={itemName}
                          className="w-16 h-20 object-cover"
                        />
                        <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-sm bg-[#171717]/90 text-[#FACC15] font-mono text-[10px] font-black leading-none shadow-xs">
                          ×{qty}
                        </span>
                      </Link>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={itemHref}
                            onClick={handleResetAndClose}
                            className="min-w-0 flex-1 group block"
                            title={`Open ${itemName} in Shop`}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <h4 className="text-sm font-serif font-bold text-[#171717] group-hover:text-[#B99A5B] transition-colors truncate">
                                {itemName}
                              </h4>
                              <span className="shrink-0 px-1.5 py-0.5 bg-[#FAF8F2] border border-[#B99A5B]/50 text-[#8C6D2B] font-mono text-[10px] font-bold rounded-xs">
                                Qty {qty}
                              </span>
                            </div>
                            <p className="text-xs text-[#6F6A60] truncate">{artistName}</p>
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[#B99A5B] group-hover:underline mt-0.5 font-semibold">
                              <span>View Shop Profile</span>
                              <ArrowRight className="w-2.5 h-2.5" />
                            </span>
                          </Link>
                          <button
                            onClick={() => onRemoveCartItem(item.id)}
                            className="p-1 text-[#6F6A60] hover:text-red-600 cursor-pointer shrink-0"
                            title="Remove item"
                            aria-label={`Remove ${itemName}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div>
                            <p className="text-xs font-bold text-[#B99A5B]">
                              {formatPrice(lineTotal)}
                            </p>
                            <p className="text-[10px] font-mono text-[#6F6A60]">
                              {formatPrice(unitPrice)} × {qty} {qty === 1 ? "unit" : "units"}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-mono uppercase font-semibold text-[#6F6A60]">
                              Qty:
                            </span>
                            <div className="inline-flex items-center border border-[#E8E1D4] bg-[#FAF8F2] rounded-sm">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity?.(item.id, qty - 1)}
                                disabled={qty <= 1}
                                aria-label={`Decrease quantity for ${itemName}`}
                                className="w-6 h-6 flex items-center justify-center text-[#171717] hover:bg-[#E8E1D4]/60 disabled:opacity-35 cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span
                                className="w-7 text-center font-mono text-xs font-bold text-[#171717]"
                                aria-label="Selected quantity"
                              >
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity?.(item.id, qty + 1)}
                                disabled={qty >= maxStock}
                                aria-label={`Increase quantity for ${itemName}`}
                                className="w-6 h-6 flex items-center justify-center text-[#171717] hover:bg-[#E8E1D4]/60 disabled:opacity-35 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>

                        {rawStock > 0 && qty >= rawStock && (
                          <p className="text-[10px] font-mono text-amber-700">
                            Max available stock reached ({rawStock})
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Summary & Checkout */}
            {cart.length > 0 && (
              <div className="border-t border-[#E8E1D4] pt-4 space-y-4 shrink-0">
                <div className="space-y-2 text-xs text-[#6F6A60]">
                  <div className="flex justify-between">
                    <span>Subtotal ({totalQty} {totalQty === 1 ? "item" : "items"}):</span>
                    <span className="font-bold text-[#171717]">{formatPrice(total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span className="text-[#B99A5B] font-semibold">Insured Pan-India Delivery</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-[#6F6A60]">
                  <Shield className="w-3.5 h-3.5 text-[#B99A5B]" />
                  <span>100% Genuine Handmade Artwork • Insured Packaging</span>
                </div>

                <button
                  onClick={() => setStep("checkout")}
                  className="w-full btn-editorial-primary justify-center text-sm py-3.5 cursor-pointer"
                >
                  <span>PROCEED TO CHECKOUT ({formatPrice(total)})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}

        {/* Content View 2: Checkout Form */}
        {step === "checkout" && (
          <form onSubmit={handleSubmitOrder} className="flex-1 flex flex-col justify-between py-4 space-y-4">
            <div className="space-y-4 overflow-y-auto pr-1">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm">
                  {error}
                </div>
              )}

              <div className="bg-[#FFFFFF] p-4 border border-[#E8E1D4] rounded-sm space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs uppercase tracking-wider text-[#B99A5B] font-bold">
                    Order Summary ({totalQty} {totalQty === 1 ? "item" : "items"})
                  </h4>
                  <span className="text-xs font-bold text-[#171717]">{formatPrice(total)}</span>
                </div>
                <div className="divide-y divide-[#E8E1D4]/70 text-xs">
                  {cart.map((item) => {
                    const qty = Math.max(1, Number(item.quantity) || 1);
                    const unitPrice = Number(item.price) || 0;
                    const itemHref = `/shop/${item.slug || item.id}`;
                    return (
                      <div key={item.id} className="py-1.5 flex items-center justify-between gap-2">
                        <Link
                          href={itemHref}
                          onClick={handleResetAndClose}
                          className="text-[#171717] hover:text-[#B99A5B] transition-colors truncate"
                        >
                          {item.name || item.title} <strong className="font-mono text-[#8C6D2B]">× {qty}</strong>
                        </Link>
                        <span className="font-mono font-semibold text-[#171717] shrink-0">
                          {formatPrice(unitPrice * qty)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#FFFFFF] p-4 border border-[#E8E1D4] rounded-sm space-y-3">
                <h4 className="text-xs uppercase tracking-wider text-[#B99A5B] font-bold">1. Customer Contact</h4>
                <div>
                  <label className="block text-[11px] text-[#6F6A60] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-[#B99A5B]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#6F6A60] mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="priya@example.com"
                      className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-[#B99A5B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6F6A60] mb-1">Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-[#B99A5B]"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-[#FFFFFF] p-4 border border-[#E8E1D4] rounded-sm space-y-3">
                <h4 className="text-xs uppercase tracking-wider text-[#B99A5B] font-bold">2. Shipping Address</h4>
                <AddressDropdownFields
                  streetAddress={address}
                  onStreetAddressChange={setAddress}
                  city={city}
                  onCityChange={setCity}
                  state={state}
                  onStateChange={setState}
                  pincode={pincode}
                  onPincodeChange={setPincode}
                  streetLabel="Street Address *"
                  streetPlaceholder="Apartment, building, street, area..."
                  compact={true}
                />
              </div>

              <div className="bg-[#FFFFFF] p-4 border border-[#E8E1D4] rounded-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs uppercase tracking-wider text-[#B99A5B] font-bold">3. Payment Gateway</h4>
                  {(!publicPaymentSettings || publicPaymentSettings.escrowBadgeEnabled) && (
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-xs border border-emerald-200">
                      ESCROW PROTECTED
                    </span>
                  )}
                </div>
                <div className="space-y-2 text-xs">
                  {publicPaymentSettings?.razorpayEnabled === false ? (
                    <div className="p-3 border border-amber-300 bg-amber-50 text-amber-900 rounded-sm text-xs">
                      Razorpay online checkout is currently paused by the atelier. Please check back shortly.
                    </div>
                  ) : (
                    <div className="p-3 border border-[#B99A5B] bg-[#B99A5B]/10 text-[#171717] rounded-sm flex items-start gap-3 shadow-xs">
                      <CreditCard className="w-4 h-4 text-[#B99A5B] shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-[#171717]">Razorpay Secure Checkout</span>
                          <span className="tag-mustard text-[9px] font-bold">INSTANT</span>
                        </div>
                        <p className="text-[11px] text-[#6F6A60] mt-0.5">
                          Pay securely via UPI (GPay, PhonePe, Paytm), Cards, or NetBanking inside Razorpay.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-[#6F6A60] pt-1">
                  🔒 Payments are processed securely through Razorpay and verified automatically on the server.
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <div className="border-t border-[#E8E1D4] pt-4 shrink-0">
              <button
                type="submit"
                disabled={loading || publicPaymentSettings?.razorpayEnabled === false}
                className="w-full btn-editorial-primary justify-center text-sm py-3.5 cursor-pointer disabled:opacity-50"
              >
                {loading
                  ? "Connecting to Razorpay..."
                  : `PAY VIA RAZORPAY (${formatPrice(total)})`}
              </button>
            </div>
          </form>
        )}

        {/* Content View 3: Confirmed Screen */}
        {step === "confirmed" && (
          <div className="text-center py-12 space-y-6 my-auto">
            <div className="w-16 h-16 rounded-full bg-[#B99A5B]/20 border border-[#B99A5B] text-[#B99A5B] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h4 className="text-2xl font-serif font-bold text-[#171717]">
                Shop Order Placed!
              </h4>
              <p className="text-xs text-[#6F6A60] mt-1">
                Thank you for supporting master Indian artisans.
              </p>
            </div>

            <div className="bg-[#FFFFFF] p-4 border border-[#E8E1D4] rounded-sm max-w-sm mx-auto space-y-2 text-left">
              <span className="text-[10px] uppercase tracking-wider text-[#6F6A60] font-semibold">
                Permanent Order ID(s):
              </span>
              <div className="flex flex-wrap gap-2">
                {placedOrderIds.map((id) => (
                  <span key={id} className="font-mono text-sm font-bold text-[#B99A5B] bg-[#FAF8F2] px-2.5 py-1 border border-[#B99A5B]/30 rounded-sm">
                    {id}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-[#6F6A60] pt-2 border-t border-[#E8E1D4]">
                Customer: <strong>{name}</strong> ({email})
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <Link
                href="/dashboard?tab=shop"
                onClick={handleResetAndClose}
                className="btn-editorial-primary w-full justify-center text-xs py-3"
              >
                <Sparkles className="w-4 h-4" />
                <span>Track Order in Customer Dashboard</span>
              </Link>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="btn-editorial-secondary w-full justify-center text-xs py-2.5"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
