import { NextRequest, NextResponse } from "next/server";
import { getAllBlogPosts, getBlogCategories, getFeaturedBlogPosts } from "@/lib/blogData";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const featured = searchParams.get("featured");
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!, 10) : undefined;

    let posts = getAllBlogPosts();

    if (featured === "true") {
      posts = getFeaturedBlogPosts(limit || 3);
      return NextResponse.json({ posts, total: posts.length, categories: getBlogCategories() });
    }

    if (category && category !== "All") {
      posts = posts.filter(
        (p) => p.category.toLowerCase() === category.toLowerCase()
      );
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.author.name.toLowerCase().includes(q)
      );
    }

    if (limit && limit > 0) {
      posts = posts.slice(0, limit);
    }

    return NextResponse.json({
      posts,
      total: posts.length,
      categories: ["All", ...getBlogCategories()],
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch blog posts", details: error.message },
      { status: 500 }
    );
  }
}
