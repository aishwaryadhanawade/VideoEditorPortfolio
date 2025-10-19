from pymongo import MongoClient
from datetime import datetime
import os

# MongoDB Configuration
MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/video_portfolio')

def setup_database():
    """Initialize MongoDB database with collections and indexes"""
    try:
        client = MongoClient(MONGO_URI)
        db = client.video_portfolio
        
        # Create videos collection
        videos_collection = db.videos
        
        # Create indexes for better performance
        videos_collection.create_index([('createdAt', -1)])  # Sort by creation date
        videos_collection.create_index([('category', 1)])    # Filter by category
        videos_collection.create_index([('featured', 1)])    # Filter featured videos
        videos_collection.create_index([('views', -1)])      # Sort by popularity
        
        # Insert sample data
        sample_videos = [
            {
                'title': 'Epic Commercial Campaign',
                'description': 'A high-energy commercial that showcases the power of visual storytelling in advertising. This project involved complex motion graphics and seamless transitions.',
                'videoUrl': 'https://example.com/videos/commercial1.mp4',
                'thumbnailUrl': 'https://example.com/thumbnails/commercial1.jpg',
                'category': 'commercial',
                'duration': '2:30',
                'featured': True,
                'views': 1250,
                'createdAt': datetime(2024, 1, 15),
                'updatedAt': datetime(2024, 1, 15)
            },
            {
                'title': 'Indie Music Video',
                'description': 'Creative music video with stunning visuals and seamless editing. Features dynamic color grading and innovative camera work.',
                'videoUrl': 'https://example.com/videos/music1.mp4',
                'thumbnailUrl': 'https://example.com/thumbnails/music1.jpg',
                'category': 'music video',
                'duration': '3:45',
                'featured': True,
                'views': 890,
                'createdAt': datetime(2024, 1, 10),
                'updatedAt': datetime(2024, 1, 10)
            },
            {
                'title': 'Corporate Brand Story',
                'description': 'Professional corporate video that tells a compelling brand story. Clean editing style with professional voice-over integration.',
                'videoUrl': 'https://example.com/videos/corporate1.mp4',
                'thumbnailUrl': 'https://example.com/thumbnails/corporate1.jpg',
                'category': 'corporate',
                'duration': '1:45',
                'featured': False,
                'views': 567,
                'createdAt': datetime(2024, 1, 5),
                'updatedAt': datetime(2024, 1, 5)
            },
            {
                'title': 'Documentary Short',
                'description': 'Compelling documentary editing that weaves together interviews and b-roll footage to create an engaging narrative.',
                'videoUrl': 'https://example.com/videos/documentary1.mp4',
                'thumbnailUrl': 'https://example.com/thumbnails/documentary1.jpg',
                'category': 'documentary',
                'duration': '2:15',
                'featured': False,
                'views': 423,
                'createdAt': datetime(2024, 1, 1),
                'updatedAt': datetime(2024, 1, 1)
            },
            {
                'title': 'Artistic Short Film',
                'description': 'Creative short film with experimental editing techniques and artistic visual storytelling.',
                'videoUrl': 'https://example.com/videos/shortfilm1.mp4',
                'thumbnailUrl': 'https://example.com/thumbnails/shortfilm1.jpg',
                'category': 'short film',
                'duration': '2:50',
                'featured': True,
                'views': 756,
                'createdAt': datetime(2023, 12, 28),
                'updatedAt': datetime(2023, 12, 28)
            }
        ]
        
        # Clear existing data and insert sample data
        videos_collection.delete_many({})
        videos_collection.insert_many(sample_videos)
        
        print("Database setup completed successfully!")
        print(f"Inserted {len(sample_videos)} sample videos")
        print("Created indexes for optimal performance")
        
        # Print collection stats
        total_videos = videos_collection.count_documents({})
        featured_count = videos_collection.count_documents({'featured': True})
        categories = videos_collection.distinct('category')
        
        print(f"\nDatabase Statistics:")
        print(f"Total videos: {total_videos}")
        print(f"Featured videos: {featured_count}")
        print(f"Categories: {', '.join(categories)}")
        
    except Exception as e:
        print(f"Error setting up database: {e}")
    finally:
        client.close()

if __name__ == '__main__':
    setup_database()
