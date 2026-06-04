import express from "express"
import { expressMiddleware } from "@as-integrations/express5"
import { ApolloServer } from "@apollo/server"
import bodyParser from "body-parser"
import cors from "cors"
import axios from "axios"



async function startServer() {
    const app=express()
    const server=new ApolloServer({
        typeDefs:`

        type User{
        id:ID!
        name:String!
        username:String!
        email:String!
        phone:String!
        website:String!
        }

        type Todo{
        id:ID!
        userId:String!
        title:String!
        completed:Boolean!
        user:User
        }
    
        type Query{
        getTodos:[Todo]
        getAllUsers:[User]
        getUserById(id:ID!):User
        }

        `,
        resolvers:{
             Todo:{
                user:async(todo)=> (await axios.get(`https://jsonplaceholder.typicode.com/users/${todo.userId}`)).data
            },
            Query:{
                getTodos:async()=> (await axios.get("https://jsonplaceholder.typicode.com/todos")).data,
                getAllUsers:async()=> (await axios.get("https://jsonplaceholder.typicode.com/users")).data,
                getUserById:async(parent,{id})=> (await axios.get(`https://jsonplaceholder.typicode.com/users/${id}`)).data
            }
        }
    })

    app.use(bodyParser.json())
    app.use(cors())

    await server.start()

    app.use("/graphql",expressMiddleware(server))

    app.listen(8000,()=> console.log("Server started at port 8000"))
}

startServer()
