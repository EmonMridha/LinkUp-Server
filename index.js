const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.v9x5iie.mongodb.net/?appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {

    try {
        // Connect the client to the server	(optional starting in v4.7)
        await client.connect();

        const postsCollection = client.db('LinkUp').collection('Posts')

        // Post 
        app.post('/posts', async (req, res) => {
            const postData = req.body;
            postData.createdAt = new Date();
            postData.likes = 0
            postData.comments = 0
            postData.shares = 0
            postData.likedBy = []
            const result = await postsCollection.insertOne(postData) // Sending the data to the database and saving the confirmation message here
            res.send(result) // Sending the confirmation message to the client
        })

        // Get all the posts
        app.get('/posts', async (req, res) => {
            const result = await postsCollection.find().toArray(); // Getting all the posts data here and saving here
            res.send(result)// Sending all the post data to the client
        })

        // Add Like
        app.patch('/posts/like/:id', async (req, res) => {
            const id = req.params.id; // Storing the id form the request url
            const userEmail = req.body.email; // Storing the email form the request body

            try {
                const post = await postsCollection.findOne({ _id: new ObjectId(id) });

                let update;

                if (post.likedBy?.includes(userEmail)) {
                    update = {
                        $inc: { likes: -1 },
                        $pull: { likedBy: userEmail }
                    };
                } else {
                    update = {
                        $inc: { likes: 1 },
                        $push: { likedBy: userEmail }
                    }
                }
                const result = await postsCollection.updateOne(
                    { _id: new ObjectId(id) },
                    update
                ); // Updating the post with update variable
                
                const updatedPost = await postsCollection.findOne({ _id: new ObjectId(id) }) // Fetching the updated post from database

                // Send updated likes count back
                res.send({ likes: updatedPost.likes,likedBy:updatedPost.likedBy }); // Only sending the likes key to the client from the updatedPost

            } catch (error) {
                res.status(500).send({ message: 'Failed to toggle like' });
            }
        })


        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


// Middleware
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('LinkUp server is running');
})

// Start the server 
app.listen(port, () => {
    console.log(`Servers is running on port ${port}`);
});