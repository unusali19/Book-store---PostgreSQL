const express = require("express");
const {v4: uuidv4} = require("uuid");
const app = express();
const PORT =  3001

const db = require("./db");

require('dotenv').config()

// post data in body 
app.use(express.json())

// For form data 
app.use(express.urlencoded({extended:true}));


// Get  /books -> return all the book 

app.get("/books", async(req,res)=>{
    try {
        const books = await db.query("SELECT * FROM book ORDER BY name ASC") 
        res.status(200).json({message: "all books are returned",total:books.rows.length, data: books.rows});
    } catch (error) {
        res.json({error : error.message})
    }

})

// Get /book/:id -> return speacific book 
app.get("/books/:id", async(req,res)=>{
    try {
        const {id} =req.params;
        
        const result = await db.query("SELECT * FROM BOOK WHERE id = $1", [id]);

        if(result.rows.length === 0 ){
            return res.status(404).json({success: false,message: "not found book"});
        }

        res.status(200).json({success: true , message: "book found", data: result.rows[0]});
    } catch (error) {
        res.json({error : error.message})
    }
})

// Post /book -> Create a book 

app.post("/book/create", async(req,res)=>{
    try {
        const {name, description } = req.body;
        const id = uuidv4(); 
       
        // insert book data in databse

      const newBook = await db.query( "INSERT INTO book (id, name, description) VALUES ($1, $2, $3) RETURNING *", [id, name, description] );

        res.status(201).json({
            success: true,
            message : "book is created",
            data : newBook.rows[0],
        })
    } catch (error) {
        res.json({error : error.message})
    }
})

// Delete /book/:id ->Delete a book 

app.delete("/book/delete/:id", async(req,res)=>{
    try {
        const {id} = req.params;
        
        const deleteBook = await db.query(
            "DELETE FROM book WHERE id=$1 RETURNING *",
            [id]
        )
        if(deleteBook.rows.length=== 0){
            return res.status(404).json({
                success: false,
                message: "book not found"
            })
        }

        res.status(201).json({
            success: true,
            message :"Book Delete Successfully",
        });
    } catch (error) {
        console.log({error: error.message});
    }
})

// Put /book/:id -> update a book 

app.put("/book/update/:id", async(req,res)=>{
    try {
         const {id} = req.params;
         const {name , description} = req.body;

         const updateBook = await db.query(
            "UPDATE book SET name=$1, description=$2 WHERE id=$3 RETURNING *",
            [name,description,id]
         )

         if (updateBook.rows.length === 0) { 
            return res.status(404).json({ success: false, message: "Book not found", }); 
        } 

         res.status(201).json({
            success: true,
            message : "update successful",
            data:updateBook.rows[0]
         })
    } catch (error) {
        console.log({error: error.message})
    }
})


app.listen(PORT, ()=>{
    console.log(`server is running at http://localhost:${PORT}`);
})
