const fs = require('fs');

let content = fs.readFileSync('src/app/page.tsx', 'utf8');

// 1. Add "use client" and necessary imports
if (!content.includes('"use client"')) {
    content = '"use client";\nimport { useRef, useState } from "react";\nimport { useRouter } from "next/navigation";\n' + content;
}

// 2. Add refs and router to Home component
content = content.replace(
    'export default function Home() {',
    `export default function Home() {
  const router = useRouter();
  const carouselRef = useRef(null);

  const scrollCarousel = (direction) => {
    if (carouselRef.current) {
      const scrollAmount = 350;
      carouselRef.current.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    router.push('/artists');
  };

  const handleAction = (e, action) => {
    e.preventDefault();
    alert(action);
  };
`
);

// 3. Fix the Search Artists form
content = content.replace(
    '<form className="grid grid-cols-1 md:grid-cols-4 gap-space-md items-end">',
    '<form className="grid grid-cols-1 md:grid-cols-4 gap-space-md items-end" onSubmit={handleSearch}>'
);

// 4. Fix Carousel container (add ref, overflow-x-auto, snap-x)
// Currently it is: <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
// Wait, the carousel in the UI is actually a grid! It's not scrolling horizontally! 
// Let me change the grid to a flex container with overflow for the carousel section.
content = content.replace(
    '<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">',
    '<div ref={carouselRef} className="flex gap-gutter overflow-x-auto snap-x snap-mandatory pb-space-sm scrollbar-hide" style={{ scrollbarWidth: "none" }}>'
);
// Make the items in the carousel snap-start and shrink-0
// There are 6 items in the carousel. Let's replace `<div className="flex flex-col group">` with `<div className="flex flex-col group shrink-0 w-[300px] snap-start">`
// Wait, replacing all of them might break the Trending Products grid too, because they also use `<div className="flex flex-col group relative">`
content = content.replace(/<div className="flex flex-col group">/g, '<div className="flex flex-col group shrink-0 w-[300px] md:w-[320px] snap-start">');

// 5. Fix Carousel Next/Prev buttons
content = content.replace(
    '<button aria-label="Previous" className="w-10 h-10 rounded-full border border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors">',
    '<button onClick={() => scrollCarousel("left")} aria-label="Previous" className="w-10 h-10 rounded-full border border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors">'
);
content = content.replace(
    '<button aria-label="Next" className="w-10 h-10 rounded-full border border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors">',
    '<button onClick={() => scrollCarousel("right")} aria-label="Next" className="w-10 h-10 rounded-full border border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors">'
);

// 6. Fix Favorite and Add to Cart buttons in Trending Products
content = content.replace(
    /<button aria-label="Favorite" className="absolute top-3 right-3 w-8 h-8 rounded-full bg-surface\/80 backdrop-blur-md flex items-center justify-center text-on-surface hover:text-primary transition-colors">/g,
    '<button onClick={(e) => handleAction(e, "Added to Favorites")} aria-label="Favorite" className="absolute top-3 right-3 w-8 h-8 rounded-full bg-surface/80 backdrop-blur-md flex items-center justify-center text-on-surface hover:text-primary transition-colors">'
);
content = content.replace(
    /<button aria-label="Add to cart" className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container transition-colors">/g,
    '<button onClick={(e) => handleAction(e, "Added to Cart")} aria-label="Add to cart" className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container transition-colors">'
);

fs.writeFileSync('src/app/page.tsx', content);
console.log('Fixed home page buttons');
