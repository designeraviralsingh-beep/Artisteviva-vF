"use client";
import React, { useState, useEffect } from "react";
import Link from 'next/link';
import {
  Clock,
  CheckCircle2,
  Circle,
  MessageSquare,
  FileText,
  Upload,
  Download,
  Image as ImageIcon,
  User,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  Eye,
  Send,
  ArrowUpRight,
  ShoppingBag,
  Truck,
  CreditCard,
  RefreshCw,
  Search,
  HelpCircle,
  X,
  Palette,
  Star,
  ExternalLink,
  Maximize2,
  Lock,
  LogIn,
  LogOut,
} from "lucide-react";
import { ArtSticker } from "@/components/ArtStickers";
import { initiateRazorpayPayment } from "@/lib/razorpay";
import { emitLiveSync, subscribeLiveSync } from "@/lib/liveSync";
import AddressDropdownFields from "@/components/AddressDropdownFields";
import { validateIndianAddress } from "@/lib/indiaLocations";
import { useCurrency } from "@/context/CurrencyContext";
import { useAuth } from "@/context/AuthContext";

export default function DashboardPage() {
  const { formatPrice } = useCurrency();
  const { user, isLoggedIn, authLoading, openLoginModal, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("commissions"); // 'commissions' | 'requested_projects' | 'similar_pieces' | 'shop' | 'issues'
  const [customerEmail, setCustomerEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [customOrders, setCustomOrders] = useState([]);
  const [projectRequests, setProjectRequests] = useState([]);
  const [similarPieceRequests, setSimilarPieceRequests] = useState([]);
  const [shopOrders, setShopOrders] = useState([]);
  const [issues, setIssues] = useState([]);
  const [selectedCustomIndex, setSelectedCustomIndex] = useState(0);
  const [selectedShopOrder, setSelectedShopOrder] = useState(null);
  const tabExplicitlyChosenRef = React.useRef(false);

  // Lightbox Image Modal
  const [lightboxImage, setLightboxImage] = useState(null);

  // Review Modal (Supports Custom Orders, Project Requests, Shop Orders)
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  // Payment Modal & Shipping Address State
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payingOrder, setPayingOrder] = useState(null);
  const [payWithRazorpayLoading, setPayWithRazorpayLoading] = useState(false);
  const [payMessage, setPayMessage] = useState("");
  const [publicPaymentSettings, setPublicPaymentSettings] = useState(null);
  const [shippingName, setShippingName] = useState("");
  const [shippingPhone, setShippingPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingState, setShippingState] = useState("");
  const [shippingPincode, setShippingPincode] = useState("");

  // Report Issue Modal
  const [issueModalOpen, setIssueModalOpen] = useState(false);
  const [reportingOrder, setReportingOrder] = useState(null);
  const [issueCategory, setIssueCategory] = useState("Order Issue");
  const [issueDesc, setIssueDesc] = useState("");
  const [evidenceFile, setEvidenceFile] = useState(null);
  const [evidencePreview, setEvidencePreview] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [uploadingEvidence, setUploadingEvidence] = useState(false);
  const [issueLoading, setIssueLoading] = useState(false);
  const [issueError, setIssueError] = useState("");
  const [issueSuccess, setIssueSuccess] = useState("");

  const loadPaymentSettings = React.useCallback(async () => {
    try {
      const res = await fetch("/api/public/payment-settings", { cache: "no-store" });
      const data = await res.json();
      if (data.success && data.settings) {
        setPublicPaymentSettings(data.settings);
      }
    } catch {}
  }, []);

  // Load orders ONLY for the authenticated customer session
  const fetchOrders = React.useCallback(async () => {
    if (!isLoggedIn || !user?.email) {
      setCustomOrders([]);
      setProjectRequests([]);
      setSimilarPieceRequests([]);
      setShopOrders([]);
      setIssues([]);
      setCustomerEmail("");
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/customer/orders", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        const nextCustom = data.customOrders || [];
        const nextProjects = data.projectRequests || [];
        const nextSimilar = data.similarPieceRequests || [];
        const nextShop = data.shopOrders || [];

        setCustomOrders(nextCustom);
        setProjectRequests(nextProjects);
        setSimilarPieceRequests(nextSimilar);
        setShopOrders(nextShop);
        setIssues(data.issues || []);
        setCustomerEmail(data.customerEmail || user.email);

        if (!tabExplicitlyChosenRef.current) {
          if (nextCustom.length === 0 && nextShop.length > 0) {
            setActiveTab("shop");
          } else if (nextCustom.length === 0 && nextProjects.length > 0) {
            setActiveTab("requested_projects");
          } else if (nextCustom.length === 0 && nextSimilar.length > 0) {
            setActiveTab("similar_pieces");
          }
        }
      } else {
        setCustomOrders([]);
        setProjectRequests([]);
        setSimilarPieceRequests([]);
        setShopOrders([]);
        setIssues([]);
      }
    } catch (err) {
      console.error("Failed to load customer orders:", err);
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn, user]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    const validTabs = ["commissions", "requested_projects", "similar_pieces", "shop", "issues"];
    if (tabParam && validTabs.includes(tabParam)) {
      tabExplicitlyChosenRef.current = true;
      setActiveTab(tabParam);
    }

    if (authLoading) return;

    fetchOrders();
    loadPaymentSettings();

    const unsubOrders = subscribeLiveSync(["orders", "project_requests", "issues", "reviews", "all"], () => {
      fetchOrders();
    });
    const unsubPay = subscribeLiveSync(["payment_settings", "all"], loadPaymentSettings);

    return () => {
      unsubOrders();
      unsubPay();
    };
  }, [authLoading, fetchOrders, loadPaymentSettings]);

  const prefillShippingFromOrder = (ord) => {
    setShippingName(ord?.shippingName || ord?.customerName || ord?.name || (customerEmail ? customerEmail.split("@")[0] : ""));
    setShippingPhone(ord?.shippingPhone || ord?.customerPhone || ord?.phone || "");
    setShippingAddress(ord?.shippingAddress || "");
    setShippingCity(ord?.shippingCity || ord?.city || "");
    setShippingState(ord?.shippingState || ord?.state || "");
    setShippingPincode(ord?.shippingPincode || ord?.pincode || "");
  };

  const handleOpenPayModal = (order) => {
    loadPaymentSettings();
    setPayingOrder(order);
    prefillShippingFromOrder(order);
    setPayMessage("");
    setPayModalOpen(true);
  };

  const handleOpenShopPayModal = (order) => {
    loadPaymentSettings();
    setPayingOrder({
      isShopOrder: true,
      id: order.orderId,
      orderId: order.orderId,
      title: order.productName || `Shop Order ${order.orderId}`,
      approvedPrice: order.totalAmount,
      quotedPrice: order.totalAmount,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      shippingAddress: order.shippingAddress,
      city: order.city,
      state: order.state,
      pincode: order.pincode,
    });
    prefillShippingFromOrder(order);
    setPayMessage("");
    setPayModalOpen(true);
  };

  const handleOpenProjectPayModal = (req, proposal) => {
    loadPaymentSettings();
    const price = proposal?.quotedPrice || req.proposalQuotedPrice || req.budgetFrom || 0;
    setPayingOrder({
      isProjectRequest: true,
      id: req.id,
      orderId: req.requestId,
      title: `${req.artworkType} Custom Commission (${proposal?.artistName || req.proposalArtistName || "Selected Artist"})`,
      approvedPrice: price,
      quotedPrice: price,
      customerName: req.customerName,
      customerPhone: req.customerPhone,
      shippingName: req.shippingName,
      shippingPhone: req.shippingPhone,
      shippingAddress: req.shippingAddress,
      shippingCity: req.shippingCity,
      shippingState: req.shippingState,
      shippingPincode: req.shippingPincode,
    });
    prefillShippingFromOrder(req);
    setPayMessage("");
    setPayModalOpen(true);
  };

  const handleOpenSimilarPiecePayModal = (req) => {
    loadPaymentSettings();
    const price = Number(req.quotePrice) || 0;
    setPayingOrder({
      isSimilarPiece: true,
      id: req.id,
      orderId: `#${req.id}`,
      title: req.metadata?.productTitle || req.metadata?.pieceTitle || "Commission This Piece",
      approvedPrice: price,
      quotedPrice: price,
      customerName: req.name,
      customerPhone: req.phone,
      shippingName: req.shippingName,
      shippingPhone: req.shippingPhone,
      shippingAddress: req.shippingAddress,
      shippingCity: req.shippingCity,
      shippingState: req.shippingState,
      shippingPincode: req.shippingPincode,
    });
    prefillShippingFromOrder(req);
    setPayMessage("");
    setPayModalOpen(true);
  };

  const handlePayWithRazorpay = async () => {
    if (!payingOrder) return;

    // Require shipping address before payment (Shop Art checkout flow)
    if (!shippingName.trim() || !shippingPhone.trim()) {
      setPayMessage("Error: Please enter recipient name and phone number before proceeding.");
      return;
    }
    const addrCheck = validateIndianAddress({
      streetAddress: shippingAddress,
      city: shippingCity,
      state: shippingState,
      pincode: shippingPincode,
    });
    if (!addrCheck.valid) {
      setPayMessage(`Error: ${addrCheck.error || "Please enter a valid shipping address before proceeding."}`);
      return;
    }

    setPayWithRazorpayLoading(true);
    setPayMessage("");

    const amount = payingOrder.approvedPrice || payingOrder.quotedPrice || 0;
    const orderId = payingOrder.isProjectRequest || payingOrder.isSimilarPiece
      ? (payingOrder.id || payingOrder.orderId)
      : payingOrder.orderId;
    const orderType = payingOrder.isProjectRequest
      ? "project_request"
      : payingOrder.isSimilarPiece
      ? "similar_piece"
      : payingOrder.isShopOrder
      ? "shop_order"
      : "custom_portrait";

    await initiateRazorpayPayment({
      amount,
      orderId,
      orderIds: payingOrder.isShopOrder ? [payingOrder.orderId] : undefined,
      orderType,
      title: payingOrder.title || "Artiste Viva Custom Commission",
      customerName: shippingName.trim() || (customerEmail ? customerEmail.split("@")[0] : "Customer"),
      customerEmail: customerEmail || "",
      customerPhone: shippingPhone.trim(),
      shippingDetails: {
        shippingName: shippingName.trim(),
        shippingPhone: shippingPhone.trim(),
        shippingAddress: shippingAddress.trim(),
        shippingCity: shippingCity.trim(),
        shippingState: shippingState.trim(),
        shippingPincode: shippingPincode.trim(),
      },
      onSuccess: (res) => {
        setPayWithRazorpayLoading(false);
        setPayMessage(
          payingOrder.isShopOrder
            ? `Payment verified successfully via Razorpay (Payment ID: ${res.paymentId})! Order updated.`
            : `Razorpay payment received (Payment ID: ${res.paymentId})! Submitted to Owner Portal for verification.`
        );
        setTimeout(() => {
          setPayModalOpen(false);
          fetchOrders(customerEmail);
        }, 1600);
      },
      onError: (err) => {
        setPayWithRazorpayLoading(false);
        setPayMessage(`Error: ${err.message}`);
      },
      onDismiss: () => {
        setPayWithRazorpayLoading(false);
      },
    });
  };

  const handleAcceptProjectProposal = async (projectRequestId, proposalId) => {
    try {
      const res = await fetch(`/api/project-requests/${projectRequestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "accept_proposal",
          proposalId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to accept proposal");
      fetchOrders(customerEmail);
    } catch (err) {
      alert(`Error accepting quote: ${err.message}`);
    }
  };

  const handleOpenIssueModal = (order, type) => {
    setReportingOrder({ ...order, orderType: type });
    setIssueCategory("Order Issue");
    setIssueDesc("");
    setEvidenceFile(null);
    setEvidencePreview("");
    setEvidenceUrl("");
    setIssueError("");
    setIssueSuccess("");
    setIssueModalOpen(true);
  };

  const handleEvidenceFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEvidenceFile(file);
    setEvidencePreview(URL.createObjectURL(file));

    // Upload immediately
    setUploadingEvidence(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/issues/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setEvidenceUrl(data.url);
      }
    } catch {
      // Ignored, evidence is optional
    } finally {
      setUploadingEvidence(false);
    }
  };

  const handleSubmitIssue = async (e) => {
    e.preventDefault();
    if (!reportingOrder || !issueDesc.trim()) {
      setIssueError("Please enter a detailed description of the issue.");
      return;
    }
    setIssueLoading(true);
    setIssueError("");

    try {
      const res = await fetch("/api/customer/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: reportingOrder.orderId,
          orderType: reportingOrder.orderType,
          customerName: reportingOrder.customerName,
          customerEmail: reportingOrder.customerEmail,
          category: issueCategory,
          description: issueDesc.trim(),
          evidenceImages: evidenceUrl ? [evidenceUrl] : [],
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit issue");

      setIssueSuccess(`Issue #${data.issue.issueId} filed successfully. Our curators will review it.`);
      setTimeout(() => {
        setIssueModalOpen(false);
        fetchOrders(customerEmail);
      }, 2000);
    } catch (err) {
      setIssueError(err.message || "Submission failed");
    } finally {
      setIssueLoading(false);
    }
  };

  const handleOpenProjectReview = (project) => {
    setReviewTarget({
      type: "project",
      id: project.id,
      requestId: project.requestId,
      title: `Project #${project.requestId} (${project.artworkType})`,
      artistName: project.proposalArtistName,
      artistSlug: project.proposalArtistSlug,
      artistId: project.proposalArtistId,
    });
    setReviewRating(project.reviewRating || 5);
    setReviewComment(project.reviewComment || "");
    setReviewError("");
    setReviewMessage("");
    setReviewModalOpen(true);
  };

  const handleOpenCustomOrderReview = (order) => {
    setReviewTarget({
      type: "custom_portrait",
      id: order.id || order.orderId,
      orderId: order.orderId,
      title: order.title || `Custom Portrait #${order.orderId}`,
      artistName: order.artistName,
      artistSlug: order.artistSlug,
      artistId: order.artistId,
    });
    setReviewRating(5);
    setReviewComment("");
    setReviewError("");
    setReviewMessage("");
    setReviewModalOpen(true);
  };

  const handleOpenShopOrderReview = (order) => {
    setReviewTarget({
      type: "shop_order",
      id: order.id || order.orderId,
      orderId: order.orderId,
      title: order.productName,
      productSlug: order.productSlug,
      productId: order.productId,
      artistName: order.artistName,
    });
    setReviewRating(5);
    setReviewComment("");
    setReviewError("");
    setReviewMessage("");
    setReviewModalOpen(true);
  };

  const handleOpenSimilarPieceReview = (req) => {
    const meta = req.metadata || {};
    const artistSlug = req.artistName
      ? req.artistName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
      : "";
    setReviewTarget({
      type: "similar_piece",
      id: req.id,
      orderId: req.id,
      title: meta.productTitle || meta.pieceTitle || "Commission This Piece",
      artistName: req.artistName || meta.artist,
      artistSlug,
      productSlug: meta.productSlug,
      productId: meta.productId,
    });
    setReviewRating(5);
    setReviewComment("");
    setReviewError("");
    setReviewMessage("");
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    if (!reviewComment.trim()) {
      setReviewError("Please write a short review before submitting.");
      return;
    }
    setReviewLoading(true);
    setReviewError("");
    setReviewMessage("");
    try {
      if (reviewTarget.type === "project") {
        const projRes = await fetch(`/api/project-requests/${reviewTarget.id}/review`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rating: Number(reviewRating),
            comment: reviewComment.trim(),
          }),
        });
        const projData = await projRes.json().catch(() => ({}));
        if (!projRes.ok) {
          throw new Error(projData.error || "Failed to save project review");
        }
      }

      // Create moderated review record
      const isProductTarget =
        reviewTarget.type === "shop_order" ||
        (reviewTarget.type === "similar_piece" && Boolean(reviewTarget.productSlug));
      const computedArtistSlug =
        reviewTarget.artistSlug ||
        (reviewTarget.artistName
          ? reviewTarget.artistName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
          : "studio");
      const reviewPayload = {
        targetType: isProductTarget ? "product" : "artist",
        targetId: isProductTarget
          ? (reviewTarget.productId || reviewTarget.productSlug || reviewTarget.id)
          : (reviewTarget.artistId || computedArtistSlug || reviewTarget.id),
        targetSlug: isProductTarget
          ? (reviewTarget.productSlug || reviewTarget.productId || "shop")
          : computedArtistSlug,
        targetTitle: isProductTarget
          ? (reviewTarget.title || "Atelier Artwork")
          : (reviewTarget.artistName || reviewTarget.title || "Atelier Artist"),
        authorName: (customerEmail ? customerEmail.split("@")[0] : "Art Collector"),
        rating: Number(reviewRating),
        reviewText: reviewComment.trim(),
        status: "pending",
      };

      const revRes = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewPayload),
      });
      const revData = await revRes.json().catch(() => ({}));
      if (!revRes.ok || !revData.success) {
        throw new Error(revData.error || "Failed to submit review");
      }

      emitLiveSync(["reviews", "artists", "shop", "orders"]);
      setReviewMessage("Thank you! Your review has been submitted for studio curation.");
      if (customerEmail) {
        fetchOrders(customerEmail);
      }
      setTimeout(() => {
        setReviewModalOpen(false);
      }, 1400);
    } catch (err) {
      setReviewError(err.message || "Failed to submit review");
    } finally {
      setReviewLoading(false);
    }
  };

  // Backwards compatibility alias for project review submission
  const handleSubmitProjectReview = handleSubmitReview;

  const activeCustomOrder = customOrders[selectedCustomIndex] || customOrders[0] || null;

  return (
    <div className="min-h-screen bg-[#FAF8F2] text-[#171717] pb-20 text-left">
      {/* Top Banner */}
      <div className="relative bg-[#FAF8F2] border-b border-[#E8E1D4] py-8 overflow-hidden">
        <div className="absolute top-6 right-16 pointer-events-none select-none opacity-80 hidden sm:block">
          <ArtSticker type="sparkle" size={26} />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#B99A5B] uppercase tracking-widest mb-1 font-semibold">
                <User className="w-3.5 h-3.5" />
                Customer Portal &amp; Orders
              </div>
              <h1 className="font-serif text-3xl font-light text-[#171717]">
                My Artiste Viva Dashboard
              </h1>
              <p className="text-xs text-[#6F6A60] mt-1">
                Track custom portrait milestones, shop order deliveries, payments, and reported issues.
              </p>
            </div>

            {/* Authenticated Account Status & Controls */}
            {isLoggedIn && user ? (
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                <div className="px-3 py-1.5 bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm text-xs flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <div className="text-left">
                    <span className="font-semibold text-[#171717] block leading-tight">{user.name}</span>
                    <span className="font-mono text-[10px] text-[#6F6A60]">{user.email}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => fetchOrders()}
                  className="px-3.5 py-2 bg-[#B99A5B] hover:bg-[#A8894A] text-[#121110] font-bold text-xs uppercase tracking-wider rounded-sm transition-colors cursor-pointer shrink-0 flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="px-3 py-2 bg-[#FFFFFF] hover:bg-rose-50 text-rose-600 border border-[#E8E1D4] font-bold text-xs uppercase tracking-wider rounded-sm transition-colors cursor-pointer shrink-0 flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openLoginModal("customer")}
                  className="px-4 py-2 bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] border-2 border-[#121110] font-mono font-black text-xs uppercase tracking-wider rounded-sm transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login to Start</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      {!authLoading && !isLoggedIn ? (
        <div className="max-w-xl mx-auto px-4 pt-12">
          <div className="bg-[#FFFFFF] border-2 border-[#121110] p-8 sm:p-10 rounded-xl shadow-[6px_6px_0px_#121110] text-center space-y-5">
            <div className="w-14 h-14 rounded-full bg-[#FAF6EE] border-2 border-[#121110] flex items-center justify-center mx-auto text-[#B99A5B]">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <span className="font-mono text-[10px] font-black uppercase tracking-widest text-[#B99A5B] block">
                PASSWORD-PROTECTED ACCESS
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#171717]">
                Sign In to Access Your Orders
              </h2>
              <p className="text-xs text-[#6F6A60] leading-relaxed">
                For your privacy and security, only verified account holders can view custom portrait milestones, matched proposals, shop orders, and receipts. Sign in with your registered email and password, or create a new account.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openLoginModal("customer")}
                className="w-full sm:w-auto px-6 py-3 bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] border-2 border-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded-lg shadow-[3px_3px_0px_#121110] cursor-pointer flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In / Sign Up</span>
              </button>
              <Link
                href="/login"
                className="w-full sm:w-auto px-5 py-3 bg-[#FAF8F2] hover:bg-[#F3EFE6] text-[#171717] border border-[#E8E1D4] font-mono text-xs font-bold uppercase tracking-wider rounded-lg"
              >
                Open Login Page
              </Link>
            </div>
          </div>
        </div>
      ) : (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex border-b border-[#E8E1D4] overflow-x-auto gap-8 text-xs uppercase tracking-wider mb-8">
          <button
            onClick={() => {
              tabExplicitlyChosenRef.current = true;
              setActiveTab("commissions");
            }}
            className={`py-3 font-medium transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
              activeTab === "commissions"
                ? "border-[#B99A5B] text-[#B99A5B] font-bold"
                : "border-transparent text-[#6F6A60] hover:text-[#171717]"
            }`}
          >
            <FileText className="w-4 h-4" />
            Custom Portraits ({customOrders.length})
          </button>

          <button
            onClick={() => {
              tabExplicitlyChosenRef.current = true;
              setActiveTab("requested_projects");
            }}
            className={`py-3 font-medium transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
              activeTab === "requested_projects"
                ? "border-[#B99A5B] text-[#B99A5B] font-bold"
                : "border-transparent text-[#6F6A60] hover:text-[#171717]"
            }`}
          >
            <Palette className="w-4 h-4" />
            Requested Projects ({projectRequests.length})
          </button>

          <button
            onClick={() => {
              tabExplicitlyChosenRef.current = true;
              setActiveTab("similar_pieces");
            }}
            className={`py-3 font-medium transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
              activeTab === "similar_pieces"
                ? "border-[#B99A5B] text-[#B99A5B] font-bold"
                : "border-transparent text-[#6F6A60] hover:text-[#171717]"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Similar Pieces Request ({similarPieceRequests.length})
          </button>

          <button
            onClick={() => {
              tabExplicitlyChosenRef.current = true;
              setActiveTab("shop");
            }}
            className={`py-3 font-medium transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
              activeTab === "shop"
                ? "border-[#B99A5B] text-[#B99A5B] font-bold"
                : "border-transparent text-[#6F6A60] hover:text-[#171717]"
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            Shop Orders ({shopOrders.length})
          </button>

          <button
            onClick={() => {
              tabExplicitlyChosenRef.current = true;
              setActiveTab("issues");
            }}
            className={`py-3 font-medium transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
              activeTab === "issues"
                ? "border-[#B99A5B] text-[#B99A5B] font-bold"
                : "border-transparent text-[#6F6A60] hover:text-[#171717]"
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            Reported Issues ({issues.length})
          </button>
        </div>

        {/* Tab 1: Custom Portraits */}
        {activeTab === "commissions" && (
          <div>
            {customOrders.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-12 text-center rounded-sm max-w-xl mx-auto space-y-4">
                <FileText className="w-12 h-12 text-[#E8E1D4] mx-auto stroke-[1]" />
                <h3 className="font-serif text-xl text-[#171717]">No Custom Commissions Found</h3>
                <p className="text-xs text-[#6F6A60]">
                  No commission requests associated with <strong>{customerEmail}</strong> yet. Start a new commission request!
                </p>
                <Link href="/request-a-quote" className="btn-editorial-primary inline-flex text-xs py-2.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Request Custom Portrait</span>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Orders List */}
                <div className="space-y-4">
                  <h3 className="text-xs uppercase tracking-widest text-[#6F6A60] font-semibold">
                    Your Commissions ({customOrders.length})
                  </h3>
                  {customOrders.map((ord, idx) => {
                    const isSelected = (selectedCustomIndex === idx) || (!customOrders[selectedCustomIndex] && idx === 0);
                    return (
                      <div
                        key={ord.orderId}
                        onClick={() => {
                          setSelectedCustomIndex(idx);
                          if (typeof window !== "undefined" && window.innerWidth < 1024) {
                            document.getElementById("custom-order-details")?.scrollIntoView({ behavior: "smooth" });
                          }
                        }}
                        className={`p-5 border cursor-pointer transition-all rounded-sm ${
                          isSelected
                            ? "bg-[#FFFFFF] border-[#B99A5B] shadow-sm"
                            : "bg-[#FAF8F2] border-[#E8E1D4] hover:border-[#B99A5B]"
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs mb-2">
                          <span className="font-mono font-bold text-[#B99A5B]">{ord.orderId}</span>
                          <span className="text-[10px] text-[#6F6A60]">{new Date(ord.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                        </div>
                        <h4 className="font-serif text-base text-[#171717] mb-1 leading-snug">{ord.title}</h4>
                        <div className="text-xs text-[#6F6A60] flex items-center justify-between pt-2 border-t border-[#E8E1D4] mt-3">
                          <span>Artist: <strong>{ord.artistName}</strong></span>
                          <span className="font-bold text-[#B99A5B]">₹{Number(ord.approvedPrice || ord.quotedPrice || 0).toLocaleString("en-IN")}</span>
                        </div>
                        <div className="pt-2 flex items-center justify-between">
                          <span className={`text-[10px] px-2 py-0.5 rounded-sm font-semibold uppercase ${
                            ord.status === "completed" ? "bg-emerald-100 text-emerald-800" :
                            ord.status === "rejected" ? "bg-red-100 text-red-800" :
                            ord.status === "failed" ? "bg-rose-100 text-rose-800" :
                            ord.status === "payment_pending" ? "bg-amber-100 text-amber-800" :
                            "bg-blue-50 text-blue-800"
                          }`}>
                            {(ord.status || "inquiry").replace(/_/g, " ")}
                          </span>
                          <ChevronRight className="w-4 h-4 text-[#B99A5B]" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Right: Selected Order Detail & Live Milestone Timeline */}
                {activeCustomOrder && (
                  <div id="custom-order-details" className="lg:col-span-2 space-y-6 scroll-mt-24">
                    {/* Header Box */}
                    <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 rounded-sm shadow-sm">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8E1D4] pb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold text-[#B99A5B]">
                              Order ID: {activeCustomOrder.orderId}
                            </span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-sm font-semibold uppercase ${
                              activeCustomOrder.status === "completed" ? "bg-emerald-100 text-emerald-800" :
                              activeCustomOrder.status === "rejected" ? "bg-red-100 text-red-800" :
                              activeCustomOrder.status === "failed" ? "bg-rose-100 text-rose-800" :
                              activeCustomOrder.status === "payment_pending" ? "bg-amber-100 text-amber-800" :
                              "bg-blue-50 text-blue-800"
                            }`}>
                              {(activeCustomOrder.status || "inquiry").replace(/_/g, " ")}
                            </span>
                          </div>
                          <h2 className="font-serif text-2xl text-[#171717] mt-1">{activeCustomOrder.title}</h2>
                          <p className="text-xs text-[#6F6A60] mt-1 flex items-center gap-1.5 flex-wrap">
                            <span>Medium: {activeCustomOrder.medium} • Size: {activeCustomOrder.size} • Artist:</span>
                            <Link
                              href={`/artists/${activeCustomOrder.artistSlug || activeCustomOrder.artistId}`}
                              className="text-[#B99A5B] font-bold hover:underline inline-flex items-center gap-0.5"
                            >
                              <span>{activeCustomOrder.artistName}</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </Link>
                          </p>
                          <p className="text-xs text-[#6F6A60] mt-1 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#B99A5B] shrink-0" />
                            <span>
                              Est. Artwork Completion Time:{" "}
                              <strong className="text-[#171717]">
                                {activeCustomOrder.expectedCompletionDate || "Pending artist estimate"}
                              </strong>
                            </span>
                          </p>
                        </div>

                        <div className="flex flex-col sm:items-end gap-2">
                          <span className="text-sm font-bold text-[#B99A5B] font-sans">
                            ₹{Number(activeCustomOrder.approvedPrice || activeCustomOrder.quotedPrice || 0).toLocaleString("en-IN")}
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {/* Payment action if payment_pending */}
                            {(activeCustomOrder.status === "payment_pending" || (activeCustomOrder.paymentStatus === "unpaid" && activeCustomOrder.approvedPrice)) && (
                              <button
                                onClick={() => handleOpenPayModal(activeCustomOrder)}
                                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-sm flex items-center gap-1.5 shadow-xs cursor-pointer"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                                <span>Pay Now (₹{(activeCustomOrder.approvedPrice || activeCustomOrder.quotedPrice || 0).toLocaleString("en-IN")})</span>
                              </button>
                            )}

                            {/* Report Issue button */}
                            <button
                              onClick={() => handleOpenIssueModal(activeCustomOrder, "custom_portrait")}
                              className="px-3 py-1.5 bg-[#FAF8F2] hover:bg-[#F4EFE6] border border-[#E8E1D4] text-[#171717] hover:text-[#B99A5B] text-xs font-medium rounded-sm flex items-center gap-1"
                            >
                              <HelpCircle className="w-3.5 h-3.5 text-[#B99A5B]" />
                              <span>Report an Issue</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Status Alerts */}
                      {activeCustomOrder.status === "rejected" && (
                        <div className="mt-4 p-4 bg-red-50 border border-red-200 text-red-900 rounded-sm text-xs space-y-1">
                          <p className="font-bold flex items-center gap-1.5">
                            <AlertCircle className="w-4 h-4 text-red-600" />
                            Request Rejected
                          </p>
                          {activeCustomOrder.rejectionReason && (
                            <p className="text-red-700">Reason: {activeCustomOrder.rejectionReason}</p>
                          )}
                        </div>
                      )}

                      {activeCustomOrder.status === "failed" && (
                        <div className="mt-4 p-4 bg-rose-50 border border-rose-200 text-rose-900 rounded-sm text-xs space-y-1">
                          <p className="font-bold flex items-center gap-1.5">
                            <AlertCircle className="w-4 h-4 text-rose-600" />
                            Order Failed
                          </p>
                          {activeCustomOrder.failureReason && (
                            <p className="text-rose-700">Failure Reason: {activeCustomOrder.failureReason}</p>
                          )}
                          <p className="text-[11px] text-rose-600 pt-1">
                            Refund Status: <strong>{activeCustomOrder.refundStatus.toUpperCase()}</strong>
                            {activeCustomOrder.refundNotes && ` (${activeCustomOrder.refundNotes})`}
                          </p>
                        </div>
                      )}

                      {activeCustomOrder.status === "out_for_delivery" && (
                        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 text-blue-900 rounded-sm text-xs space-y-1">
                          <p className="font-bold flex items-center gap-1.5">
                            <Truck className="w-4 h-4 text-blue-600" />
                            Artwork In Transit (Out for Delivery)
                          </p>
                          <p className="text-blue-800">
                            Courier: <strong>{activeCustomOrder.courierName}</strong>
                            {activeCustomOrder.trackingId && ` • Tracking ID: ${activeCustomOrder.trackingId}`}
                          </p>
                        </div>
                      )}

                      {activeCustomOrder.status === "completed" && (
                        <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-sm text-xs space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <p className="font-bold flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                Delivered — Order Completed
                              </p>
                              <p className="text-emerald-800 text-[11px] mt-0.5">
                                Delivered on {new Date(activeCustomOrder.deliveryDate || activeCustomOrder.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                {activeCustomOrder.totalTurnaroundDays && ` (Turnaround: ${activeCustomOrder.totalTurnaroundDays} days from inquiry to doorstep)`}.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleOpenCustomOrderReview(activeCustomOrder)}
                              className="self-start sm:self-auto px-3.5 py-1.5 bg-[#B99A5B] hover:bg-[#A8894A] text-[#121110] font-bold text-xs uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                            >
                              <Star className="w-3.5 h-3.5 fill-current" />
                              <span>Leave a Review</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Milestone Timeline */}
                    <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 rounded-sm shadow-sm space-y-4">
                      <h3 className="font-serif text-lg text-[#171717] flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#B99A5B]" />
                        Milestone Timeline &amp; Activity History
                      </h3>

                      <div className="space-y-3 pt-2">
                        {(activeCustomOrder.history || []).map((step, sIdx) => (
                          <div key={sIdx} className="flex items-start gap-3 text-xs border-b border-[#E8E1D4]/60 pb-3 last:border-none">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-[#171717]">{step.action}</span>
                                <span className="text-[10px] text-[#6F6A60]">{new Date(step.timestamp).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}</span>
                              </div>
                              {step.notes && <p className="text-[#6F6A60] text-[11px] mt-0.5">{step.notes}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Split Artwork Preview: Artwork Reference & Artwork Progress */}
                    <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-5 rounded-sm shadow-sm space-y-3">
                      <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-2">
                        <h4 className="text-xs uppercase tracking-wider text-[#B99A5B] font-bold">
                          Artwork Preview &amp; Progress
                        </h4>
                        <span className="text-[10px] text-[#6F6A60] font-mono">
                          Click either image to expand
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        {/* 1. Artwork Reference (Customer Uploaded) */}
                        <div className="space-y-1.5">
                          <span className="block text-[11px] font-mono font-bold text-[#6F6A60] uppercase">
                            Artwork Reference (Your Upload)
                          </span>
                          <div
                            onClick={() => {
                              const refImg = (activeCustomOrder.referenceImages && activeCustomOrder.referenceImages[0]) || "";
                              if (refImg) setLightboxImage({ src: refImg, title: "Customer Artwork Reference" });
                            }}
                            className="relative h-60 bg-[#FAF8F2] overflow-hidden rounded-sm border border-[#E8E1D4] cursor-pointer group"
                          >
                            {activeCustomOrder.referenceImages && activeCustomOrder.referenceImages[0] ? (
                              <img
                                src={activeCustomOrder.referenceImages[0]}
                                alt="Customer Reference"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center text-[#8C857B] text-xs p-4 text-center">
                                <ImageIcon className="w-8 h-8 mb-1 text-[#C5BFB5]" />
                                <span>No reference photo attached</span>
                              </div>
                            )}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                              <Maximize2 className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" />
                            </div>
                            <div className="absolute bottom-2 left-2 bg-black/70 text-[10px] text-white px-2 py-0.5 rounded font-mono">
                              Customer Reference
                            </div>
                          </div>
                        </div>

                        {/* 2. Artwork Progress (Uploaded by Artist) */}
                        <div className="space-y-1.5">
                          <span className="block text-[11px] font-mono font-bold text-[#6F6A60] uppercase">
                            Artwork Progress (Artist Studio)
                          </span>
                          {activeCustomOrder.progressPreviewImage ? (
                            <div
                              onClick={() => setLightboxImage({ src: activeCustomOrder.progressPreviewImage, title: "Artist Artwork Progress" })}
                              className="relative h-60 bg-[#FAF8F2] overflow-hidden rounded-sm border border-[#E8E1D4] cursor-pointer group"
                            >
                              <img
                                src={activeCustomOrder.progressPreviewImage}
                                alt="Artist Artwork Progress"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                                <Maximize2 className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" />
                              </div>
                              <div className="absolute bottom-2 left-2 bg-emerald-900/80 text-[10px] text-emerald-100 px-2 py-0.5 rounded font-mono font-bold">
                                Artist Uploaded Preview
                              </div>
                            </div>
                          ) : (
                            <div className="relative h-60 bg-[#FAF8F2] overflow-hidden rounded-sm border border-[#E8E1D4] flex items-center justify-center select-none">
                              {activeCustomOrder.referenceImages && activeCustomOrder.referenceImages[0] ? (
                                <img
                                  src={activeCustomOrder.referenceImages[0]}
                                  alt="Artwork in Progress"
                                  className="w-full h-full object-cover blur-md scale-110 opacity-30"
                                />
                              ) : (
                                <div className="absolute inset-0 bg-neutral-900/40" />
                              )}
                              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-2 text-center p-4">
                                <Clock className="w-7 h-7 text-[#FACC15] animate-pulse" />
                                <span className="font-serif text-base sm:text-lg font-bold text-[#FAF8F5] tracking-wide uppercase drop-shadow-md">
                                  Artwork in Progress
                                </span>
                                <span className="text-[11px] text-[#FAF8F5]/85 font-mono max-w-xs">
                                  Our artisan is handcrafting your portrait. Work-in-progress preview will appear here.
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab: Requested Projects ("Let Us Find Your Artist") */}
        {activeTab === "requested_projects" && (
          <div>
            {projectRequests.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-12 text-center rounded-sm max-w-xl mx-auto space-y-4">
                <Palette className="w-12 h-12 text-[#E8E1D4] mx-auto stroke-[1]" />
                <h3 className="font-serif text-xl text-[#171717]">No Requested Projects Found</h3>
                <p className="text-xs text-[#6F6A60]">
                  No project requests associated with <strong>{customerEmail}</strong>. Can&apos;t decide which artist to choose? Tell us what you have in mind and we will find the perfect artist for you!
                </p>
                <Link href="/let-us-find-your-artist" className="btn-editorial-primary inline-flex text-xs py-2.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Let Us Find Your Artist</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E1D4] pb-4">
                  <div>
                    <h3 className="text-xs uppercase tracking-widest text-[#6F6A60] font-semibold">
                      Your Requested Projects ({projectRequests.length})
                    </h3>
                    <p className="text-[11px] text-[#8C827A]">
                      Projects submitted through &ldquo;Let Us Find Your Artist&rdquo; curated matchmaking.
                    </p>
                  </div>
                  <Link
                    href="/let-us-find-your-artist"
                    className="inline-flex items-center gap-1.5 text-xs text-[#B99A5B] font-bold hover:underline"
                  >
                    <span>+ Submit Another Project</span>
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  {projectRequests.map((req) => (
                    <div
                      key={req.requestId || req.id}
                      className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm p-6 shadow-sm space-y-5"
                    >
                      {/* Top Header Row */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E1D4] pb-4">
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-sm text-[#B99A5B]">{req.requestId}</span>
                          <span
                            className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                              req.status === "new"
                                ? "bg-amber-100 text-amber-900 border border-amber-300"
                                : req.status === "in_review_by_customer"
                                ? "bg-indigo-100 text-indigo-900 border border-indigo-300"
                                : req.status === "payment_pending"
                                ? "bg-amber-100 text-amber-900 border border-amber-300"
                                : req.status === "in_progress"
                                ? "bg-blue-100 text-blue-900 border border-blue-300"
                                : req.status === "out_for_delivery"
                                ? "bg-purple-100 text-purple-900 border border-purple-300"
                                : req.status === "completed"
                                ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                                : "bg-rose-100 text-rose-900 border border-rose-300"
                            }`}
                          >
                            {req.status === "new"
                              ? "In Review"
                              : req.status === "in_review_by_customer"
                              ? "Proposals Ready"
                              : req.status === "payment_pending"
                              ? "Payment Pending"
                              : req.status === "in_progress"
                              ? "In Progress"
                              : req.status === "out_for_delivery"
                              ? "Out for Delivery"
                              : req.status === "completed"
                              ? "Delivered / Completed"
                              : "Rejected"}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#6F6A60]">
                          Submitted on {new Date(req.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                      </div>

                      {/* Request Specifications */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-[#FAF8F5] p-4 rounded-sm border border-[#E8E1D4]/60 text-xs">
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#8C827A] font-bold block mb-0.5">Artwork Type</span>
                          <span className="font-semibold text-[#171717]">{req.artworkType}</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#8C827A] font-bold block mb-0.5">Surface &amp; Size</span>
                          <span className="font-semibold text-[#171717]">{req.artworkSurface} • {req.preferredSize}</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#8C827A] font-bold block mb-0.5">Budget Range</span>
                          <span className="font-semibold text-[#B99A5B]">₹{Number(req.budgetFrom || 0).toLocaleString("en-IN")} – ₹{Number(req.budgetTo || 0).toLocaleString("en-IN")}</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#8C827A] font-bold block mb-0.5">Needed By</span>
                          <span className="font-semibold text-[#171717]">{req.requiredDate || "Flexible"}</span>
                        </div>
                      </div>

                      {/* Description & Additional Instructions */}
                      <div className="space-y-2 text-xs">
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#8C827A] font-bold block mb-1">Artwork Requirements</span>
                          <p className="text-[#3A3530] leading-relaxed bg-[#FFFFFF] p-3 border border-[#E8E1D4] rounded-sm whitespace-pre-wrap">
                            {req.description}
                          </p>
                        </div>
                        {req.additionalInstructions && (
                          <div className="pt-1">
                            <span className="text-[10px] uppercase tracking-wider text-[#8C827A] font-bold block mb-1">Additional Instructions</span>
                            <p className="text-[#3A3530] text-[11px] bg-[#FFFFFF] p-2.5 border border-[#E8E1D4] rounded-sm">
                              {req.additionalInstructions}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Split Artwork Preview: Artwork Reference & Artwork Progress */}
                      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-5 rounded-sm shadow-sm space-y-3">
                        <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-2">
                          <h4 className="text-xs uppercase tracking-wider text-[#B99A5B] font-bold">
                            Artwork Preview &amp; Progress
                          </h4>
                          <span className="text-[10px] text-[#6F6A60] font-mono">
                            Click either image to expand
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                          {/* 1. Artwork Reference (Customer Uploaded) */}
                          <div className="space-y-1.5">
                            <span className="block text-[11px] font-mono font-bold text-[#6F6A60] uppercase">
                              Artwork Reference (Your Upload)
                            </span>
                            <div
                              onClick={() => {
                                const refImg = (req.referenceImages && req.referenceImages[0]) || "";
                                if (refImg) setLightboxImage({ src: refImg, title: `Project Reference (${req.requestId})` });
                              }}
                              className="relative h-60 bg-[#FAF8F2] overflow-hidden rounded-sm border border-[#E8E1D4] cursor-pointer group"
                            >
                              {req.referenceImages && req.referenceImages[0] ? (
                                <img
                                  src={req.referenceImages[0]}
                                  alt="Project Reference"
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-[#8C857B] text-xs p-4 text-center">
                                  <ImageIcon className="w-8 h-8 mb-1 text-[#C5BFB5]" />
                                  <span>No reference photo attached</span>
                                </div>
                              )}
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                                <Maximize2 className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" />
                              </div>
                              <div className="absolute bottom-2 left-2 bg-black/70 text-[10px] text-white px-2 py-0.5 rounded font-mono">
                                Customer Reference
                              </div>
                            </div>
                          </div>

                          {/* 2. Artwork Progress (Uploaded by Artist) */}
                          <div className="space-y-1.5">
                            <span className="block text-[11px] font-mono font-bold text-[#6F6A60] uppercase">
                              Artwork Progress (Artist Studio)
                            </span>
                            {req.progressPreviewImage ? (
                              <div
                                onClick={() => setLightboxImage({ src: req.progressPreviewImage, title: `Artist Artwork Progress (${req.requestId})` })}
                                className="relative h-60 bg-[#FAF8F2] overflow-hidden rounded-sm border border-[#E8E1D4] cursor-pointer group"
                              >
                                <img
                                  src={req.progressPreviewImage}
                                  alt="Artist Artwork Progress"
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                                  <Maximize2 className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" />
                                </div>
                                <div className="absolute bottom-2 left-2 bg-emerald-900/80 text-[10px] text-emerald-100 px-2 py-0.5 rounded font-mono font-bold">
                                  Artist Uploaded Preview
                                </div>
                              </div>
                            ) : (
                              <div className="relative h-60 bg-[#FAF8F2] overflow-hidden rounded-sm border border-[#E8E1D4] flex items-center justify-center select-none">
                                {req.referenceImages && req.referenceImages[0] ? (
                                  <img
                                    src={req.referenceImages[0]}
                                    alt="Artwork in Progress"
                                    className="w-full h-full object-cover blur-md scale-110 opacity-30"
                                  />
                                ) : (
                                  <div className="absolute inset-0 bg-neutral-900/40" />
                                )}
                                <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-2 text-center p-4">
                                  <Clock className="w-7 h-7 text-[#FACC15] animate-pulse" />
                                  <span className="font-serif text-base sm:text-lg font-bold text-[#FAF8F5] tracking-wide uppercase drop-shadow-md">
                                    Artwork in Progress
                                  </span>
                                  <span className="text-[11px] text-[#FAF8F5]/85 font-mono max-w-xs">
                                    Our matched artisan is handcrafting your project. Work-in-progress preview will appear here.
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Workflow States */}
                      {/* 1. Status: New (In Review) */}
                      {req.status === "new" && (
                        <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-sm text-xs text-amber-900 space-y-1">
                          <p className="font-bold flex items-center gap-1.5 text-amber-950">
                            <Clock className="w-4 h-4 text-amber-700" />
                            Curator Review in Progress
                          </p>
                          <p className="text-[11px] text-amber-800 leading-relaxed">
                            Our team is matching your specifications with master artists specializing in {req.artworkType}. Once artists confirm their timeline and quotation, their proposals will appear right here for your review and selection.
                          </p>
                        </div>
                      )}

                      {/* 2. Status: Proposals Ready for Customer Review */}
                      {req.status === "in_review_by_customer" && (
                        <div className="space-y-4">
                          <div className="p-4 bg-indigo-50/80 border border-indigo-200 rounded-sm text-xs text-indigo-950 space-y-1">
                            <p className="font-bold flex items-center gap-1.5 text-indigo-900">
                              <Sparkles className="w-4 h-4 text-indigo-600" />
                              Artist Proposals Received ({req.proposals?.length || 0})
                            </p>
                            <p className="text-[11px] text-indigo-800 leading-relaxed">
                              Our curatorial team has reviewed your project and obtained the following proposals from verified artists. Compare their quoted price, estimated timeline, and portfolios below, then accept your preferred proposal to proceed to order confirmation.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {(req.proposals || []).map((prop, pIdx) => (
                              <div
                                key={prop.id || pIdx}
                                className="bg-[#FAF8F5] border border-[#E8E1D4] hover:border-[#B99A5B] rounded-sm p-4 space-y-3 transition-colors shadow-2xs"
                              >
                                <div className="flex items-start justify-between gap-2 border-b border-[#E8E1D4] pb-2">
                                  <div>
                                    <span className="text-[10px] text-[#8C827A] font-bold uppercase tracking-wider block">Proposal #{pIdx + 1}</span>
                                    <h4 className="font-serif text-base font-bold text-[#171717]">{prop.artistName}</h4>
                                  </div>
                                  <div className="text-right">
                                    <span className="text-[10px] text-[#8C827A] uppercase tracking-wider block">Quoted Price</span>
                                    <span className="font-serif text-base font-bold text-[#B99A5B]">
                                      ₹{Number(prop.quotedPrice || 0).toLocaleString("en-IN")}
                                    </span>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-xs">
                                  <div>
                                    <span className="text-[10px] text-[#8C827A] block">Artwork Size:</span>
                                    <span className="font-medium text-[#171717]">{prop.artworkFinalSize || prop.artworkSize || req.preferredSize}</span>
                                  </div>
                                  <div>
                                    <span className="text-[10px] text-[#8C827A] block">Est. Delivery:</span>
                                    <span className="font-medium text-[#171717]">{prop.estimatedDeliveryTime || prop.estimatedDeliveryDays || "10-14 days"}</span>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
                                  {prop.artistProfileLink && (
                                    <a
                                      href={prop.artistProfileLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[#B99A5B] hover:underline flex items-center gap-1 text-[11px]"
                                    >
                                      <span>Artist Profile</span>
                                      <ExternalLink className="w-2.5 h-2.5" />
                                    </a>
                                  )}
                                  {prop.artistPortfolioLink && (
                                    <a
                                      href={prop.artistPortfolioLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[#B99A5B] hover:underline flex items-center gap-1 text-[11px]"
                                    >
                                      <span>Portfolio Link</span>
                                      <ExternalLink className="w-2.5 h-2.5" />
                                    </a>
                                  )}
                                </div>

                                {prop.notes && (
                                  <p className="text-[11px] text-[#6F6A60] bg-white p-2 border border-[#E8E1D4]/60 rounded-xs italic">
                                    &ldquo;{prop.notes}&rdquo;
                                  </p>
                                )}

                                <div className="pt-2 border-t border-[#E8E1D4]">
                                  <button
                                    onClick={() => handleAcceptProjectProposal(req.id, prop.id)}
                                    className="w-full py-2 bg-[#B99A5B] hover:bg-[#A8894A] text-[#171717] font-bold text-xs rounded-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#171717]" />
                                    <span>Accept Quote &amp; Choose {prop.artistName}</span>
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* 3. Status: Payment Pending */}
                      {req.status === "payment_pending" && (
                        <div className="p-4 bg-amber-50/90 border border-amber-300 rounded-sm space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-200 pb-3">
                            <div>
                              <p className="font-bold flex items-center gap-1.5 text-amber-950 text-xs">
                                <CreditCard className="w-4 h-4 text-amber-700" />
                                Proposal Accepted • Payment Required to Confirm Order
                              </p>
                              <p className="text-[11px] text-amber-900 mt-0.5">
                                You accepted the proposal from <strong>{req.proposalArtistName}</strong>. Please complete the commission payment to initiate production.
                              </p>
                            </div>
                            {req.paymentStatus === "payment_submitted" ? (
                              <span className="px-3.5 py-2 bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold text-xs rounded-sm shrink-0">
                                Razorpay Payment Submitted • Awaiting Verification
                              </span>
                            ) : (
                              <button
                                onClick={() => handleOpenProjectPayModal(req, { artistName: req.proposalArtistName, quotedPrice: req.proposalQuotedPrice })}
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-sm transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-sm shrink-0"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                                <span>Pay Full Amount (₹{(req.proposalQuotedPrice || req.budgetFrom || 0).toLocaleString("en-IN")})</span>
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs bg-white p-3 rounded-sm border border-amber-200">
                            <div>
                              <span className="text-[10px] text-[#6F6A60] block">Selected Artist</span>
                              <span className="font-bold text-[#171717]">{req.proposalArtistName}</span>
                              {req.proposalProfileLink && (
                                <a
                                  href={req.proposalProfileLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10px] text-[#B99A5B] hover:underline flex items-center gap-1 mt-0.5"
                                >
                                  View Profile <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              )}
                            </div>
                            <div>
                              <span className="text-[10px] text-[#6F6A60] block">Accepted Amount</span>
                              <span className="font-bold text-sm text-[#B99A5B]">
                                ₹{Number(req.proposalQuotedPrice || req.budgetFrom || 0).toLocaleString("en-IN")}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-[#6F6A60] block">Artwork Size</span>
                              <span className="font-bold text-[#171717]">{req.proposalArtworkSize || req.preferredSize}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-[#6F6A60] block">Est. Artwork Completion Time</span>
                              <span className="font-medium text-[#171717]">{req.estimatedDeliveryTime || req.proposalDeliveryDays || "10-14 days"}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 4. Active Commission Details (In Progress, Out for Delivery, or Completed) */}
                      {["in_progress", "out_for_delivery", "completed"].includes(req.status) && (
                        <div className="p-4 bg-[#FAF6EE] border border-[#B99A5B]/40 rounded-sm space-y-3">
                          <div className="flex items-center justify-between border-b border-[#B99A5B]/20 pb-2">
                            <span className="font-bold text-xs uppercase tracking-wider text-[#171717] flex items-center gap-1.5">
                              <Palette className="w-4 h-4 text-[#B99A5B]" />
                              Assigned Artist &amp; Confirmed Proposal
                            </span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              req.status === "completed"
                                ? "bg-emerald-100 text-emerald-800"
                                : req.status === "out_for_delivery"
                                ? "bg-purple-100 text-purple-800"
                                : "bg-blue-100 text-blue-800"
                            }`}>
                              {req.status === "completed"
                                ? "Completed"
                                : req.status === "out_for_delivery"
                                ? "In Transit"
                                : "In Production"}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                            <div>
                              <span className="text-[10px] text-[#6F6A60] block">Artist Name</span>
                              <span className="font-bold text-[#171717]">{req.proposalArtistName || "Artiste Viva Master Artist"}</span>
                              {req.proposalProfileLink && (
                                <a
                                  href={req.proposalProfileLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10px] text-[#B99A5B] hover:underline flex items-center gap-1 mt-0.5"
                                >
                                  View Profile <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              )}
                            </div>
                            <div>
                              <span className="text-[10px] text-[#6F6A60] block">Quoted Price</span>
                              <span className="font-bold text-sm text-[#B99A5B]">
                                ₹{Number(req.proposalQuotedPrice || req.budgetFrom || 0).toLocaleString("en-IN")}
                              </span>
                              <span className="text-[10px] text-emerald-700 block font-semibold">Payment Verified (Escrow)</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-[#6F6A60] block">Artwork Size &amp; Completion Time</span>
                              <span className="font-bold text-[#171717]">{req.proposalArtworkSize || req.preferredSize}</span>
                              <span className="text-[10px] text-[#6F6A60] block">Est. Completion: <strong className="text-[#171717]">{req.estimatedDeliveryTime || req.proposalDeliveryDays || "10-14 days"}</strong></span>
                            </div>
                            <div>
                              <span className="text-[10px] text-[#6F6A60] block">Payment Method</span>
                              <span className="font-medium text-[#171717]">{req.proposalPaymentMethod || "AV Verified Escrow"}</span>
                              {req.proposalPortfolioLink && (
                                <a
                                  href={req.proposalPortfolioLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10px] text-[#B99A5B] hover:underline flex items-center gap-1 mt-0.5"
                                >
                                  Portfolio Link <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 5. Status: Out for Delivery Tracking Details */}
                      {req.status === "out_for_delivery" && (
                        <div className="p-4 bg-purple-50/80 border border-purple-200 rounded-sm text-xs text-purple-900 space-y-2">
                          <p className="font-bold flex items-center gap-1.5 text-purple-950">
                            <Truck className="w-4 h-4 text-purple-700" />
                            Artwork In Transit (Out for Delivery)
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] bg-white p-3 rounded-sm border border-purple-200">
                            <div>
                              <span className="text-[#6F6A60] block">Shipping Partner:</span>
                              <strong className="text-[#171717]">{req.shippingPartner || "Artiste Viva White-Glove Courier"}</strong>
                            </div>
                            <div>
                              <span className="text-[#6F6A60] block">Tracking ID:</span>
                              <strong className="text-[#171717] font-mono">{req.trackingId || "In transit"}</strong>
                            </div>
                            <div>
                              {req.trackingLink ? (
                                <a
                                  href={req.trackingLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs text-[#B99A5B] font-bold hover:underline mt-2"
                                >
                                  Open Live Tracking <ExternalLink className="w-3 h-3" />
                                </a>
                              ) : (
                                <span className="text-[10px] text-[#6F6A60]">Real-time tracking link will be updated by carrier</span>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 6. Status: Delivered / Completed */}
                      {req.status === "completed" && (
                        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-sm text-xs text-emerald-900 space-y-3">
                          <div className="flex items-center justify-between">
                            <p className="font-bold flex items-center gap-1.5 text-emerald-950">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              Delivered &amp; Project Completed
                            </p>
                            <span className="text-[10px] text-emerald-700">Turnaround Verified</span>
                          </div>

                          {/* Review status */}
                          {req.reviewRating ? (
                            <div className="bg-white p-3 rounded-sm border border-emerald-200 space-y-1">
                              <span className="text-[10px] uppercase tracking-wider text-[#6F6A60] font-bold block">Your Review &amp; Rating</span>
                              <div className="flex items-center gap-1 text-amber-500">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-3.5 h-3.5 ${i < req.reviewRating ? "fill-amber-400 text-amber-500" : "text-gray-300"}`}
                                  />
                                ))}
                                <span className="text-xs font-bold text-[#171717] ml-1">{req.reviewRating}/5</span>
                              </div>
                              {req.reviewComment && (
                                <p className="text-[11px] text-[#3A3530] italic">&ldquo;{req.reviewComment}&rdquo;</p>
                              )}
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3 rounded-sm border border-emerald-200">
                              <span className="text-[11px] text-[#6F6A60]">
                                How did your artwork turn out? Share your feedback with the artist and community.
                              </span>
                              <button
                                onClick={() => handleOpenProjectReview(req)}
                                className="px-3 py-1.5 bg-[#B99A5B] hover:bg-[#A8894A] text-[#171717] text-xs font-bold rounded-sm transition-colors cursor-pointer"
                              >
                                Submit Review &amp; Rating
                              </button>
                            </div>
                          )}

                          {/* Action to report issue */}
                          <div className="flex justify-end pt-1">
                            <button
                              onClick={() => {
                                setReportingOrder({
                                  orderId: req.requestId,
                                  title: `${req.artworkType} Custom Project`,
                                  orderType: "custom_portrait",
                                });
                                setIssueCategory("Order Issue");
                                setIssueDesc("");
                                setEvidenceFile(null);
                                setEvidencePreview("");
                                setEvidenceUrl("");
                                setIssueError("");
                                setIssueSuccess("");
                                setIssueModalOpen(true);
                              }}
                              className="text-[11px] text-rose-700 hover:text-rose-900 underline cursor-pointer"
                            >
                              Report an Issue with this Delivery
                            </button>
                          </div>
                        </div>
                      )}

                      {/* 7. Status: Rejected */}
                      {req.status === "rejected" && (
                        <div className="p-4 bg-rose-50 border border-rose-200 rounded-sm text-xs text-rose-900 space-y-1">
                          <p className="font-bold flex items-center gap-1.5 text-rose-950">
                            <AlertCircle className="w-4 h-4 text-rose-600" />
                            Request Declined
                          </p>
                          <p className="text-[11px] text-rose-800">
                            <strong>Reason:</strong> {req.rejectionReason || "Artist availability or project specifications could not be matched at this time."}
                          </p>
                          <p className="text-[10px] text-rose-700 pt-1">
                            You may submit a new request with revised parameters or reach out to our concierge for custom recommendations.
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Shop Orders */}
        {activeTab === "shop" && (
          <div>
            {shopOrders.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-12 text-center rounded-sm max-w-xl mx-auto space-y-4">
                <ShoppingBag className="w-12 h-12 text-[#E8E1D4] mx-auto stroke-[1]" />
                <h3 className="font-serif text-xl text-[#171717]">No Shop Orders Found</h3>
                <p className="text-xs text-[#6F6A60]">
                  No shop purchases found for <strong>{customerEmail}</strong>. Browse our curated ready-to-ship collection.
                </p>
                <Link href="/shop" className="btn-editorial-primary inline-flex text-xs py-2.5">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Shop Artworks</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="text-xs uppercase tracking-widest text-[#6F6A60] font-semibold">
                  Your Ready-to-Ship Purchases ({shopOrders.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {shopOrders.map((ord) => (
                    <div
                      key={ord.orderId}
                      onClick={() => setSelectedShopOrder(ord)}
                      className="bg-[#FFFFFF] border border-[#E8E1D4] hover:border-[#B99A5B] p-6 rounded-sm shadow-sm space-y-4 flex flex-col justify-between cursor-pointer transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-3">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-sm text-[#B99A5B]">{ord.orderId}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-sm font-semibold uppercase ${
                              ord.status === "completed" ? "bg-emerald-100 text-emerald-800" :
                              ord.status === "out_for_delivery" ? "bg-blue-100 text-blue-800" :
                              ord.status === "failed" ? "bg-rose-100 text-rose-800" :
                              "bg-amber-100 text-amber-800"
                            }`}>
                              {(ord.status || "order_placed").replace(/_/g, " ")}
                            </span>
                          </div>
                          <span className="text-[10px] text-[#6F6A60]">
                            {new Date(ord.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </span>
                        </div>

                        <div className="flex items-start gap-4 pt-3">
                          {ord.productImage && (
                            <img src={ord.productImage} alt={ord.productName} className="w-20 h-20 object-cover rounded-sm border border-[#E8E1D4] shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <Link
                              href={`/shop/${ord.productSlug || ord.productId}`}
                              onClick={(e) => e.stopPropagation()}
                              className="hover:text-[#B99A5B] transition-colors block"
                            >
                              <h4 className="font-serif text-base text-[#171717] hover:text-[#B99A5B] truncate inline-flex items-center gap-1">
                                <span>{ord.productName}</span>
                                <ArrowUpRight className="w-3.5 h-3.5 text-[#B99A5B]" />
                              </h4>
                            </Link>
                            <p className="text-xs text-[#6F6A60]">Artisan: <strong>{ord.artistName}</strong></p>
                            <p className="text-xs text-[#6F6A60]">Qty: {ord.quantity} • Total: <strong className="text-[#B99A5B]">₹{Number(ord.totalAmount || 0).toLocaleString("en-IN")}</strong></p>
                            {ord.estimatedDeliveryTime && (
                              <p className="text-[11px] text-[#6F6A60] mt-0.5 flex items-center gap-1">
                                <Clock className="w-3 h-3 text-[#B99A5B] shrink-0" />
                                <span>Est. Completion / Delivery: <strong className="text-[#171717]">{ord.estimatedDeliveryTime}</strong></span>
                              </p>
                            )}
                            <p className="text-[11px] text-[#6F6A60] mt-1 truncate">Ship to: {ord.shippingAddress}, {ord.city}</p>
                          </div>
                        </div>

                        {/* Delivery tracking info */}
                        {ord.status === "out_for_delivery" && (
                          <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-sm text-xs text-blue-900 space-y-1">
                            <p className="font-bold flex items-center gap-1.5">
                              <Truck className="w-3.5 h-3.5 text-blue-600" />
                              Out for Delivery
                            </p>
                            <p>Courier: <strong>{ord.courierName}</strong> {ord.trackingId && `• Tracking: ${ord.trackingId}`}</p>
                          </div>
                        )}

                        {ord.status === "failed" && (
                          <div className="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-sm text-xs text-rose-900 space-y-1">
                            <p className="font-bold flex items-center gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                              Order Failed
                            </p>
                            <p>Reason: {ord.failureReason}</p>
                            <p className="text-[10px] text-rose-600">Refund: {(ord.refundStatus || "none").toUpperCase()}</p>
                          </div>
                        )}

                        {ord.status === "completed" && (
                          <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-sm text-xs text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <span>✓ Delivered on {new Date(ord.deliveryDate || ord.updatedAt).toLocaleDateString("en-IN")}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenShopOrderReview(ord);
                              }}
                              className="self-start sm:self-auto px-3 py-1 bg-[#B99A5B] hover:bg-[#A8894A] text-[#121110] font-bold text-[11px] uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1 shadow-2xs cursor-pointer"
                            >
                              <Star className="w-3 h-3 fill-current" />
                              <span>Leave a Review</span>
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#E8E1D4] flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[10px] text-[#6F6A60]">Payment: <strong>{(ord.paymentStatus || "unpaid").toUpperCase()}</strong></span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedShopOrder(ord);
                            }}
                            className="px-3 py-1.5 bg-[#FAF8F2] hover:bg-[#F4EFE6] border border-[#E8E1D4] text-[#171717] hover:text-[#B99A5B] text-xs font-semibold rounded-sm flex items-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#B99A5B]" />
                            <span>View Details</span>
                          </button>
                          {ord.paymentStatus !== "paid" && ord.status !== "failed" && ord.status !== "rejected" && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenShopPayModal(ord);
                              }}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-sm flex items-center gap-1.5 cursor-pointer shadow-xs"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              <span>Pay Now</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenIssueModal(ord, "shop");
                            }}
                            className="px-3 py-1.5 bg-[#FAF8F2] hover:bg-[#F4EFE6] border border-[#E8E1D4] text-[#171717] hover:text-[#B99A5B] text-xs font-medium rounded-sm flex items-center gap-1.5 cursor-pointer"
                          >
                            <HelpCircle className="w-3.5 h-3.5 text-[#B99A5B]" />
                            <span>Report an Issue</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab: Similar Pieces Request */}
        {activeTab === "similar_pieces" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl text-[#171717] font-semibold">
                  Similar Pieces Requests ({similarPieceRequests.length})
                </h2>
                <p className="text-xs text-[#6F6A60] mt-0.5">
                  Track custom recreations submitted from gallery artwork pages via Commission This Piece.
                </p>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#B99A5B] hover:bg-[#A38548] text-[#171717] text-xs font-bold uppercase tracking-wider rounded-sm shadow-xs self-start"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Browse Shop Gallery</span>
              </Link>
            </div>

            {similarPieceRequests.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-12 text-center rounded-sm max-w-xl mx-auto space-y-4">
                <Sparkles className="w-12 h-12 text-[#B99A5B]/50 mx-auto stroke-[1.2]" />
                <h3 className="font-serif text-xl text-[#171717]">No Similar Pieces Requests Found</h3>
                <p className="text-xs text-[#6F6A60]">
                  When you click &ldquo;Commission This Piece&rdquo; on any ready-to-ship gallery artwork, your request appears here with studio quotes and tracking.
                </p>
                <Link href="/shop" className="btn-editorial-primary inline-flex text-xs">
                  Explore Original Works
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {similarPieceRequests.map((req) => {
                  const effStatus = req.workflowStatus || (req.status === "resolved" ? "completed" : req.status === "in_progress" ? "in_progress" : "new");
                  const meta = req.metadata || {};
                  const refImg =
                    meta.photoToRecreate ||
                    meta.referencePhoto ||
                    meta.photoPreview ||
                    (Array.isArray(meta.referenceImages) && meta.referenceImages[0]) ||
                    meta.productImage ||
                    "";
                  const progressImg = req.progressPreviewImage || meta.progressPhoto || "";
                  const hasQuote = req.quotePrice != null && Number(req.quotePrice) > 0;
                  const canPay =
                    hasQuote &&
                    ["payment_pending", "quote_sent"].includes(effStatus) &&
                    req.paymentStatus !== "verified" &&
                    req.paymentStatus !== "payment_submitted";
                  const statusLabel =
                    effStatus === "payment_pending" || effStatus === "quote_sent"
                      ? "payment pending"
                      : effStatus.replace(/_/g, " ");
                  const historySteps =
                    Array.isArray(req.history) && req.history.length > 0
                      ? req.history
                      : [
                          {
                            timestamp: req.createdAt,
                            action: "Similar Piece Request Submitted",
                            actor: req.name || "Collector",
                            notes: "Submitted via Commission This Piece.",
                          },
                        ];

                  return (
                    <div key={req.id} className="space-y-4">
                      {/* Header Box (Matches Custom Portraits workflow card) */}
                      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 rounded-sm shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8E1D4] pb-4">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-mono font-bold text-[#B99A5B]">
                                Order ID: #{req.id}
                              </span>
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-sm font-semibold uppercase ${
                                  effStatus === "completed"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : effStatus === "rejected"
                                    ? "bg-red-100 text-red-800"
                                    : effStatus === "out_for_delivery"
                                    ? "bg-indigo-100 text-indigo-800"
                                    : ["payment_pending", "payment_submitted", "quote_sent"].includes(effStatus)
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-blue-50 text-blue-800"
                                }`}
                              >
                                {statusLabel}
                              </span>
                            </div>
                            <h3 className="font-serif text-2xl text-[#171717] mt-1">
                              {meta.productTitle || meta.pieceTitle || "Commission This Piece"}
                            </h3>
                            <p className="text-xs text-[#6F6A60] mt-1">
                              Size: {meta.preferredSize || meta.dimensions || '18" × 24"'} • Medium: {meta.preferredMedium || meta.medium || "Atelier Recreation"} • Artist:{" "}
                              <strong className="text-[#171717]">{req.artistName || meta.artist || "Atelier Concierge Assigning"}</strong>
                            </p>
                            <p className="text-xs text-[#6F6A60] mt-1 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-[#B99A5B] shrink-0" />
                              <span>
                                Est. Artwork Completion Time:{" "}
                                <strong className="text-[#171717]">
                                  {req.expectedCompletionDate || "Pending artist estimate"}
                                </strong>
                              </span>
                            </p>
                          </div>

                          <div className="flex flex-col sm:items-end gap-2">
                            {hasQuote && (
                              <span className="text-sm font-bold text-[#B99A5B] font-sans">
                                {formatPrice(req.quotePrice)}
                              </span>
                            )}
                            <div className="flex flex-wrap gap-2">
                              {canPay && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenSimilarPiecePayModal(req)}
                                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-sm flex items-center gap-1.5 shadow-xs cursor-pointer"
                                >
                                  <CreditCard className="w-3.5 h-3.5" />
                                  <span>Pay Now ({formatPrice(req.quotePrice)})</span>
                                </button>
                              )}
                              {req.paymentStatus === "payment_submitted" && effStatus === "payment_submitted" && (
                                <span className="px-3 py-1 bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold rounded-sm">
                                  Payment Submitted — Awaiting Owner Verification
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenIssueModal(
                                    {
                                      ...req,
                                      orderId: req.id,
                                      title: meta.productTitle || meta.pieceTitle || "Similar Piece Request",
                                      customerName: req.name,
                                      customerEmail: req.email || customerEmail,
                                    },
                                    "similar_piece"
                                  )
                                }
                                className="px-3 py-1.5 bg-[#FAF8F2] hover:bg-[#F4EFE6] border border-[#E8E1D4] text-[#171717] hover:text-[#B99A5B] text-xs font-medium rounded-sm flex items-center gap-1 cursor-pointer"
                              >
                                <HelpCircle className="w-3.5 h-3.5 text-[#B99A5B]" />
                                <span>Report an Issue</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Status Alerts */}
                        {effStatus === "rejected" && (
                          <div className="mt-4 p-4 bg-red-50 border border-red-200 text-red-900 rounded-sm text-xs space-y-1">
                            <p className="font-bold flex items-center gap-1.5">
                              <AlertCircle className="w-4 h-4 text-red-600" />
                              Request Rejected
                            </p>
                            {req.rejectionReason && (
                              <p className="text-red-700">Reason: {req.rejectionReason}</p>
                            )}
                          </div>
                        )}

                        {effStatus === "out_for_delivery" && (
                          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 text-blue-900 rounded-sm text-xs space-y-1">
                            <p className="font-bold flex items-center gap-1.5">
                              <Truck className="w-4 h-4 text-blue-600" />
                              Artwork In Transit (Out for Delivery)
                            </p>
                            <p className="text-blue-800">
                              Courier: <strong>{req.courierName || "Express Courier"}</strong>
                              {req.trackingId && ` • Tracking ID: ${req.trackingId}`}
                            </p>
                          </div>
                        )}

                        {effStatus === "completed" && (
                          <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-sm text-xs space-y-2">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div>
                                <p className="font-bold flex items-center gap-1.5">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                  Delivered — Order Completed
                                </p>
                                <p className="text-emerald-800 text-[11px] mt-0.5">
                                  Delivered on{" "}
                                  {new Date(req.deliveryDate || req.updatedAt).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                  .
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleOpenSimilarPieceReview(req)}
                                className="self-start sm:self-auto px-3.5 py-1.5 bg-[#B99A5B] hover:bg-[#A8894A] text-[#121110] font-bold text-xs uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                              >
                                <Star className="w-3.5 h-3.5 fill-current" />
                                <span>Leave a Review</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {req.shippingAddress && (
                          <div className="mt-4 text-xs bg-[#FAF8F2] p-3 rounded-sm border border-[#E8E1D4]">
                            <strong className="text-[#171717]">Shipping Address:</strong>{" "}
                            <span className="text-[#6F6A60]">
                              {req.shippingName ? `${req.shippingName}, ` : ""}
                              {req.shippingAddress}, {req.shippingCity}
                              {req.shippingState ? `, ${req.shippingState}` : ""} - {req.shippingPincode}
                              {req.shippingPhone ? ` (${req.shippingPhone})` : ""}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Milestone Timeline */}
                      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 rounded-sm shadow-sm space-y-4">
                        <h3 className="font-serif text-lg text-[#171717] flex items-center gap-2">
                          <Clock className="w-4 h-4 text-[#B99A5B]" />
                          Milestone Timeline &amp; Activity History
                        </h3>

                        <div className="space-y-3 pt-2">
                          {historySteps.map((step, sIdx) => (
                            <div key={sIdx} className="flex items-start gap-3 text-xs border-b border-[#E8E1D4]/60 pb-3 last:border-none">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <span className="font-semibold text-[#171717]">{step.action}</span>
                                  <span className="text-[10px] text-[#6F6A60]">
                                    {new Date(step.timestamp).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                                  </span>
                                </div>
                                {step.notes && <p className="text-[#6F6A60] text-[11px] mt-0.5">{step.notes}</p>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Split Artwork Preview: Artwork Reference & Artwork Progress */}
                      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-5 rounded-sm shadow-sm space-y-3">
                        <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-2">
                          <h4 className="text-xs uppercase tracking-wider text-[#B99A5B] font-bold">
                            Artwork Preview &amp; Progress
                          </h4>
                          <span className="text-[10px] text-[#6F6A60] font-mono">
                            Click either image to expand
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                          <div className="space-y-1.5">
                            <span className="block text-[11px] font-mono font-bold text-[#6F6A60] uppercase">
                              Artwork Reference (Piece / Upload)
                            </span>
                            <div
                              onClick={() => {
                                if (refImg) setLightboxImage({ src: refImg, title: "Similar Piece Reference" });
                              }}
                              className="relative h-56 bg-[#FAF8F2] overflow-hidden rounded-sm border border-[#E8E1D4] cursor-pointer group"
                            >
                              {refImg ? (
                                <img
                                  src={refImg}
                                  alt="Reference Piece"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-[#8C857B] text-xs p-4 text-center">
                                  <ImageIcon className="w-8 h-8 mb-1 text-[#C5BFB5]" />
                                  <span>No reference photo attached</span>
                                </div>
                              )}
                              <div className="absolute bottom-2 left-2 bg-black/70 text-[10px] text-white px-2 py-0.5 rounded font-mono">
                                Customer Reference
                              </div>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <span className="block text-[11px] font-mono font-bold text-[#6F6A60] uppercase">
                              Artwork Progress (Artist Studio)
                            </span>
                            {progressImg ? (
                              <div
                                onClick={() => setLightboxImage({ src: progressImg, title: "Artist Artwork Progress" })}
                                className="relative h-56 bg-[#FAF8F2] overflow-hidden rounded-sm border border-[#E8E1D4] cursor-pointer group"
                              >
                                <img
                                  src={progressImg}
                                  alt="Artist Artwork Progress"
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute bottom-2 left-2 bg-emerald-900/80 text-[10px] text-emerald-100 px-2 py-0.5 rounded font-mono font-bold">
                                  Artist Uploaded Preview
                                </div>
                              </div>
                            ) : (
                              <div className="relative h-56 bg-[#FAF8F2] overflow-hidden rounded-sm border border-[#E8E1D4] flex items-center justify-center select-none">
                                <span className="px-3 py-1 bg-[#FFFFFF]/90 border border-[#E8E1D4] text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] rounded-sm">
                                  {effStatus === "rejected"
                                    ? "Request Closed"
                                    : effStatus === "in_progress"
                                    ? "Artwork in Progress — Preview Soon"
                                    : "Awaiting Studio Progress Photo"}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Reported Issues */}
        {activeTab === "issues" && (
          <div className="space-y-6">
            <h3 className="text-xs uppercase tracking-widest text-[#6F6A60] font-semibold">
              Your Reported Issues &amp; Inquiries ({issues.length})
            </h3>
            {issues.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-12 text-center rounded-sm max-w-xl mx-auto space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto stroke-[1.5]" />
                <h4 className="font-serif text-xl text-[#171717]">No Active Issues Reported</h4>
                <p className="text-xs text-[#6F6A60]">
                  All your orders are operating smoothly. If you experience an issue with damaged packaging, delivery delays, or refunds, click &ldquo;Report an Issue&rdquo; on any order card.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {issues.map((iss) => (
                  <div key={iss.issueId} className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 rounded-sm shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8E1D4] pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-bold text-sm text-[#B99A5B]">{iss.issueId}</span>
                        <span className="text-xs font-semibold text-[#171717]">Order: {iss.orderId}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-sm font-semibold uppercase ${
                          iss.status === "resolved" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                        }`}>
                          {iss.status}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#6F6A60]">
                        Submitted on {new Date(iss.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <p className="font-semibold text-[#171717]">Category: {iss.category}</p>
                      <p className="text-[#6F6A60] bg-[#FAF8F2] p-3 rounded-sm border border-[#E8E1D4]">{iss.description}</p>
                    </div>

                    {iss.status === "resolved" ? (
                      <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-sm text-xs space-y-1.5 text-emerald-950">
                        <p className="font-bold flex items-center gap-1.5 text-emerald-800">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          Owner Resolution Notes:
                        </p>
                        <p className="text-emerald-900">{iss.resolutionNotes}</p>
                        {iss.actionsTaken && <p className="text-[11px] text-emerald-700">Actions Taken: {iss.actionsTaken}</p>}
                        <p className="text-[10px] text-emerald-600 pt-1">Resolved on {new Date(iss.resolvedAt || iss.updatedAt).toLocaleDateString("en-IN")}</p>
                      </div>
                    ) : (
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-sm text-xs text-amber-900">
                        ⏳ Under Review by Artiste Viva Curators. You will be notified with resolution details here.
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
      )}

      {/* Shop Order Details Modal */}
      {selectedShopOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedShopOrder(null)}
        >
          <div
            className="bg-[#FFFFFF] border border-[#E8E1D4] w-full max-w-lg p-6 rounded-sm shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-[#B99A5B] block">{selectedShopOrder.orderId}</span>
                <h3 className="font-serif text-xl font-bold text-[#171717] mt-0.5">{selectedShopOrder.productName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedShopOrder(null)}
                className="text-[#6F6A60] hover:text-[#171717] cursor-pointer"
                aria-label="Close order details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-[#FAF8F2] border border-[#E8E1D4] p-4 rounded-sm text-xs">
              <div>
                <span className="text-[10px] uppercase text-[#6F6A60] block">Order Status</span>
                <span className="font-bold uppercase text-[#171717]">{(selectedShopOrder.status || "order_placed").replace(/_/g, " ")}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-[#6F6A60] block">Total Amount</span>
                <span className="font-bold text-[#B99A5B]">₹{Number(selectedShopOrder.totalAmount || 0).toLocaleString("en-IN")} (Qty: {selectedShopOrder.quantity || 1})</span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-[#6F6A60] block">Payment Status</span>
                <span className="font-bold uppercase text-[#171717]">{(selectedShopOrder.paymentStatus || "unpaid").toUpperCase()}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-[#6F6A60] block">Payment Reference</span>
                <span className="font-mono text-[11px] text-[#171717] break-all">{selectedShopOrder.paymentTransactionRef || "N/A"}</span>
              </div>
            </div>

            <div className="space-y-1 text-xs bg-[#FFFFFF] border border-[#E8E1D4] p-4 rounded-sm">
              <span className="text-[10px] uppercase text-[#B99A5B] font-bold block">Shipping Destination</span>
              <p className="font-semibold text-[#171717]">{selectedShopOrder.customerName}</p>
              <p className="text-[#6F6A60]">
                {selectedShopOrder.shippingAddress}, {selectedShopOrder.city}
                {selectedShopOrder.state ? `, ${selectedShopOrder.state}` : ""}
                {selectedShopOrder.pincode ? ` - ${selectedShopOrder.pincode}` : ""}
              </p>
              {selectedShopOrder.courierName && (
                <p className="text-[#171717] pt-1">
                  Courier: <strong>{selectedShopOrder.courierName}</strong>
                  {selectedShopOrder.trackingId && ` • Tracking: ${selectedShopOrder.trackingId}`}
                </p>
              )}
            </div>

            {Array.isArray(selectedShopOrder.history) && selectedShopOrder.history.length > 0 && (
              <div className="space-y-2.5">
                <span className="text-[10px] uppercase tracking-wider text-[#6F6A60] font-bold block">Activity Timeline</span>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedShopOrder.history.map((entry, idx) => (
                    <div key={idx} className="p-2.5 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#171717]">{entry.action}</span>
                        <span className="text-[10px] text-[#6F6A60]">{new Date(entry.timestamp).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}</span>
                      </div>
                      {entry.notes && <p className="text-[11px] text-[#6F6A60] mt-0.5">{entry.notes}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-[#E8E1D4]">
              <button
                type="button"
                onClick={() => setSelectedShopOrder(null)}
                className="px-4 py-2 border border-[#E8E1D4] text-[#6F6A60] rounded-sm text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {payModalOpen && payingOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] w-full max-w-md p-6 rounded-sm shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#B99A5B] tracking-wider">Escrow Protected Checkout</span>
                <h3 className="font-serif text-lg font-bold text-[#171717]">
                  Commission Payment
                </h3>
              </div>
              <button onClick={() => setPayModalOpen(false)} className="text-[#6F6A60] hover:text-[#171717]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#6F6A60]">
              Pay for order <strong className="font-mono text-[#B99A5B]">{payingOrder.orderId}</strong> ({payingOrder.title}).
            </p>

            <div className="p-3 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs flex justify-between items-center">
              <div>
                <span className="text-[#6F6A60] block text-[11px]">Total Commission Due:</span>
                <span className="font-bold text-[#171717] text-base">{formatPrice(payingOrder.approvedPrice || payingOrder.quotedPrice)}</span>
              </div>
              <span className="px-2 py-0.5 bg-[#B99A5B]/15 text-[#8C6D2B] font-bold text-[10px] rounded-xs uppercase tracking-wider">
                100% Escrow Protected
              </span>
            </div>

            {/* Shipping Address Collection (Same flow as Shop Art Checkout) */}
            <div className="p-3.5 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm space-y-2.5 text-xs">
              <h4 className="text-[11px] uppercase tracking-wider text-[#B99A5B] font-bold">Shipping Address *</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-[#6F6A60] mb-0.5">Recipient Name *</label>
                  <input
                    type="text"
                    required
                    value={shippingName}
                    onChange={(e) => setShippingName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-2.5 py-1.5 bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-[#B99A5B]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[#6F6A60] mb-0.5">Phone *</label>
                  <input
                    type="tel"
                    required
                    value={shippingPhone}
                    onChange={(e) => setShippingPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-2.5 py-1.5 bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-[#B99A5B]"
                  />
                </div>
              </div>
              <AddressDropdownFields
                streetAddress={shippingAddress}
                onStreetAddressChange={setShippingAddress}
                city={shippingCity}
                onCityChange={setShippingCity}
                state={shippingState}
                onStateChange={setShippingState}
                pincode={shippingPincode}
                onPincodeChange={setShippingPincode}
                streetLabel="Street Address *"
                streetPlaceholder="Apartment, building, street, area..."
                compact={true}
              />
            </div>

            {/* RAZORPAY ONLY CHECKOUT */}
            {publicPaymentSettings?.razorpayEnabled === false ? (
              <div className="p-4 bg-amber-50 border border-amber-300 rounded-sm text-xs text-amber-900">
                Razorpay online checkout is currently paused by the atelier. Please try again shortly.
              </div>
            ) : (
              <div className="p-4 bg-gradient-to-br from-[#FAF8F2] to-[#F5EFE6] border border-[#B99A5B]/40 rounded-sm space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#171717] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#B99A5B]" />
                    Pay with Razorpay (Instant Online)
                  </span>
                  <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 bg-[#B99A5B] text-white font-bold rounded-xs">
                    Instant
                  </span>
                </div>
                <p className="text-[11px] text-[#6F6A60] leading-relaxed">
                  Pay securely via Razorpay using UPI (Google Pay, PhonePe, Paytm), Credit/Debit Cards, or NetBanking. Escrow locks automatically and your artist is commissioned immediately.
                </p>
                <button
                  type="button"
                  onClick={handlePayWithRazorpay}
                  disabled={payWithRazorpayLoading}
                  className="w-full py-3 bg-[#B99A5B] hover:bg-[#8C6D2B] text-white font-bold text-xs uppercase tracking-wider rounded-sm transition-all shadow-sm hover:shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>
                    {payWithRazorpayLoading
                      ? "Connecting to Razorpay..."
                      : `Pay ${formatPrice(payingOrder.approvedPrice || payingOrder.quotedPrice)} via Razorpay`}
                  </span>
                </button>
                <div className="flex items-center justify-center gap-2 text-[10px] text-[#6F6A60]">
                  <span>🔒 256-bit SSL</span>
                  <span>•</span>
                  <span>Instant Escrow Lock</span>
                </div>
              </div>
            )}

            {payMessage && (
              <div className={`p-2.5 rounded-sm text-xs ${payMessage.startsWith("Error") ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"}`}>
                {payMessage}
              </div>
            )}

            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                className="px-4 py-2 border border-[#E8E1D4] text-[#6F6A60] rounded-sm text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report an Issue Modal */}
      {issueModalOpen && reportingOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] w-full max-w-lg p-6 rounded-sm shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#B99A5B] tracking-wider">Customer Support</span>
                <h3 className="font-serif text-lg font-bold text-[#171717]">
                  Report an Issue for {reportingOrder.orderId}
                </h3>
              </div>
              <button onClick={() => setIssueModalOpen(false)} className="text-[#6F6A60] hover:text-[#171717]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitIssue} className="space-y-4 text-xs">
              {issueError && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-sm text-xs">
                  {issueError}
                </div>
              )}
              {issueSuccess && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-sm text-xs">
                  {issueSuccess}
                </div>
              )}

              <div>
                <label className="block text-[11px] text-[#6F6A60] mb-1">Issue Category *</label>
                <select
                  value={issueCategory}
                  onChange={(e) => setIssueCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-[#B99A5B]"
                >
                  <option value="Order Issue">Order Issue</option>
                  <option value="Refund Request">Refund Request</option>
                  <option value="Return Request">Return Request</option>
                  <option value="Damaged Product">Damaged Product</option>
                  <option value="Incorrect Product">Incorrect Product</option>
                  <option value="Delayed Delivery">Delayed Delivery</option>
                  <option value="Payment Issue">Payment Issue</option>
                  <option value="Cancellation Request">Cancellation Request</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-[#6F6A60] mb-1">Description *</label>
                <textarea
                  rows={4}
                  required
                  value={issueDesc}
                  onChange={(e) => setIssueDesc(e.target.value)}
                  placeholder="Please describe the issue in detail (e.g. tracking not updating, packaging condition)..."
                  className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-[#B99A5B]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#6F6A60] mb-1">Optional Supporting Evidence (Photo / Screenshot)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleEvidenceFileChange}
                  className="w-full text-xs text-[#6F6A60] file:mr-3 file:py-1.5 file:px-3 file:rounded-sm file:border file:border-[#E8E1D4] file:text-xs file:bg-[#FAF8F2] file:text-[#171717] file:cursor-pointer"
                />
                {uploadingEvidence && <p className="text-[10px] text-[#B99A5B] mt-1">Uploading evidence...</p>}
                {evidencePreview && (
                  <div className="mt-2 w-20 h-20 border border-[#E8E1D4] rounded-sm overflow-hidden">
                    <img src={evidencePreview} alt="Evidence preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <p className="text-[10px] text-[#6F6A60]">
                ℹ️ Filing an issue creates a unique Issue ID permanently linked to this order. Filing does not automatically approve refunds or cancel orders.
              </p>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIssueModalOpen(false)}
                  className="px-4 py-2 border border-[#E8E1D4] text-[#6F6A60] rounded-sm text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={issueLoading}
                  className="btn-editorial-primary px-5 py-2 text-xs"
                >
                  {issueLoading ? "Submitting..." : "Submit Issue Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Unified Review Modal (Custom Orders, Project Requests, Shop Orders) */}
      {reviewModalOpen && reviewTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] w-full max-w-md p-6 rounded-sm shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#B99A5B] tracking-wider">
                  {reviewTarget.type === "shop_order" ? "Product Review" : reviewTarget.type === "custom_portrait" ? "Artist Commission Review" : "Project Review"}
                </span>
                <h3 className="font-serif text-lg font-bold text-[#171717] truncate max-w-xs">
                  {reviewTarget.title}
                </h3>
                {reviewTarget.artistName && (
                  <p className="text-[11px] text-[#6F6A60]">Artist: {reviewTarget.artistName}</p>
                )}
              </div>
              <button onClick={() => setReviewModalOpen(false)} className="text-[#6F6A60] hover:text-[#171717] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4 text-xs">
              {reviewError && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-sm text-xs">
                  {reviewError}
                </div>
              )}
              {reviewMessage && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-sm text-xs font-medium">
                  {reviewMessage}
                </div>
              )}

              <div>
                <label className="block text-[11px] text-[#6F6A60] mb-1 font-semibold">Your Rating *</label>
                <div className="flex items-center gap-2 py-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= reviewRating
                            ? "fill-amber-400 text-amber-500"
                            : "text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-[#171717] ml-2">{reviewRating} of 5 stars</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-[#6F6A60] mb-1 font-semibold">Review &amp; Feedback *</label>
                <textarea
                  rows={4}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience with the craftsmanship, packaging, communication, and overall quality..."
                  className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-[#B99A5B]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="px-4 py-2 border border-[#E8E1D4] text-[#6F6A60] rounded-sm text-xs cursor-pointer hover:bg-neutral-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewLoading}
                  className="btn-editorial-primary px-5 py-2 text-xs cursor-pointer"
                >
                  {reviewLoading ? "Saving..." : "Submit Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Modal for expandable preview images (Requirements 2 & 3) */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-[#121110] border border-white/20 rounded-lg overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-3 bg-black/60 border-b border-white/10 text-white text-xs font-mono">
              <span className="font-bold">{lightboxImage.title || "Artwork Preview"}</span>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-1 hover:bg-white/20 rounded transition-colors text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-2 flex items-center justify-center bg-black/40 overflow-auto">
              <img
                src={lightboxImage.src}
                alt={lightboxImage.title || "Expanded artwork"}
                className="max-h-[80vh] w-auto object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
