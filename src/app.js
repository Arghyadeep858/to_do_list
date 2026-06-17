const express = require('express');
const app = express();
app.use(express.json()); //Parse JSON Data
app.use(express.urlencoded({ extended: true })); // Parse form data

app.use('/api/todos', require('../routes/authRoute'));

app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});


// app.use('/api/todos', require('../routes/todoRoute'));

module.exports = app;
