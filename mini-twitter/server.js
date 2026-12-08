const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());


const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mini-twitter";

const Post = mongoose.model("Post", new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true }
}));

const Comment = mongoose.model("Comment", new mongoose.Schema({
    postId: { type: mongoose.Schema.Types.ObjectId, ref: "Post", required: true },
    content: { type: String, required: true }
}));

// Finds a post by the :id in the URL. Returns null if the id is not a valid ObjectId or no post has it.
async function findPost(id) {
    if (!mongoose.isValidObjectId(id)) {
        return null;
    }
    return Post.findById(id);
}

// GET / -> simple check that the server is running
app.get("/", (req, res) => {
    res.send("Hello from Express! Mini-twitter API is running with MongoDB. Try GET /posts");
});

// GET /posts -> list all posts
app.get("/posts", async (req, res) => {
    const posts = await Post.find();
    res.json(posts);
});

// GET /posts/:id -> get one post
app.get("/posts/:id", async (req, res) => {
    const post = await findPost(req.params.id);
    if (!post) {
        return res.status(404).send("Post not found");
    }
    res.json(post);
});

// POST /posts -> create a post
app.post("/posts", async (req, res) => {
    // receive a JSON payload like {"title": "...", "content": "..."}
    const post = await Post.create({
        title: req.body["title"],
        content: req.body["content"]
    });
    console.log(`Added post ${JSON.stringify(post)}`);
    res.status(201);
    res.json(post);
});

// PUT /posts/:id -> update a post
app.put("/posts/:id", async (req, res) => {
    // receive a JSON payload like {"title": "...", "content": "..."}
    const post = await findPost(req.params.id);
    if (!post) {
        return res.status(404).send("Post not found");
    }
    post.title = req.body["title"];
    post.content = req.body["content"];
    await post.save();
    console.log(`Updated post ${JSON.stringify(post)}`);
    res.json(post);
});

// DELETE /posts/:id -> delete a post and its comments
app.delete("/posts/:id", async (req, res) => {
    const post = await findPost(req.params.id);
    if (!post) {
        return res.status(404).send("Post not found");
    }
    await Comment.deleteMany({ postId: post._id });
    await post.deleteOne();
    console.log(`Deleted post ${post._id}`);
    res.status(204);
    res.end();
});

// GET /posts/:id/comments -> all comments on a post
app.get("/posts/:id/comments", async (req, res) => {
    const post = await findPost(req.params.id);
    if (!post) {
        return res.status(404).send("Post not found");
    }
    const comments = await Comment.find({ postId: post._id });
    res.json(comments);
});

// POST /posts/:id/comments -> add a comment to a post
app.post("/posts/:id/comments", async (req, res) => {
    // receive a JSON payload like {"content": "..."}
    const post = await findPost(req.params.id);
    if (!post) {
        return res.status(404).send("Post not found");
    }
    const comment = await Comment.create({
        postId: post._id,
        content: req.body["content"]
    });
    console.log(`Added comment ${JSON.stringify(comment)}`);
    res.status(201);
    res.json(comment);
});

// Missing title/content -> 400 instead of a server error
app.use((err, req, res, next) => {
    if (err.name === "ValidationError") {
        return res.status(400).send(err.message);
    }
    console.error(err);
    res.status(500).send("Server error");
});

// Connect to MongoDB first, then start the server
mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log("Connected to MongoDB");
        app.listen(3000, () => {
            console.log("Server running on http://localhost:3000");
        });
    })
    .catch((err) => {
        console.error("Could not connect to MongoDB:", err.message);
        process.exit(1);
    });
