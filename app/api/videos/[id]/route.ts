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

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const video = videos.find((v) => v._id === params.id)

    if (!video) {
      return NextResponse.json({ success: false, error: "Video not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, video })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to fetch video" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const videoIndex = videos.findIndex((v) => v._id === params.id)

    if (videoIndex === -1) {
      return NextResponse.json({ success: false, error: "Video not found" }, { status: 404 })
    }

    videos[videoIndex] = {
      ...videos[videoIndex],
      ...body,
      _id: params.id, // Ensure ID doesn't change
    }

    return NextResponse.json({
      success: true,
      video: videos[videoIndex],
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to update video" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const videoIndex = videos.findIndex((v) => v._id === params.id)

    if (videoIndex === -1) {
      return NextResponse.json({ success: false, error: "Video not found" }, { status: 404 })
    }

    const deletedVideo = videos.splice(videoIndex, 1)[0]

    return NextResponse.json({
      success: true,
      video: deletedVideo,
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to delete video" }, { status: 500 })
  }
}
