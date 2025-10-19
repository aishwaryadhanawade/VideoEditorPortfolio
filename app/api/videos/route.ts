import { type NextRequest, NextResponse } from "next/server"

// Mock database - In production, replace with MongoDB connection
const videos = [
  {
    _id: "1",
    title: "Epic Commercial Campaign",
    description: "A high-energy commercial that showcases the power of visual storytelling in advertising.",
    videoUrl: "https://example.com/video1.mp4",
    thumbnailUrl: "/placeholder.svg?height=300&width=400",
    category: "commercial",
    duration: "2:30",
    featured: true,
    createdAt: "2024-01-15",
    views: 1250,
  },
  {
    _id: "2",
    title: "Indie Music Video",
    description: "Creative music video with stunning visuals and seamless editing.",
    videoUrl: "https://example.com/video2.mp4",
    thumbnailUrl: "/placeholder.svg?height=300&width=400",
    category: "music video",
    duration: "3:45",
    featured: true,
    createdAt: "2024-01-10",
    views: 890,
  },
  {
    _id: "3",
    title: "Corporate Brand Story",
    description: "Professional corporate video that tells a compelling brand story.",
    videoUrl: "https://example.com/video3.mp4",
    thumbnailUrl: "/placeholder.svg?height=300&width=400",
    category: "corporate",
    duration: "1:45",
    featured: false,
    createdAt: "2024-01-05",
    views: 567,
  },
]

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      videos: videos.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to fetch videos" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const newVideo = {
      _id: Date.now().toString(),
      ...body,
      createdAt: new Date().toISOString(),
      views: 0,
    }

    videos.push(newVideo)

    return NextResponse.json(
      {
        success: true,
        video: newVideo,
      },
      { status: 201 },
    )
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to create video" }, { status: 500 })
  }
}
