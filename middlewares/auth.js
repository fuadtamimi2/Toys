const jwt = require("jsonwebtoken")

exports.auth = (req,res,next) => {

  const token = req.header("x-api-key");

  if(!token){
    return res.status(401).json({error:"You must send token 111"})
  }
  try{

    const tokenData = jwt.verify(token,process.env.TOKEN_SECRET)

    req.tokenData = tokenData

    next()
  }
  catch(err){

    return res.status(401).json({msg:"Token invalid or expired 222"})
  }
}