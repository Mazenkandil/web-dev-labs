const express = require("express");
const app = express();
app.use(express.json());

const posts = [];
const comments = [];

let nextPostId = 1;
let nextCommentId = 1;

// GET / -> simple check that the server is running
app.get("/", (req, res) => {
    res.send("Hello from Express! Mini-twitter API is running. Try GET /posts");
});

// GET /posts -> list all posts
app.get("/posts", (req, res) => {
    res.json(posts);
});

// GET /posts/:id -> get one post
app.get("/posts/:id", (req, res) => {
    const post = posts.find((p) => p.id === Number(req.params.id));
    if (!post) {
        return res.status(404).send("Post not found");
    }
    res.json(post);
});

// POST /posts -> create a post
app.post("/posts", (req, res) => {
    // receive a JSON payload like {"title": "...", "content": "..."}
    const post = {
        id: nextPostId++,
        title: req.body["title"],
        content: req.body["content"]
    };
    console.log(`Adding this new post ${JSON.stringify(post)}`);
    posts.push(post);
    console.log(`Posts: ${JSON.stringify(posts)}`);
    res.status(201);
    res.json(post);
});

// PUT /posts/:id -> update a post
app.put("/posts/:id", (req, res) => {
    // receive a JSON payload like {"title": "...", "content": "..."}
    const post = posts.find((p) => p.id === Number(req.params.id));
    if (!post) {
        return res.status(404).send("Post not found");
    }
    post.title = req.body["title"];
    post.content = req.body["content"];
    console.log(`Updated post ${JSON.stringify(post)}`);
    res.json(post);
});

// DELETE /posts/:id -> delete a post and its comments
app.delete("/posts/:id", (req, res) => {
    const id = Number(req.params.id);
    const index = posts.findIndex((p) => p.id === id);
    if (index === -1) {
        return res.status(404).send("Post not found");
    }
    posts.splice(index, 1);
    for (let i = comments.length - 1; i >= 0; i--) {
        if (comments[i].postId === id) {
            comments.splice(i, 1);
        }
    }
    console.log(`Deleted post ${id}`);
    res.status(204);
    res.end();
});

// GET /posts/:id/comments -> all comments on a post
app.get("/posts/:id/comments", (req, res) => {
    const post = posts.find((p) => p.id === Number(req.params.id));
    if (!post) {
        return res.status(404).send("Post not found");
    }
    res.json(comments.filter((c) => c.postId === post.id));
});

// POST /posts/:id/comments -> add a comment to a post
app.post("/posts/:id/comments", (req, res) => {
    // receive a JSON payload like {"content": "..."}
    const post = posts.find((p) => p.id === Number(req.params.id));
    if (!post) {
        return res.status(404).send("Post not found");
    }
    const comment = {
        id: nextCommentId++,
        postId: post.id,
        content: req.body["content"]
    };
    console.log(`Adding this new comment ${JSON.stringify(comment)}`);
    comments.push(comment);
    res.status(201);
    res.json(comment);
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
