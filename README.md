cat << 'EOF' > README.md
*Social Media Backend API

A RESTful backend API built with Node.js, Express.js, MongoDB, and Cloudinary. This project provides features such as user authentication, profile management, image upload handling, follow/unfollow functionality, post management, likes, comments, and a paginated user feed.

*Features

- Authentication: Secure Signup, Login, Logout, and Token Refresh using JWT and HttpOnly cookies.
- User Profiles: User registration, profile updates, and profile statistics built using MongoDB aggregation pipelines.
- Social Graph: Follow and unfollow user functionality.
- Post Management: Create posts with image uploads handled via Cloudinary, view posts, and delete posts.
- Interactions: Toggle likes on posts and add/view post comments.
- Feed Algorithm: Home feed displaying posts from followed users with limit and page pagination.

## Tech Stack

- Runtime: Node.js
- Framework: Express.js
- Database: MongoDB with Mongoose ORM
- Authentication: JSON Web Token (JWT) and Bcrypt
- Media Storage: Cloudinary with Multer

## Environment Variables

Create a .env file in the root directory based on .env.sample and fill in the following values:

PORT=8000
MONGODB_URI=your_mongodb_connection_string
ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

## Local Setup

1. Clone the repository:
   git clone https://github.com/your-username/your-repo-name.git

2. Navigate to the project directory:
   cd your-repo-name

3. Install dependencies:
   npm install

4. Start the server:
   npm run dev
EOF