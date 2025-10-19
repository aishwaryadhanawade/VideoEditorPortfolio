"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Progress } from "@/components/ui/progress"
import { Upload, X, CheckCircle, AlertCircle, Video } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface UploadFile {
  file: File
  id: string
  progress: number
  status: "pending" | "uploading" | "completed" | "error"
  url?: string
  thumbnailUrl?: string
}

export default function UploadPage() {
  const [files, setFiles] = useState<UploadFile[]>([])
  const [dragActive, setDragActive] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    duration: "",
    featured: false,
  })
  const [customCategory, setCustomCategory] = useState("")
  const [showCustomCategory, setShowCustomCategory] = useState(false)
  const { toast } = useToast()

  const categories = [
    "commercial",
    "music video",
    "documentary",
    "short film",
    "corporate",
    "wedding",
    "event",
    "promotional",
    "social media",
    "custom",
  ]

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const droppedFiles = Array.from(e.dataTransfer.files)
    handleFiles(droppedFiles)
  }, [])

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files)
      handleFiles(selectedFiles)
    }
  }

  const handleFiles = (newFiles: File[]) => {
    const videoFiles = newFiles.filter(
      (file) => file.type.startsWith("video/") && file.size <= 500 * 1024 * 1024, // 500MB limit
    )

    if (videoFiles.length !== newFiles.length) {
      toast({
        title: "Invalid Files",
        description: "Only video files under 500MB are allowed",
        variant: "destructive",
      })
    }

    const uploadFiles: UploadFile[] = videoFiles.map((file) => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      progress: 0,
      status: "pending",
    }))

    setFiles((prev) => [...prev, ...uploadFiles])
  }

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((file) => file.id !== id))
  }

  const uploadFile = async (uploadFile: UploadFile) => {
    const formData = new FormData()
    formData.append("video", uploadFile.file)

    try {
      setFiles((prev) => prev.map((f) => (f.id === uploadFile.id ? { ...f, status: "uploading" } : f)))

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setFiles((prev) =>
          prev.map((f) => {
            if (f.id === uploadFile.id && f.progress < 90) {
              return { ...f, progress: f.progress + 10 }
            }
            return f
          }),
        )
      }, 200)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      clearInterval(progressInterval)

      if (response.ok) {
        const data = await response.json()
        setFiles((prev) =>
          prev.map((f) =>
            f.id === uploadFile.id ? { ...f, status: "completed", progress: 100, url: data.videoUrl } : f,
          ),
        )

        toast({
          title: "Upload Successful",
          description: `${uploadFile.file.name} uploaded successfully`,
        })
      } else {
        throw new Error("Upload failed")
      }
    } catch (error) {
      setFiles((prev) => prev.map((f) => (f.id === uploadFile.id ? { ...f, status: "error", progress: 0 } : f)))

      toast({
        title: "Upload Failed",
        description: `Failed to upload ${uploadFile.file.name}`,
        variant: "destructive",
      })
    }
  }

  const uploadAllFiles = () => {
    files.filter((f) => f.status === "pending").forEach(uploadFile)
  }

  const saveVideo = async (uploadFile: UploadFile) => {
    if (!uploadFile.url || !formData.title) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    try {
      const videoData = {
        title: formData.title,
        description: formData.description,
        videoUrl: uploadFile.url,
        thumbnailUrl: uploadFile.thumbnailUrl || "",
        category: showCustomCategory ? customCategory : formData.category,
        duration: formData.duration,
        featured: formData.featured,
      }

      const response = await fetch("/api/videos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(videoData),
      })

      if (response.ok) {
        toast({
          title: "Video Saved",
          description: "Video has been added to your portfolio",
        })

        // Reset form
        setFormData({
          title: "",
          description: "",
          category: "",
          duration: "",
          featured: false,
        })
        setCustomCategory("")
        setShowCustomCategory(false)

        // Remove the saved file from the list
        removeFile(uploadFile.id)
      } else {
        throw new Error("Failed to save video")
      }
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Failed to save video to portfolio",
        variant: "destructive",
      })
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Upload Videos</h1>
              <p className="text-gray-600">Add new videos to your portfolio</p>
            </div>
            <Button onClick={() => (window.location.href = "/admin")} variant="outline">
              Back to Admin
            </Button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Area */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload Videos
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Drag & Drop Area */}
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <Video className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">Drop your videos here</p>
                <p className="text-gray-500 mb-4">or click to browse files</p>
                <input
                  type="file"
                  multiple
                  accept="video/*"
                  onChange={handleFileInput}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload">
                  <Button asChild className="cursor-pointer">
                    <span>Choose Files</span>
                  </Button>
                </label>
                <p className="text-xs text-gray-400 mt-4">Supported formats: MP4, MOV, AVI, WebM (Max: 500MB)</p>
              </div>

              {/* Upload Queue */}
              {files.length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-medium">Upload Queue ({files.length})</h3>
                    <Button onClick={uploadAllFiles} disabled={files.every((f) => f.status !== "pending")} size="sm">
                      Upload All
                    </Button>
                  </div>

                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {files.map((file) => (
                      <div key={file.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <Video className="h-5 w-5 text-gray-400" />
                            <div>
                              <p className="font-medium text-sm truncate max-w-48">{file.file.name}</p>
                              <p className="text-xs text-gray-500">{formatFileSize(file.file.size)}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {file.status === "completed" && <CheckCircle className="h-5 w-5 text-green-500" />}
                            {file.status === "error" && <AlertCircle className="h-5 w-5 text-red-500" />}
                            {file.status === "pending" && (
                              <Button size="sm" onClick={() => uploadFile(file)}>
                                Upload
                              </Button>
                            )}
                            <Button size="sm" variant="ghost" onClick={() => removeFile(file.id)}>
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {file.status === "uploading" && <Progress value={file.progress} className="h-2" />}

                        {file.status === "completed" && file.url && (
                          <div className="mt-3 pt-3 border-t">
                            <Button size="sm" onClick={() => saveVideo(file)} className="w-full">
                              Save to Portfolio
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Video Details Form */}
          <Card>
            <CardHeader>
              <CardTitle>Video Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter video title"
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe your video..."
                  rows={4}
                />
              </div>

              <div>
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => {
                    if (value === "custom") {
                      setShowCustomCategory(true)
                      setFormData({ ...formData, category: "" })
                    } else {
                      setShowCustomCategory(false)
                      setFormData({ ...formData, category: value })
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category === "custom" ? "Add Custom Category" : category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {showCustomCategory && (
                <div>
                  <Label htmlFor="customCategory">Custom Category</Label>
                  <Input
                    id="customCategory"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="Enter custom category"
                  />
                </div>
              )}

              <div>
                <Label htmlFor="duration">Duration *</Label>
                <Input
                  id="duration"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  placeholder="e.g., 2:30"
                  required
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="featured"
                  checked={formData.featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                />
                <Label htmlFor="featured">Featured Video</Label>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-medium mb-3">Quick Tips:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Keep videos between 1-3 minutes for best engagement</li>
                  <li>• Use descriptive titles that highlight the project type</li>
                  <li>• Featured videos appear prominently on your homepage</li>
                  <li>• Add detailed descriptions to showcase your skills</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Uploads */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Recent Uploads</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-500">Your recently uploaded videos will appear here...</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
