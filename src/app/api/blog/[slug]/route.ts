import { NextRequest, NextResponse } from "next/server";
import { getBlogPostBySlug, getRelatedBlogPosts } from "@/lib/blogData";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const post = getBlogPostBySlug(slug);

    if (!post) {
      return NextResponse.json(
        { error: "Blog post not found" },
        { status: 404 }
      );
    }

    const relatedPosts = getRelatedBlogPosts(slug, 3);

    return NextResponse.json({
      post,
      relatedPosts,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch blog post", details: error.message },
      { status: 500 }
    );
  }
}
