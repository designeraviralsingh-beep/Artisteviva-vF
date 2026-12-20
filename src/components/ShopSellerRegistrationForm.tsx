"use client";
import React, { useState } from "react";
import { Upload, X, CheckCircle2, AlertCircle, ShoppingBag } from "lucide-react";
import confetti from "canvas-confetti";
import { emitLiveSync } from "@/lib/liveSync";
import AddressDropdownFields from "@/components/AddressDropdownFields";
import { validateIndianAddress } from "@/lib/indiaLocations";

export default function ShopSellerRegistrationForm({ onSubmitted }: { onSubmitted?: (appId: string) => void }) {
  const [formData, setFormData] = useState({
    studioName: "",
    contactPerson: "",
    email: "",
    phone: "",
    streetAddress: "",
    city: "",
    state: "",
    pincode: "",
    productTitle: "",
    artStyleName: "", // Replaces Category dropdown with a text input
    medium: "",
    dimensions: "18\" × 24\"",
    price: "15000",
    stock: "1",
    dispatchDays: "3",
    takesMadeToOrderCommissions: "",
    description: "",
    packagingDetails: "Multi-layer bubble wrap, foam corner protectors, reinforced corrugated box.",
    termsAccepted: false
  });

  const [productPhotos, setProductPhotos] = useState<string[]>([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [applicationId, setApplicationId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleUploadPhoto = async (file: File) => {
    setUploadingPhotos(true);
    setErrorMessage("");

    try {
      const data = new FormData();
      data.append("file", file);
      const res = await fetch("/api/applications/upload", {
        method: "POST",
        body: data
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || "Upload failed");
      }
      setProductPhotos((prev) => [...prev, result.url]);
    } catch (err: any) {
      setErrorMessage(err.message || "Photo upload failed");
    } finally {
      setUploadingPhotos(false);
    }
  };

  const removePhoto = (idx: number) => {
    setProductPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!formData.studioName.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.productTitle.trim()) {
      setErrorMessage("Please complete all required studio and product fields.");
      return;
    }

    const addrCheck = validateIndianAddress({
      streetAddress: formData.streetAddress,
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
    });
    if (!addrCheck.valid) {
      setErrorMessage(addrCheck.error || "Please complete a valid studio dispatch address (State, City, PIN Code, and Street).");
      return;
    }

    if (!formData.artStyleName.trim()) {
      setErrorMessage("Please specify the Art Style Name.");
      return;
    }

    if (!formData.takesMadeToOrderCommissions) {
      setErrorMessage("Please select whether you take made-to-order commissions for this piece.");
      return;
    }

    // Requirement: Require at least 6 artwork/product photos and prevent submission with fewer than 6
    if (productPhotos.length < 6) {
      setErrorMessage(`Please upload at least 6 distinct photos of your ready-to-ship artwork/product (currently ${productPhotos.length}/6 uploaded).`);
      return;
    }

    if (!formData.termsAccepted) {
      setErrorMessage("Please certify the authentic handmade piece declaration before submitting.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationType: "shop_seller",
          name: formData.studioName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          city: `${formData.city.trim()}, ${formData.state.trim()}`,
          artForms: [formData.artStyleName.trim()],
          portfolioLink: `Ready-to-ship Product: ${formData.productTitle.trim()}`,
          about: formData.description.trim(),
          sampleImages: productPhotos,
          formData: {
            contactPerson: formData.contactPerson,
            streetAddress: formData.streetAddress,
            city: formData.city,
            state: formData.state,
            pincode: formData.pincode,
            productTitle: formData.productTitle.trim(),
            artStyleName: formData.artStyleName.trim(),
            category: formData.artStyleName.trim(),
            medium: formData.medium.trim(),
            dimensions: formData.dimensions.trim(),
            price: Number(formData.price) || 0,
            stock: Number(formData.stock) || 1,
            dispatchDays: Number(formData.dispatchDays) || 3,
            takesMadeToOrderCommissions: formData.takesMadeToOrderCommissions,
            acceptsMadeToOrderCommissions: formData.takesMadeToOrderCommissions === "Yes",
            packagingDetails: formData.packagingDetails.trim(),
            productPhotosCount: productPhotos.length
          }
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit seller registration");
      }

      setApplicationId(data.id || "");
      setSubmitSuccess(true);
      emitLiveSync(["applications"]);
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
      if (onSubmitted) onSubmitted(data.id);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to submit registration. Please check all fields.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitSuccess) {
    return (
      <div className="bg-[#FFFFFF] dark:bg-[#181816] border-3 border-[#121110] dark:border-[#3D3A32] p-8 sm:p-12 rounded-2xl text-center space-y-5 max-w-2xl mx-auto shadow-[8px_8px_0px_#121110] dark:shadow-[8px_8px_0px_#B99A5B] transition-colors">
        <div className="w-16 h-16 rounded-full bg-[#BBF7D0] border-2 border-[#16A34A] text-[#15803D] flex items-center justify-center mx-auto shadow-xs">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#8C6D2B] dark:text-[#D8B772] block">
            LISTING RECEIVED
          </span>
          <h3 className="font-serif text-3xl sm:text-4xl text-[#121110] dark:text-[#FAF8F5] font-medium">
            Product &amp; Seller Application Received!
          </h3>
        </div>
        <p className="text-sm text-[#6F6A60] dark:text-[#A8A196] leading-relaxed max-w-lg mx-auto font-sans">
          Thank you, <strong className="text-[#121110] dark:text-white font-semibold">{formData.studioName}</strong>. Your ready-made artwork listing (<span className="text-[#8C6D2B] dark:text-[#D8B772] font-semibold">{formData.productTitle}</span>) has been recorded for curation. Our team will verify the listing photos and dimensions prior to publishing in the shop.
        </p>
        <div className="p-3.5 bg-[#FAF6EE] dark:bg-[#201E1A] border-2 border-[#121110]/20 dark:border-[#3D3A32] rounded-xl text-xs text-[#6F6A60] dark:text-[#A8A196] font-mono">
          Submission Reference ID: <span className="text-[#8C6D2B] dark:text-[#D8B772] font-bold">{applicationId}</span>
        </div>
        <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A196] italic">
          Note: Ready-to-ship pieces remain pending until verified and published by the gallery owner.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#181816] border-3 border-[#121110] dark:border-[#3D3A32] p-5 sm:p-10 rounded-2xl text-left shadow-[8px_8px_0px_#121110] dark:shadow-[8px_8px_0px_#262420] space-y-8 transition-colors">
      
      {/* Form Header */}
      <div className="border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-6 space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#8C6D2B] dark:text-[#D8B772] font-bold">
          <ShoppingBag className="w-4 h-4" />
          <span>Gallery Shop Sellers</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl text-[#121110] dark:text-[#FAF8F5] font-normal">
          Shop Seller &amp; Artisan Registration
        </h2>
        <p className="text-sm text-[#6F6A60] dark:text-[#A8A196] leading-relaxed">
          List your finished, ready-to-ship original art pieces and handmade decor on the Artiste Viva gallery shop for direct pan-India purchase.
        </p>
      </div>

      {errorMessage && (
        <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-900 rounded-xl text-xs text-red-800 dark:text-red-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* 1. Seller & Studio Profile */}
        <div className="space-y-4">
          <h3 className="font-serif text-xl sm:text-2xl text-[#121110] dark:text-[#FAF8F5] border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-2 font-medium">
            1. Seller &amp; Studio Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Seller / Studio Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Studio Terra Crafts"
                value={formData.studioName}
                onChange={(e) => setFormData({ ...formData, studioName: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Contact Person Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Rajesh Kumar"
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Phone / WhatsApp Number (Preferred) *
              </label>
              <input
                type="tel"
                required
                placeholder="+91 98765 43210"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Email Address *
              </label>
              <input
                type="email"
                required
                placeholder="seller@domain.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Studio Dispatch Address (Structured Dropdown + PIN Verification) */}
          <AddressDropdownFields
            streetAddress={formData.streetAddress}
            onStreetAddressChange={(val) => setFormData((prev) => ({ ...prev, streetAddress: val }))}
            city={formData.city}
            onCityChange={(val) => setFormData((prev) => ({ ...prev, city: val }))}
            state={formData.state}
            onStateChange={(val) => setFormData((prev) => ({ ...prev, state: val }))}
            pincode={formData.pincode}
            onPincodeChange={(val) => setFormData((prev) => ({ ...prev, pincode: val }))}
            streetLabel="Studio Dispatch Address *"
            streetPlaceholder="Workshop address where artworks are safely packed and dispatched"
          />
        </div>

        {/* 2. Ready-to-Ship Product Details */}
        <div className="space-y-4">
          <h3 className="font-serif text-xl sm:text-2xl text-[#121110] dark:text-[#FAF8F5] border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-2 font-medium">
            2. Ready-Made Artwork Specifications
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Artwork / Product Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Coastal Solitude"
                value={formData.productTitle}
                onChange={(e) => setFormData({ ...formData, productTitle: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>

            {/* Art Style Name (Text Input) */}
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Art Style Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Quilled Art, Pebble Mosaic, Oil & Acrylic, Fiber Art"
                value={formData.artStyleName}
                onChange={(e) => setFormData({ ...formData, artStyleName: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Medium / Materials Used *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Selected River Stones on Raw Linen"
                value={formData.medium}
                onChange={(e) => setFormData({ ...formData, medium: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Dimensions / Size *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 16&quot; × 20&quot; (Framed)"
                value={formData.dimensions}
                onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                required
                min="100"
                step="100"
                placeholder="28500"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Stock Quantity *
              </label>
              <input
                type="number"
                required
                min="1"
                placeholder="1"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Dispatch Time (Days) *
              </label>
              <input
                type="number"
                required
                min="1"
                max="14"
                placeholder="2"
                value={formData.dispatchDays}
                onChange={(e) => setFormData({ ...formData, dispatchDays: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="p-4 bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/25 dark:border-[#3D3A32] rounded-xl space-y-2.5">
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#121110] dark:text-[#FAF8F5] font-bold">
              Do you take made-to-order commissions for this piece? *
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: "Yes", label: "Yes, I accept made-to-order" },
                { value: "No", label: "No, ready-to-ship only" },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-center justify-center gap-2 p-3 border-2 rounded-xl cursor-pointer transition-all text-xs font-mono font-bold ${
                    formData.takesMadeToOrderCommissions === opt.value
                      ? "bg-[#FACC15]/20 dark:bg-[#FACC15]/10 border-[#121110] dark:border-[#FACC15] text-[#121110] dark:text-[#FACC15] shadow-xs"
                      : "bg-[#FFFFFF] dark:bg-[#181816] border-[#E8E1D4] dark:border-[#3D3A32] text-[#6F6A60] dark:text-[#A8A196] hover:border-[#B99A5B]"
                  }`}
                >
                  <input
                    type="radio"
                    name="takesMadeToOrderCommissions"
                    required
                    value={opt.value}
                    checked={formData.takesMadeToOrderCommissions === opt.value}
                    onChange={(e) =>
                      setFormData({ ...formData, takesMadeToOrderCommissions: e.target.value })
                    }
                    className="accent-[#B99A5B]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
            <span className="text-[10px] text-[#6F6A60] dark:text-[#A8A196] block">
              Let collectors know if you can recreate or customize this artwork on order once the piece sells out.
            </span>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
              Product Description &amp; Craft Story *
            </label>
            <textarea
              rows={3}
              required
              placeholder="Describe the craftsmanship, visual inspiration, and care guidelines..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
              Packaging &amp; Protection Standard *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Triple-layer bubble wrap, moisture barrier, wood crated for transit"
              value={formData.packagingDetails}
              onChange={(e) => setFormData({ ...formData, packagingDetails: e.target.value })}
              className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* 3. Product Photos Upload (At least 6 required) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-2 flex-wrap gap-2">
            <div>
              <h3 className="font-serif text-xl sm:text-2xl text-[#121110] dark:text-[#FAF8F5] font-medium">
                3. Product Photography (Minimum 6 Distinct Photos)
              </h3>
              <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] mt-0.5">
                Upload at least 6 high-resolution photos showing artwork angles, surface texture, framing, and details.
              </p>
            </div>
            <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full border ${
              productPhotos.length >= 6 
                ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800" 
                : "bg-amber-50 dark:bg-amber-950/40 text-[#8C6D2B] dark:text-[#D8B772] border-[#B99A5B]/30"
            }`}>
              {productPhotos.length}/6 photos {productPhotos.length >= 6 ? "✓" : "(Min 6 required)"}
            </span>
          </div>

          {/* Prominent Photo Notice */}
          <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border-l-4 border-amber-600 border border-amber-200 dark:border-amber-900/50 rounded-xl flex items-start gap-3 shadow-2xs">
            <AlertCircle className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-mono text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wide">
                Photo Upload Guidelines:
              </h4>
              <p className="text-xs text-amber-900 dark:text-amber-200/90 mt-0.5 font-medium leading-relaxed">
                All uploaded photos must be free of watermarks and any kind of name, signature, logo, or other identifying text.
              </p>
            </div>
          </div>

          <div className="p-4 bg-[#FAF6EE] dark:bg-[#201E1A] border border-[#E8E1D4] dark:border-[#3D3A32] rounded-xl space-y-3">
            <div className="flex flex-wrap gap-3 items-center pt-1">
              {productPhotos.map((url, idx) => (
                <div key={idx} className="w-20 h-20 rounded-xl overflow-hidden border-2 border-[#121110]/30 dark:border-[#3D3A32] relative group bg-[#FFFFFF] dark:bg-[#181816] shadow-2xs">
                  <img src={url} alt={`Product ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(idx)}
                    className="absolute top-1 right-1 p-1 bg-black/80 rounded-full text-white hover:text-red-400 cursor-pointer"
                    title="Remove photo"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <span className="absolute bottom-1 left-1 px-1.5 bg-black/70 text-[9px] text-[#FACC15] rounded-xs font-mono font-bold">
                    #{idx + 1}
                  </span>
                </div>
              ))}

              <label className="w-20 h-20 border-2 border-dashed border-[#B99A5B] rounded-xl flex flex-col items-center justify-center text-[10px] font-mono font-bold text-[#8C6D2B] dark:text-[#D8B772] cursor-pointer hover:bg-[#FFFFFF] dark:hover:bg-[#181816] transition-colors shrink-0">
                <Upload className="w-4 h-4 mb-1 text-[#8C6D2B] dark:text-[#D8B772]" />
                <span>{uploadingPhotos ? "..." : "+ Add Photo"}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  disabled={uploadingPhotos}
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    files.forEach(f => handleUploadPhoto(f));
                  }}
                />
              </label>
            </div>
            {productPhotos.length < 6 && (
              <p className="text-[11px] text-amber-800 dark:text-amber-300 font-medium pt-1">
                Notice: You must upload at least 6 distinct artwork photos before submitting (currently {productPhotos.length}/6 uploaded).
              </p>
            )}
          </div>
        </div>

        {/* 4. Terms and Declaration */}
        <div className="pt-2 border-t border-[#E8E1D4] dark:border-[#2D2B26] space-y-4">
          <label className="flex items-start gap-3 cursor-pointer p-4 bg-[#FAF6EE] dark:bg-[#201E1A] border-2 border-[#121110]/20 dark:border-[#3D3A32] rounded-xl shadow-2xs hover:border-[#B99A5B] transition-colors">
            <input
              type="checkbox"
              required
              checked={formData.termsAccepted}
              onChange={(e) => setFormData({ ...formData, termsAccepted: e.target.checked })}
              className="mt-1 accent-[#B99A5B] w-4 h-4 cursor-pointer"
            />
            <span className="text-xs text-[#121110] dark:text-[#FAF8F5] leading-relaxed">
              I certify that this piece is an authentic, handmade original work that is currently in stock and ready for secure packaging and dispatch. I agree that product listings require owner approval before being published in the shop. I confirm that I have read and agree to all Terms &amp; Conditions, policies, and guidelines of Artiste Viva.
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting || uploadingPhotos || productPhotos.length < 6 || !formData.termsAccepted}
            className="w-full py-4 bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-50 text-[#121110] border-2 border-[#121110] font-mono text-xs font-black uppercase tracking-widest rounded-lg shadow-[3px_3px_0px_#121110] hover:translate-x-0.5 hover:translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-[#121110] border-t-transparent rounded-full animate-spin" />
                <span>Submitting Product Listing...</span>
              </>
            ) : (
              <span>Submit Ready-Made Artwork Listing</span>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
