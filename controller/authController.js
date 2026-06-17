const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db =  require("../config/database");  
require("dotenv").config();

const generateToken = (user) => {
    const jwt_token = jwt.sign({id:user.id, email:user.email}, process.env.JWT_SECRET, {expiresIn: process.env.JWT_EXPIRES_IN || '7d'});
    return jwt_token;
};

const register = async (req,res) => {
    try{
        const {firstName, lastName, email, password, gender} = req.body ;
        if(!firstName || !lastName || !email || !password || !gender){
            return res.status(400).json({
                success :false,
                message :"All fields are required"
            });
        }

        // 3. Hash password (10 salt rounds)
        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await db.query(
            "INSERT INTO users(firstname, lastname, email, password, gender) VALUES (?, ? ,? ,?, ?)", 
            [firstName, lastName, email, hashedPassword, gender]
        );

        const token = generateToken({id:result.id, email});

        res.status(201).json({
            success: true,
            message: 'User registered successfully.',
            token,
            user: { id: result.id , firstName, lastName, email }
          });
      
    }
    catch(err){
        res.send(err);
    }
}

const login = async (req,res, next)=>{
    try{
        const {email, password} = req.body;
        if(!email || !password){
            return res.status(400).json({
                success: false,
                message: 'Email and Password is required'
            });
        }
        const [row] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
        const user = row[0];

        // 2. User not found — same message as wrong password (security)
        if (!user) {
            return res.status(401).json({
            success: false,
            message: 'Invalid email or password.1'
            });
        }
        // 3. Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
            success: false,
            message: 'Invalid email or password.2'
            });
        }
    
        // 4. Generate token
        const token = generateToken(user);
    
        res.json({
            success: true,
            message: 'Login successful.',
            token,
            user: { id: user.id, name: user.name, email: user.email }
        });


    }
    catch(err){
        res.send(err);
    }
}

module.exports = { register, login };