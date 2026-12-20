import React from "react";
import { UserCheck, FileUp, CreditCard, Palette, Truck, ShieldCheck, Sparkles } from "lucide-react";

export default function HowItWorks({ onOpenCalculator }) {
  const steps = [
    {
      number: "01",
      title: "Choose Artist & Medium",
      description: "Browse our collection of verified Indian master artists across Oil, Acrylic, Charcoal, Watercolor, and Pencil. Compare portfolios, reviews, and turnaround times.",
      icon: UserCheck,
    },
    {
      number: "02",
      title: "Submit Your Photo & Specs",
      description: "Upload your favorite photograph (single person, couple, family, or pet). Select canvas size, number of faces, framing choices, and special background notes.",
      icon: FileUp,
    },
    {
      number: "03",
      title: "Artist Confirmation & Lock",
      description: "Your chosen artist reviews your reference photo and accepts the commission. Lock your order with transparent pricing and no hidden costs.",
      icon: CreditCard,
    },
    {
      number: "04",
      title: "Creation & Free Revisions",
      description: "The artist hand-paints your portrait. Receive high-res progress preview photos/videos and request unlimited free revisions until it is 100% perfect.",
      icon: Palette,
    },
    {
      number: "05",
      title: "Insured Doorstep Delivery",
      description: "Once approved, your finished canvas is framed or tube-rolled, securely packaged in protective layers, and shipped directly to your doorstep across India.",
      icon: Truck,
    },
  ];

  return (
    <section id="how-it-works" className="py-20 bg-[#0a0a0e] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">Simple 5-Step Journey</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">
            How Artiste Viva <span className="gold-gradient-text italic font-normal">Works</span>
          </h2>
          <p className="text-neutral-400 text-sm sm:text-base">
            No endless back-and-forth searching, no stress. A transparent, protected ordering process from photo upload to framed masterpiece.
          </p>
        </div>

        {/* Workflow Timeline Steps Grid */}
        <div className="grid md:grid-cols-5 gap-6 relative">
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <div
                key={step.number}
                className="glass-panel p-6 rounded-2xl border border-neutral-800 hover:border-amber-500/30 transition-all duration-300 flex flex-col justify-between space-y-4 text-left group relative"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-serif font-bold gold-gradient-text">{step.number}</span>
                    <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 group-hover:border-amber-500/40 text-amber-400 flex items-center justify-center transition-colors">
                      <IconComponent className="w-5 h-5" />
                    </div>
                  </div>

                  <h3 className="text-base font-serif font-bold text-white group-hover:text-amber-300 transition-colors mb-2">
                    {step.title}
                  </h3>

                  <p className="text-xs text-neutral-400 leading-relaxed">{step.description}</p>
                </div>

                <div className="pt-3 border-t border-neutral-800/80 text-[10px] text-amber-400 font-medium">
                  Step {index + 1} of 5
                </div>
              </div>
            );
          })}
        </div>

        {/* Banner & Specialized Pathways: Get Proposal & Similar Piece */}
        <div className="mt-12 grid md:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-2xl border border-neutral-800 text-left space-y-3">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-amber-400">
              Concierge Matching • Min. ₹5,000
            </span>
            <h3 className="text-xl font-serif font-bold text-white">Get Proposal</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Have a custom concept or large canvas (A2+) in mind? Submit your project details, Project Images, and budget (starting ₹5,000). Artiste Viva matches vetted artists who send competing proposals with pricing and completion timelines for you to choose from.
            </p>
          </div>
          <div className="glass-panel p-6 rounded-2xl border border-neutral-800 text-left space-y-3">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-amber-400">
              Custom Recreation • Shop Inspired
            </span>
            <h3 className="text-xl font-serif font-bold text-white">Similar Piece</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Love a Shop artwork that sold out or want it tailored to your wall dimensions? Request a Similar Piece directly from the product page. Once our studio approves pricing and completion time, pay securely and track progress photos to doorstep delivery.
            </p>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="mt-16 glass-panel p-8 rounded-3xl border border-amber-500/20 text-center max-w-3xl mx-auto space-y-4">
          <h3 className="text-2xl font-serif font-bold text-white">Ready to Turn Your Photo Into Hand-Painted Art?</h3>
          <p className="text-neutral-300 text-sm max-w-xl mx-auto">
            Experience the joy of gifting an emotional keepsake. Unlimited revisions, 100% handmade guarantee, doorstep delivery.
          </p>
          <button
            onClick={onOpenCalculator}
            className="px-8 py-3.5 rounded-xl gold-gradient-bg text-neutral-950 font-bold text-sm hover:brightness-110 shadow-xl inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 fill-neutral-950" />
            <span>Start Your Order Now</span>
          </button>
        </div>
      </div>
    </section>
  );
}
