from flask import Flask, request, jsonify
from flask_restful import Api, Resource
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime
import os
from werkzeug.utils import secure_filename

app = Flask(__name__)
api = Api(app)
CORS(app)

# MongoDB Configuration
MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/video_portfolio')
client = MongoClient(MONGO_URI)
db = client.video_portfolio
videos_collection = db.videos

# File upload configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'mp4', 'mov', 'avi', 'mkv', 'webm'}
MAX_CONTENT_LENGTH = 500 * 1024 * 1024  # 500MB max file size

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_CONTENT_LENGTH

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def serialize_video(video):
    """Convert MongoDB document to JSON serializable format"""
    if video:
        video['_id'] = str(video['_id'])
        return video
    return None

class VideoList(Resource):
    def get(self):
        """Get all videos"""
        try:
            videos = list(videos_collection.find().sort('createdAt', -1))
            serialized_videos = [serialize_video(video) for video in videos]
            return {
                'success': True,
                'videos': serialized_videos,
                'total': len(serialized_videos)
            }, 200
        except Exception as e:
            return {'success': False, 'error': str(e)}, 500

    def post(self):
        """Create a new video"""
        try:
            data = request.get_json()
            
            # Validate required fields
            required_fields = ['title', 'description', 'videoUrl', 'category', 'duration']
            for field in required_fields:
                if field not in data:
                    return {'success': False, 'error': f'Missing required field: {field}'}, 400
            
            # Create video document
            video = {
                'title': data['title'],
                'description': data['description'],
                'videoUrl': data['videoUrl'],
                'thumbnailUrl': data.get('thumbnailUrl', ''),
                'category': data['category'],
                'duration': data['duration'],
                'featured': data.get('featured', False),
                'views': 0,
                'createdAt': datetime.utcnow(),
                'updatedAt': datetime.utcnow()
            }
            
            result = videos_collection.insert_one(video)
            video['_id'] = str(result.inserted_id)
            
            return {
                'success': True,
                'video': serialize_video(video),
                'message': 'Video created successfully'
            }, 201
            
        except Exception as e:
            return {'success': False, 'error': str(e)}, 500

class Video(Resource):
    def get(self, video_id):
        """Get a specific video"""
        try:
            video = videos_collection.find_one({'_id': ObjectId(video_id)})
            if not video:
                return {'success': False, 'error': 'Video not found'}, 404
            
            # Increment view count
            videos_collection.update_one(
                {'_id': ObjectId(video_id)},
                {'$inc': {'views': 1}}
            )
            
            return {
                'success': True,
                'video': serialize_video(video)
            }, 200
            
        except Exception as e:
            return {'success': False, 'error': str(e)}, 500

    def put(self, video_id):
        """Update a video"""
        try:
            data = request.get_json()
            
            # Remove _id from update data if present
            data.pop('_id', None)
            data['updatedAt'] = datetime.utcnow()
            
            result = videos_collection.update_one(
                {'_id': ObjectId(video_id)},
                {'$set': data}
            )
            
            if result.matched_count == 0:
                return {'success': False, 'error': 'Video not found'}, 404
            
            updated_video = videos_collection.find_one({'_id': ObjectId(video_id)})
            
            return {
                'success': True,
                'video': serialize_video(updated_video),
                'message': 'Video updated successfully'
            }, 200
            
        except Exception as e:
            return {'success': False, 'error': str(e)}, 500

    def delete(self, video_id):
        """Delete a video"""
        try:
            result = videos_collection.delete_one({'_id': ObjectId(video_id)})
            
            if result.deleted_count == 0:
                return {'success': False, 'error': 'Video not found'}, 404
            
            return {
                'success': True,
                'message': 'Video deleted successfully'
            }, 200
            
        except Exception as e:
            return {'success': False, 'error': str(e)}, 500

class VideoUpload(Resource):
    def post(self):
        """Handle video file upload"""
        try:
            if 'video' not in request.files:
                return {'success': False, 'error': 'No video file provided'}, 400
            
            file = request.files['video']
            
            if file.filename == '':
                return {'success': False, 'error': 'No file selected'}, 400
            
            if file and allowed_file(file.filename):
                filename = secure_filename(file.filename)
                # Add timestamp to avoid filename conflicts
                timestamp = datetime.now().strftime('%Y%m%d_%H%M%S_')
                filename = timestamp + filename
                
                filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
                
                # Create upload directory if it doesn't exist
                os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
                
                file.save(filepath)
                
                # Return the file URL (adjust based on your server setup)
                file_url = f"/uploads/{filename}"
                
                return {
                    'success': True,
                    'videoUrl': file_url,
                    'filename': filename,
                    'message': 'Video uploaded successfully'
                }, 200
            else:
                return {'success': False, 'error': 'Invalid file type'}, 400
                
        except Exception as e:
            return {'success': False, 'error': str(e)}, 500

class VideoStats(Resource):
    def get(self):
        """Get video statistics"""
        try:
            total_videos = videos_collection.count_documents({})
            featured_videos = videos_collection.count_documents({'featured': True})
            
            # Get total views
            pipeline = [
                {'$group': {'_id': None, 'totalViews': {'$sum': '$views'}}}
            ]
            views_result = list(videos_collection.aggregate(pipeline))
            total_views = views_result[0]['totalViews'] if views_result else 0
            
            # Get categories
            categories = videos_collection.distinct('category')
            
            # Get recent videos
            recent_videos = list(videos_collection.find().sort('createdAt', -1).limit(5))
            
            return {
                'success': True,
                'stats': {
                    'totalVideos': total_videos,
                    'featuredVideos': featured_videos,
                    'totalViews': total_views,
                    'categories': categories,
                    'recentVideos': [serialize_video(video) for video in recent_videos]
                }
            }, 200
            
        except Exception as e:
            return {'success': False, 'error': str(e)}, 500

# API Routes
api.add_resource(VideoList, '/api/videos')
api.add_resource(Video, '/api/videos/<string:video_id>')
api.add_resource(VideoUpload, '/api/upload')
api.add_resource(VideoStats, '/api/stats')

# Health check endpoint
@app.route('/health')
def health_check():
    return jsonify({'status': 'healthy', 'timestamp': datetime.utcnow().isoformat()})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
