const express = require('express');
const connection = require('../config/database');
const app = express();

app.use(express.json());


connection.connect((err)=>{
    if(err) throw err;
    console.log('Connected to MySQL database');
});


app.post('/create-user', (req, res)=>{
    const { firstname, lastname, email, password, gender } = req.body;
    const user = { firstname, lastname, email, password, gender };
    const query = 'INSERT INTO users (firstname, lastname, email, password, gender) VALUES (?, ?, ?, ?, ?)';
    connection.query(query, [firstname, lastname, email, password, gender], (err, result)=>{
        if(err) throw err;
        res.status(201).json({ message: 'User created successfully', user: result.insertId });
    });
});

app.get('/get-users', (req, res)=>{
    const query = "SELECT * FROM users WHERE is_deleted = 0";
    connection.query(query, (err, result)=>{
        if(err) throw err;
        res.status(200).json({ message : "Users fetched successfully", users: result });
    });
});

app.listen(3000, ()=>console.log('Server is running on port 3000'));
