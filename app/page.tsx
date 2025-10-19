"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Play, Award, Users, Clock, ArrowRight, Star } from "lucide-react"
import { useState, useEffect } from "react"

interface Video {
  _id: string
  title: string
  description: string
  videoUrl: string
  thumbnailUrl: string
  category: string
  duration: string
  featured: boolean
  createdAt: string
}

export default function HomePage() {
  const [videos, setVideos] = useState<Video[]>([])
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchVideos()
  }, [])

  const fetchVideos = async () => {
    try {
      const response = await fetch("/api/videos")
      const data = await response.json()
      setVideos(data.videos || [])
    } catch (error) {
      console.error("Error fetching videos:", error)
    } finally {
      setLoading(false)
    }
  }

  const categories = ["all", "commercial", "music video", "documentary", "short film", "corporate"]
  const filteredVideos =
    selectedCategory === "all" ? videos : videos.filter((video) => video.category.toLowerCase() === selectedCategory)

  const featuredVideos = videos.filter((video) => video.featured).slice(0, 3)

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 w-full z-50 bg-black/80 backdrop-blur-md border-b border-gray-800"
      >
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"
          >
            VideoMaster
          </motion.div>
          <div className="hidden md:flex space-x-8">
            <a href="#work" className="hover:text-purple-400 transition-colors">
              Work
            </a>
            <a href="#about" className="hover:text-purple-400 transition-colors">
              About
            </a>
            <a href="#services" className="hover:text-purple-400 transition-colors">
              Services
            </a>
            <a href="#contact" className="hover:text-purple-400 transition-colors">
              Contact
            </a>
            <a href="/admin" className="hover:text-purple-400 transition-colors">
              Admin
            </a>
          </div>
          <Button
            variant="outline"
            className="border-purple-400 text-purple-400 hover:bg-purple-400 hover:text-black bg-transparent"
          >
            Get Quote
          </Button>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 to-pink-900/20" />
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-center z-10 max-w-4xl mx-auto px-6"
        >
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent"
          >
            Cinematic
            <br />
            Storytelling
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-xl md:text-2xl text-gray-300 mb-8 max-w-2xl mx-auto"
          >
            Award-winning video editor crafting compelling narratives that captivate audiences and elevate brands
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-4 text-lg"
            >
              View My Work <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white text-white hover:bg-white hover:text-black px-8 py-4 text-lg bg-transparent"
            >
              <Play className="mr-2 h-5 w-5" /> Watch Reel
            </Button>
          </motion.div>
        </motion.div>

        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-purple-400 rounded-full opacity-20"
              initial={{
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
              }}
              animate={{
                y: [null, -100, window.innerHeight + 100],
                opacity: [0.2, 0.5, 0],
              }}
              transition={{
                duration: Math.random() * 10 + 10,
                repeat: Number.POSITIVE_INFINITY,
                delay: Math.random() * 5,
              }}
            />
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gray-900/50">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
          >
            <div>
              <div className="text-4xl font-bold text-purple-400 mb-2">150+</div>
              <div className="text-gray-400">Projects Completed</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-pink-400 mb-2">50+</div>
              <div className="text-gray-400">Happy Clients</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-400 mb-2">25</div>
              <div className="text-gray-400">Awards Won</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-400 mb-2">5+</div>
              <div className="text-gray-400">Years Experience</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Work */}
      <section id="work" className="py-20">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Featured Work
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              A showcase of my most impactful video editing projects
            </p>
          </motion.div>

          {/* Category Filter */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-wrap justify-center gap-4 mb-12"
          >
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                onClick={() => setSelectedCategory(category)}
                className={`capitalize ${
                  selectedCategory === category
                    ? "bg-purple-600 hover:bg-purple-700"
                    : "border-gray-600 text-gray-400 hover:text-white hover:border-purple-400"
                }`}
              >
                {category}
              </Button>
            ))}
          </motion.div>

          {/* Video Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-gray-800 rounded-lg h-64 animate-pulse" />
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {filteredVideos.map((video, index) => (
                <motion.div
                  key={video._id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -10 }}
                  className="group"
                >
                  <Card className="bg-gray-900 border-gray-800 overflow-hidden hover:border-purple-400 transition-all duration-300">
                    <div className="relative aspect-video overflow-hidden">
                      <img
                        src={video.thumbnailUrl || `/placeholder.svg?height=300&width=400&query=${video.title}`}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <Button size="lg" className="bg-purple-600 hover:bg-purple-700">
                          <Play className="mr-2 h-5 w-5" /> Play
                        </Button>
                      </div>
                      {video.featured && (
                        <Badge className="absolute top-4 left-4 bg-gradient-to-r from-purple-600 to-pink-600">
                          <Star className="w-3 h-3 mr-1" /> Featured
                        </Badge>
                      )}
                      <Badge variant="secondary" className="absolute bottom-4 right-4 bg-black/70">
                        <Clock className="w-3 h-3 mr-1" /> {video.duration}
                      </Badge>
                    </div>
                    <CardContent className="p-6">
                      <Badge variant="outline" className="mb-3 border-purple-400 text-purple-400">
                        {video.category}
                      </Badge>
                      <h3 className="text-xl font-semibold mb-2 group-hover:text-purple-400 transition-colors">
                        {video.title}
                      </h3>
                      <p className="text-gray-400 text-sm line-clamp-2">{video.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-gray-900/50">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 className="text-5xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                About Me
              </h2>
              <p className="text-lg text-gray-300 mb-6">
                I'm a passionate video editor with over 5 years of experience in creating compelling visual narratives.
                My expertise spans across commercial advertising, music videos, documentaries, and corporate content.
              </p>
              <p className="text-lg text-gray-300 mb-8">
                I believe in the power of storytelling through visual media and strive to create content that not only
                looks stunning but also connects with audiences on an emotional level.
              </p>
              <div className="grid grid-cols-2 gap-6">
                <div className="flex items-center space-x-3">
                  <Award className="h-6 w-6 text-purple-400" />
                  <span>Award Winner</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Users className="h-6 w-6 text-pink-400" />
                  <span>50+ Clients</span>
                </div>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <img src="/placeholder.svg?height=500&width=400" alt="Video Editor" className="rounded-lg shadow-2xl" />
              <div className="absolute -bottom-6 -right-6 bg-gradient-to-r from-purple-600 to-pink-600 p-6 rounded-lg">
                <div className="text-2xl font-bold">5+</div>
                <div className="text-sm">Years Experience</div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Services
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Professional video editing services tailored to your needs
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "Commercial Editing",
                description: "High-impact commercial videos that drive results and engage audiences",
                icon: "🎬",
              },
              {
                title: "Music Videos",
                description: "Creative music video editing that brings your sound to life visually",
                icon: "🎵",
              },
              {
                title: "Documentary",
                description: "Compelling documentary editing that tells powerful stories",
                icon: "📽️",
              },
              {
                title: "Corporate Videos",
                description: "Professional corporate content that elevates your brand",
                icon: "🏢",
              },
              {
                title: "Short Films",
                description: "Artistic short film editing with cinematic quality",
                icon: "🎭",
              },
              {
                title: "Social Media",
                description: "Optimized content for all social media platforms",
                icon: "📱",
              },
            ].map((service, index) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -10 }}
              >
                <Card className="bg-gray-900 border-gray-800 hover:border-purple-400 transition-all duration-300 h-full">
                  <CardContent className="p-8 text-center">
                    <div className="text-4xl mb-4">{service.icon}</div>
                    <h3 className="text-xl font-semibold mb-4 text-white">{service.title}</h3>
                    <p className="text-gray-400">{service.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-gray-900/50">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Let's Create Together
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
              Ready to bring your vision to life? Get in touch and let's discuss your next project.
            </p>
            <Button
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-4 text-lg"
            >
              Start Your Project <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-800">
        <div className="container mx-auto px-6 text-center">
          <div className="text-2xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            VideoMaster
          </div>
          <p className="text-gray-400 mb-6">Professional video editing services that elevate your content</p>
          <div className="flex justify-center space-x-6 text-gray-400">
            <a href="#" className="hover:text-purple-400 transition-colors">
              Instagram
            </a>
            <a href="#" className="hover:text-purple-400 transition-colors">
              YouTube
            </a>
            <a href="#" className="hover:text-purple-400 transition-colors">
              Vimeo
            </a>
            <a href="#" className="hover:text-purple-400 transition-colors">
              LinkedIn
            </a>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-800 text-gray-500">
            © 2024 VideoMaster. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
