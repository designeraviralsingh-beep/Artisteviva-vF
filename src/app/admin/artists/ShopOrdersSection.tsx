"use client";
import React, { useState } from "react";
import Link from "next/link";
import {
  Package,
  Search,
  CheckCircle2,
  Clock,
  Truck,
  AlertCircle,
  XCircle,
  Check,
  ChevronRight,
  User,
  CreditCard,
  History,
  ExternalLink,
  ShieldCheck,
  RotateCcw,
  MapPin,
  Calendar,
  X,
} from "lucide-react";
import type { ShopOrder } from "@/lib/db";
import { emitLiveSync, subscribeLiveSync } from "@/lib/liveSync";

interface Props {
  initialOrders: ShopOrder[];
  initialStats: any;
  ownerEmail: string;
}

export default function ShopOrdersSection({ initialOrders, initialStats, ownerEmail }: Props) {
  const [orders, setOrders] = useState<ShopOrder[]>(initialOrders);
  const [stats, setStats] = useState<any>(initialStats);

  React.useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  React.useEffect(() => {
    setStats(initialStats);
  }, [initialStats]);
  const [currentSection, setCurrentSection] = useState<
    "order_placed" | "out_for_delivery" | "failed" | "completed"
  >("order_placed");

  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  // Modals
  const [selectedOrder, setSelectedOrder] = useState<ShopOrder | null>(null);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);

  // Action Modals
  const [actionType, setActionType] = useState<"dispatch" | "deliver" | "fail" | "refund" | "update_completion_time" | null>(null);
  const [actionOrder, setActionOrder] = useState<ShopOrder | null>(null);
  const [courierNameInput, setCourierNameInput] = useState<string>("BlueDart Express");
  const [trackingIdInput, setTrackingIdInput] = useState<string>("");
  const [dispatchDateInput, setDispatchDateInput] = useState<string>(new Date().toISOString().split("T")[0]);
  const [deliveryDateInput, setDeliveryDateInput] = useState<string>(new Date().toISOString().split("T")[0]);
  const [completionTimeInput, setCompletionTimeInput] = useState<string>("");
  const [failureReasonInput, setFailureReasonInput] = useState<string>("");
  const [refundStatusInput, setRefundStatusInput] = useState<"requested" | "processing" | "refunded" | "rejected">("processing");
  const [refundAmountInput, setRefundAmountInput] = useState<number>(0);
  const [refundNotesInput, setRefundNotesInput] = useState<string>("");
  const [actionNotesInput, setActionNotesInput] = useState<string>("");
  const [submittingAction, setSubmittingAction] = useState(false);
  const [actionError, setActionError] = useState("");

  const refreshOrders = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/orders/shop?status=all", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setOrders(data.orders || []);
        setStats(data.stats || {});
      }
    } catch (err) {
      console.error("Failed to refresh shop orders:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    return subscribeLiveSync(["orders", "all"], refreshOrders);
  }, [refreshOrders]);

  // Filter orders by active subsection
  const sectionOrders = orders.filter((ord) => {
    switch (currentSection) {
      case "order_placed":
        return ord.status === "order_placed";
      case "out_for_delivery":
        return ord.status === "out_for_delivery";
      case "failed":
        return ord.status === "failed";
      case "completed":
        return ord.status === "completed";
      default:
        return true;
    }
  });

  // Apply search query
  const filteredOrders = sectionOrders.filter((ord) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      ord.orderId.toLowerCase().includes(q) ||
      ord.customerName.toLowerCase().includes(q) ||
      ord.customerEmail.toLowerCase().includes(q) ||
      ord.productName.toLowerCase().includes(q) ||
      ord.artistName.toLowerCase().includes(q) ||
      (ord.trackingId && ord.trackingId.toLowerCase().includes(q))
    );
  });

  // Open action modal
  const openActionModal = (type: "dispatch" | "deliver" | "fail" | "refund" | "update_completion_time", order: ShopOrder) => {
    setActionType(type);
    setActionOrder(order);
    setActionError("");
    setActionNotesInput("");
    setCompletionTimeInput(order.estimatedDeliveryTime || "");

    if (type === "dispatch") {
      setCourierNameInput(order.courierName || "BlueDart Express");
      setTrackingIdInput(order.trackingId || "");
      setDispatchDateInput(new Date().toISOString().split("T")[0]);
    } else if (type === "deliver") {
      setDeliveryDateInput(new Date().toISOString().split("T")[0]);
    } else if (type === "fail") {
      setFailureReasonInput(order.failureReason || "");
    } else if (type === "refund") {
      setRefundStatusInput(order.refundStatus === "none" ? "requested" : order.refundStatus);
      setRefundAmountInput(order.refundAmount || order.totalAmount);
      setRefundNotesInput(order.refundNotes || "");
    }
  };

  const handleExecuteAction = async () => {
    if (!actionOrder || !actionType) return;
    setSubmittingAction(true);
    setActionError("");

    const payload: any = {
      action: actionType,
      notes: actionNotesInput.trim(),
    };

    if (actionType === "dispatch") {
      if (!courierNameInput.trim()) {
        setActionError("Courier name is required for dispatch");
        setSubmittingAction(false);
        return;
      }
      payload.courierName = courierNameInput.trim();
      payload.trackingId = trackingIdInput.trim();
      payload.dispatchDate = new Date(dispatchDateInput).toISOString();
    } else if (actionType === "deliver") {
      payload.deliveryDate = new Date(deliveryDateInput).toISOString();
    } else if (actionType === "fail") {
      if (!failureReasonInput.trim()) {
        setActionError("A failure reason is required");
        setSubmittingAction(false);
        return;
      }
      payload.failureReason = failureReasonInput.trim();
    } else if (actionType === "refund") {
      payload.refundStatus = refundStatusInput;
      payload.refundAmount = Number(refundAmountInput) || 0;
      payload.refundNotes = refundNotesInput.trim();
    } else if (actionType === "update_completion_time") {
      payload.estimatedDeliveryTime = completionTimeInput.trim();
    }

    try {
      const res = await fetch(`/api/admin/orders/shop/${actionOrder.orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");

      setActionType(null);
      setActionOrder(null);
      emitLiveSync(["orders"]);
      await refreshOrders();
    } catch (err: any) {
      setActionError(err.message || "Failed to execute action");
    } finally {
      setSubmittingAction(false);
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* 1. Permanent Stats & Reporting Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-[#FFFFFF] p-3.5 border border-[#E8E1D4] rounded-sm shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-[#6F6A60] tracking-wider block">Total Orders</span>
          <span className="text-xl font-bold font-serif text-[#171717]">{stats?.totalOrders || 0}</span>
        </div>
        <div className="bg-[#FFFFFF] p-3.5 border border-[#E8E1D4] rounded-sm shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-amber-700 tracking-wider block">Order Placed</span>
          <span className="text-xl font-bold font-serif text-amber-800">{stats?.orderPlaced || 0}</span>
        </div>
        <div className="bg-[#FFFFFF] p-3.5 border border-[#E8E1D4] rounded-sm shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-blue-700 tracking-wider block">Out for Delivery</span>
          <span className="text-xl font-bold font-serif text-blue-800">{stats?.outForDelivery || 0}</span>
        </div>
        <div className="bg-[#FFFFFF] p-3.5 border border-[#E8E1D4] rounded-sm shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider block">Order Completed</span>
          <span className="text-xl font-bold font-serif text-emerald-800">{stats?.completed || 0}</span>
        </div>
        <div className="bg-[#FFFFFF] p-3.5 border border-[#E8E1D4] rounded-sm shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-red-700 tracking-wider block">Failed Orders</span>
          <span className="text-xl font-bold font-serif text-red-800">{stats?.failed || 0}</span>
        </div>
      </div>

      {/* 2. Subsections & Search Bar */}
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-3 rounded-sm shadow-2xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[#E8E1D4] pb-3">
          <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
            {[
              { id: "order_placed", label: "Order Placed", count: stats?.orderPlaced || 0 },
              { id: "out_for_delivery", label: "Out for Delivery", count: stats?.outForDelivery || 0 },
              { id: "failed", label: "Failed Orders", count: stats?.failed || 0 },
              { id: "completed", label: "Order Completed", count: stats?.completed || 0 },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCurrentSection(tab.id as any)}
                className={`px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 ${
                  currentSection === tab.id
                    ? "bg-[#B99A5B] text-[#171717] font-bold shadow-xs"
                    : "text-[#6F6A60] hover:text-[#171717] hover:bg-[#FAF8F2]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    currentSection === tab.id
                      ? "bg-[#171717] text-[#FAF8F2]"
                      : "bg-[#FAF8F2] text-[#6F6A60] border border-[#E8E1D4]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <button
            onClick={refreshOrders}
            disabled={loading}
            className="text-xs text-[#6F6A60] hover:text-[#171717] underline cursor-pointer"
          >
            {loading ? "Refreshing..." : "Refresh data"}
          </button>
        </div>

        {/* Search across all subsections */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#6F6A60] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Order ID (AV-SHOP-00001), Customer Name, Email, Product, or Tracking ID..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm focus:border-[#B99A5B] focus:outline-none"
          />
        </div>
      </div>

      {/* 3. Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-12 text-center rounded-sm">
          <Package className="w-10 h-10 text-[#6F6A60] mx-auto mb-3 opacity-40" />
          <p className="text-sm font-serif text-[#171717]">No shop orders in this section.</p>
          <p className="text-xs text-[#6F6A60] mt-1">
            {searchQuery ? "Try refining your search keyword." : "Orders will appear here as customers place purchases in the shop."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-[#FFFFFF] border border-[#E8E1D4] hover:border-[#B99A5B] transition-colors rounded-sm p-5 space-y-4 shadow-2xs"
            >
              {/* Order Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E1D4] pb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-[#171717] bg-[#FAF8F2] px-2.5 py-1 rounded-sm border border-[#E8E1D4]">
                    {order.orderId}
                  </span>
                  <span className="text-xs text-[#6F6A60]">
                    Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Payment Status Badge */}
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm border ${
                      order.paymentStatus === "paid"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : order.paymentStatus === "verification_pending"
                        ? "bg-amber-50 text-amber-800 border-amber-200"
                        : order.paymentStatus === "failed"
                        ? "bg-red-50 text-red-800 border-red-200"
                        : "bg-[#FAF8F2] text-[#6F6A60] border-[#E8E1D4]"
                    }`}
                  >
                    Payment: {order.paymentStatus.replace("_", " ")}
                  </span>

                  {/* Refund Badge if applicable */}
                  {order.refundStatus && order.refundStatus !== "none" && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-purple-50 text-purple-800 border border-purple-200">
                      Refund: {order.refundStatus} (₹{order.refundAmount?.toLocaleString("en-IN")})
                    </span>
                  )}

                  {/* Section Badge */}
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-sm ${
                      order.status === "completed"
                        ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                        : order.status === "out_for_delivery"
                        ? "bg-blue-100 text-blue-900 border border-blue-300"
                        : order.status === "failed"
                        ? "bg-red-100 text-red-900 border border-red-300"
                        : "bg-[#FAF8F2] text-[#171717] border border-[#E8E1D4]"
                    }`}
                  >
                    {order.status.replace(/_/g, " ")}
                  </span>
                </div>
              </div>

              {/* Order Body Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Product & Artist */}
                <div className="flex items-start gap-3">
                  {order.productImage ? (
                    <img
                      src={order.productImage}
                      alt={order.productName}
                      className="w-16 h-16 object-cover rounded-sm border border-[#E8E1D4] shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm flex items-center justify-center shrink-0">
                      <Package className="w-6 h-6 text-[#6F6A60]" />
                    </div>
                  )}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="text-xs font-bold text-[#171717]">{order.productName}</h4>
                      <Link
                        href={`/shop/${order.productSlug || order.productId}`}
                        target="_blank"
                        className="text-[10px] text-[#B99A5B] hover:underline inline-flex items-center gap-0.5"
                      >
                        <span>View Product</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </Link>
                    </div>
                    <p className="text-[11px] text-[#6F6A60]">
                      by <span className="text-[#171717] font-medium">{order.artistName}</span>
                    </p>
                    <p className="text-[11px] text-[#6F6A60]">
                      Size: <span className="font-semibold text-[#171717]">{(order as any).dimensions || (order as any).productDimensions || '12" × 16" (Standard Gallery Size)'}</span>
                    </p>
                    <p className="text-[11px] text-[#6F6A60]">
                      Qty: <span className="font-bold text-[#171717]">{order.quantity}</span> × ₹{order.itemPrice.toLocaleString("en-IN")}
                    </p>
                    <p className="text-xs font-bold text-[#B99A5B]">
                      Total: ₹{order.totalAmount.toLocaleString("en-IN")}
                      {order.shippingCharges > 0 && (
                        <span className="text-[10px] text-[#6F6A60] font-normal ml-1">
                          (+ ₹{order.shippingCharges} shipping)
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Customer Details & Shipping Address */}
                <div className="space-y-1 text-xs">
                  <span className="text-[10px] uppercase font-bold text-[#6F6A60] tracking-wider block">Customer & Shipping</span>
                  <div className="font-semibold text-[#171717] flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#B99A5B]" />
                    {order.customerName}
                  </div>
                  <div className="text-[11px] text-[#6F6A60]">
                    <a href={`mailto:${order.customerEmail}`} className="hover:text-[#B99A5B] underline">
                      {order.customerEmail}
                    </a>
                    {order.customerPhone && <span className="ml-2 font-mono">· {order.customerPhone}</span>}
                  </div>
                  <div className="text-[11px] text-[#171717] flex items-start gap-1 pt-1">
                    <MapPin className="w-3 h-3 text-[#6F6A60] shrink-0 mt-0.5" />
                    <span>
                      {order.shippingAddress}
                      {order.city ? `, ${order.city}` : ""}
                      {order.state ? `, ${order.state}` : ""}
                      {order.pincode ? ` - ${order.pincode}` : ""}
                    </span>
                  </div>
                  {(order.paymentTransactionRef || order.paymentMethod || order.paymentDate) && (
                    <div className="mt-2 p-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-[10px] space-y-0.5">
                      <span className="font-bold text-[#8C6D2B] uppercase block">Razorpay Transaction Details</span>
                      {order.paymentMethod && <div>Method: <strong>{order.paymentMethod}</strong></div>}
                      {order.paymentTransactionRef && (
                        <div>Payment ID: <strong className="font-mono">{order.paymentTransactionRef}</strong></div>
                      )}
                      {order.paymentDate && (
                        <div>Paid At: <strong>{new Date(order.paymentDate).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}</strong></div>
                      )}
                    </div>
                  )}
                </div>

                {/* Live Delivery / Tracking Details */}
                <div className="space-y-2 text-xs bg-[#FAF8F2] p-3 rounded-sm border border-[#E8E1D4]">
                  {/* Fulfillment & Artist Completion Time Details */}
                  <span className="text-[10px] uppercase font-bold text-[#6F6A60] tracking-wider block">Fulfillment Details</span>
                  {order.estimatedDeliveryTime && (
                    <div className="p-2 bg-white border border-[#E8E1D4] rounded-sm text-[11px] text-[#171717]">
                      <span className="text-[10px] font-bold uppercase text-[#8C6D2B] block">Est. Completion / Delivery Time</span>
                      <span className="font-semibold">{order.estimatedDeliveryTime}</span>
                    </div>
                  )}
                  {order.status === "order_placed" && (
                    <div className="text-amber-800 text-[11px] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>Ready to pack and dispatch to customer.</span>
                    </div>
                  )}

                  {order.status === "out_for_delivery" && (
                    <div className="space-y-1 text-[11px]">
                      <div className="text-blue-900 font-semibold flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5 text-blue-700" />
                        <span>Partner: {order.courierName || "Courier"}</span>
                      </div>
                      {order.trackingId && (
                        <div className="font-mono text-xs text-[#171717]">
                          Tracking: <span className="font-bold">{order.trackingId}</span>
                        </div>
                      )}
                      {order.dispatchDate && (
                        <div className="text-[#6F6A60]">
                          Dispatched: {new Date(order.dispatchDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </div>
                      )}
                    </div>
                  )}

                  {order.status === "completed" && (
                    <div className="space-y-1 text-[11px]">
                      <div className="text-emerald-800 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Delivered successfully</span>
                      </div>
                      {order.deliveryDate && (
                        <div className="text-[#6F6A60]">
                          Delivered: {new Date(order.deliveryDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          {order.deliveryDurationDays ? ` (${order.deliveryDurationDays} days transit)` : ""}
                        </div>
                      )}
                      {order.courierName && (
                        <div className="text-[10px] text-[#6F6A60]">
                          Via {order.courierName} {order.trackingId ? `(${order.trackingId})` : ""}
                        </div>
                      )}
                    </div>
                  )}

                  {order.status === "failed" && (
                    <div className="space-y-1 text-[11px]">
                      <div className="text-red-800 font-semibold flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 text-red-600" />
                        <span>Failed Order</span>
                      </div>
                      {order.failureReason && (
                        <p className="text-red-700 font-medium">Reason: {order.failureReason}</p>
                      )}
                      {order.failureDate && (
                        <div className="text-[10px] text-[#6F6A60]">
                          Failed on: {new Date(order.failureDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Payment Info */}
                  <div className="pt-1 border-t border-[#E8E1D4] text-[10px] text-[#6F6A60]">
                    Payment method: <span className="font-medium text-[#171717]">{order.paymentMethod || "Online Checkout"}</span>
                    {order.paymentTransactionRef && (
                      <span className="block font-mono">Ref: {order.paymentTransactionRef}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Order Actions & Audit Trail Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E8E1D4]">
                <button
                  onClick={() => {
                    setSelectedOrder(order);
                    setHistoryModalOpen(true);
                  }}
                  className="text-xs text-[#6F6A60] hover:text-[#171717] flex items-center gap-1.5 cursor-pointer underline font-medium"
                >
                  <History className="w-3.5 h-3.5 text-[#B99A5B]" />
                  <span>View Full Order History & Audit Trail ({order.history?.length || 0} events)</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Action 0: Set / Update Estimated Completion / Delivery Time */}
                  {order.status !== "completed" && order.status !== "failed" && (
                    <button
                      onClick={() => openActionModal("update_completion_time", order)}
                      className="px-3 py-1.5 bg-[#FAF8F2] hover:bg-white text-[#8C6D2B] border border-[#B99A5B] text-xs font-semibold rounded-sm flex items-center gap-1 cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>{order.estimatedDeliveryTime ? "Edit Est. Time" : "Set Est. Time"}</span>
                    </button>
                  )}

                  {/* Action 1: Mark Out for Delivery (when order_placed) */}
                  {order.status === "order_placed" && (
                    <button
                      onClick={() => openActionModal("dispatch", order)}
                      className="px-3.5 py-1.5 bg-[#B99A5B] hover:bg-[#a6884d] text-[#171717] text-xs font-bold rounded-sm shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Mark Out for Delivery</span>
                    </button>
                  )}

                  {/* Action 2: Mark Delivered (when out_for_delivery) */}
                  {order.status === "out_for_delivery" && (
                    <button
                      onClick={() => openActionModal("deliver", order)}
                      className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-sm shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Delivered</span>
                    </button>
                  )}

                  {/* Action 3: Mark as Failed (when placed or out_for_delivery) */}
                  {(order.status === "order_placed" || order.status === "out_for_delivery") && (
                    <button
                      onClick={() => openActionModal("fail", order)}
                      className="px-3 py-1.5 bg-[#FAF8F2] hover:bg-red-50 text-red-700 border border-red-200 text-xs font-semibold rounded-sm cursor-pointer"
                    >
                      <span>Mark as Failed / Cancelled</span>
                    </button>
                  )}

                  {/* Action 4: Manage Refund (especially for failed orders or accepted returns) */}
                  {(order.status === "failed" || order.refundStatus !== "none" || order.status === "completed") && (
                    <button
                      onClick={() => openActionModal("refund", order)}
                      className="px-3 py-1.5 bg-[#FAF8F2] hover:bg-purple-50 text-purple-800 border border-purple-200 text-xs font-semibold rounded-sm flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Manage Refund</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ACTION MODAL */}
      {actionType && actionOrder && (
        <div className="fixed inset-0 z-50 bg-[#171717]/60 flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm max-w-lg w-full p-6 shadow-xl space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-3">
              <h3 className="font-serif text-base font-bold text-[#171717]">
                {actionType === "dispatch" && "Mark Out for Delivery"}
                {actionType === "deliver" && "Confirm Delivery Completion"}
                {actionType === "fail" && "Mark Order as Failed / Cancelled"}
                {actionType === "refund" && "Manage Order Refund"}
                {actionType === "update_completion_time" && "Update Estimated Completion / Delivery Time"}
              </h3>
              <button
                onClick={() => setActionType(null)}
                className="text-[#6F6A60] hover:text-[#171717] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-[#6F6A60] space-y-1">
              <div>
                Order ID: <span className="font-mono font-bold text-[#171717]">{actionOrder.orderId}</span>
              </div>
              <div>
                Customer: <span className="font-semibold text-[#171717]">{actionOrder.customerName}</span> ({actionOrder.customerEmail})
              </div>
              <div>
                Product: <span className="text-[#171717]">{actionOrder.productName}</span> (₹{actionOrder.totalAmount.toLocaleString("en-IN")})
              </div>
            </div>

            {actionError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-sm">
                {actionError}
              </div>
            )}

            {/* Dispatch Form */}
            {actionType === "dispatch" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">
                    Courier / Delivery Partner <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={courierNameInput}
                    onChange={(e) => setCourierNameInput(e.target.value)}
                    placeholder="e.g. BlueDart Express, Delhivery, DTDC"
                    className="w-full px-3 py-2 text-xs bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm focus:border-[#B99A5B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">
                    Tracking ID / Consignment Number
                  </label>
                  <input
                    type="text"
                    value={trackingIdInput}
                    onChange={(e) => setTrackingIdInput(e.target.value)}
                    placeholder="e.g. BLUEDART-8891024"
                    className="w-full px-3 py-2 text-xs font-mono bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm focus:border-[#B99A5B] focus:outline-none"
                  />
                  <p className="text-[10px] text-[#6F6A60] mt-1">
                    Customer dashboard will display live tracking details immediately.
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">
                    Dispatch Date
                  </label>
                  <input
                    type="date"
                    value={dispatchDateInput}
                    onChange={(e) => setDispatchDateInput(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm focus:border-[#B99A5B] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Deliver Form */}
            {actionType === "deliver" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">
                    Confirmed Delivery Date
                  </label>
                  <input
                    type="date"
                    value={deliveryDateInput}
                    onChange={(e) => setDeliveryDateInput(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm focus:border-[#B99A5B] focus:outline-none"
                  />
                  <p className="text-[10px] text-[#6F6A60] mt-1">
                    Transit duration will be automatically calculated from order placement date.
                  </p>
                </div>
              </div>
            )}

            {/* Fail Form */}
            {actionType === "fail" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">
                    Reason for Order Failure / Cancellation <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={failureReasonInput}
                    onChange={(e) => setFailureReasonInput(e.target.value)}
                    placeholder="e.g. Delivery failed after multiple attempts; customer requested cancellation; inventory damage."
                    className="w-full px-3 py-2 text-xs bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm focus:border-[#B99A5B] focus:outline-none"
                  />
                  <p className="text-[10px] text-[#6F6A60] mt-1">
                    This order will be permanently retained in the Failed Orders section with its full audit trail.
                  </p>
                </div>
              </div>
            )}

            {/* Refund Form */}
            {actionType === "refund" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">
                    Refund Status
                  </label>
                  <select
                    value={refundStatusInput}
                    onChange={(e) => setRefundStatusInput(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm focus:border-[#B99A5B] focus:outline-none"
                  >
                    <option value="requested">Requested by Customer</option>
                    <option value="processing">Processing with Bank</option>
                    <option value="refunded">Refunded / Settled</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">
                    Refund Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={refundAmountInput}
                    onChange={(e) => setRefundAmountInput(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm focus:border-[#B99A5B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">
                    Refund Reference / Notes
                  </label>
                  <input
                    type="text"
                    value={refundNotesInput}
                    onChange={(e) => setRefundNotesInput(e.target.value)}
                    placeholder="e.g. Bank UTR / UPI Ref: 198273645; full refund initiated"
                    className="w-full px-3 py-2 text-xs bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm focus:border-[#B99A5B] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Estimated Completion / Delivery Time Form */}
            {actionType === "update_completion_time" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">
                    Estimated Completion / Delivery Time
                  </label>
                  <input
                    type="text"
                    value={completionTimeInput}
                    onChange={(e) => setCompletionTimeInput(e.target.value)}
                    placeholder="e.g. 5–7 business days or 28 May 2026"
                    className="w-full px-3 py-2 text-xs bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm focus:border-[#B99A5B] focus:outline-none"
                  />
                  <p className="text-[10px] text-[#6F6A60] mt-1">
                    Displayed to the collector on their Shop Orders dashboard.
                  </p>
                </div>
              </div>
            )}

            {/* Common Notes */}
            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-1">
                Internal Audit Note (Optional)
              </label>
              <input
                type="text"
                value={actionNotesInput}
                onChange={(e) => setActionNotesInput(e.target.value)}
                placeholder="Added to order history with your owner email timestamp"
                className="w-full px-3 py-2 text-xs bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm focus:border-[#B99A5B] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E8E1D4]">
              <button
                type="button"
                onClick={() => setActionType(null)}
                className="px-4 py-2 text-xs font-semibold text-[#6F6A60] hover:text-[#171717] bg-[#FAF8F2] rounded-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submittingAction}
                onClick={handleExecuteAction}
                className="px-4 py-2 text-xs font-bold bg-[#B99A5B] hover:bg-[#a6884d] text-[#171717] rounded-sm cursor-pointer shadow-xs disabled:opacity-50"
              >
                {submittingAction ? "Processing..." : "Confirm & Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL ORDER AUDIT TRAIL MODAL */}
      {historyModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-[#171717]/60 flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm max-w-2xl w-full p-6 shadow-xl space-y-4 text-left max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-3">
              <div>
                <h3 className="font-serif text-base font-bold text-[#171717] flex items-center gap-2">
                  <History className="w-4 h-4 text-[#B99A5B]" />
                  <span>Order Audit History — {selectedOrder.orderId}</span>
                </h3>
                <p className="text-xs text-[#6F6A60]">
                  Permanent tamper-proof chronological log of all status transitions and actions
                </p>
              </div>
              <button
                onClick={() => {
                  setHistoryModalOpen(false);
                  setSelectedOrder(null);
                }}
                className="text-[#6F6A60] hover:text-[#171717] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Order snapshot summary */}
            <div className="bg-[#FAF8F2] border border-[#E8E1D4] p-3 rounded-sm text-xs grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#6F6A60] block">Customer</span>
                <span className="font-semibold text-[#171717]">{selectedOrder.customerName}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#6F6A60] block">Total Amount</span>
                <span className="font-semibold text-[#B99A5B]">₹{selectedOrder.totalAmount.toLocaleString("en-IN")}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#6F6A60] block">Current Status</span>
                <span className="font-semibold text-[#171717]">{selectedOrder.status}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#6F6A60] block">Payment</span>
                <span className="font-semibold text-[#171717]">{selectedOrder.paymentStatus}</span>
              </div>
            </div>

            {/* Timeline */}
            <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E8E1D4]">
              {selectedOrder.history && selectedOrder.history.length > 0 ? (
                selectedOrder.history.map((event, idx) => (
                  <div key={idx} className="relative text-xs">
                    <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-[#B99A5B] border-2 border-[#FFFFFF]" />
                    <div className="bg-[#FAF8F2] p-3 rounded-sm border border-[#E8E1D4] space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#171717] uppercase tracking-wide">
                          {event.action.replace(/_/g, " ")}
                        </span>
                        <span className="text-[#6F6A60] font-mono">
                          {new Date(event.timestamp).toLocaleString("en-IN")}
                        </span>
                      </div>
                      {event.notes && <p className="text-[#171717] font-medium">{event.notes}</p>}
                      <div className="text-[10px] text-[#6F6A60] pt-1">
                        Recorded by: <span className="font-mono text-[#171717]">{event.actor}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-[#6F6A60] italic">No audit events recorded yet.</div>
              )}
            </div>

            <div className="flex justify-end pt-3 border-t border-[#E8E1D4]">
              <button
                onClick={() => {
                  setHistoryModalOpen(false);
                  setSelectedOrder(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-[#171717] bg-[#FAF8F2] hover:bg-[#E8E1D4] rounded-sm cursor-pointer"
              >
                Close Audit Log
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
