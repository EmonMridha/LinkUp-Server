const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { MongoClient, ServerApiVersion } = require('mongodb');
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

        app.post('/posts', async (req, res) => {
            const postData = req.body;
            const result = await postsCollection.insertOne(postData) // Sending the data to the database and saving the confirmation message here
            res.send(result) // Sending the confirmation message to the client
        })

        app.get('/posts', async (req, res) => {
            const result = await postsCollection.find().toArray(); // Getting all the posts data here and saving here
            res.send(result)// Sending all the post data to the client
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