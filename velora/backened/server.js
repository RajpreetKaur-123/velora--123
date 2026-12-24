const path = require("path")
require("dotenv").config({ path: path.join(__dirname, ".env") })
const dns = require("dns")

dns.setServers(["8.8.8.8"])



const mongoose = require("mongoose")
const cors = require("cors")
const express = require("express")
const app = express()
const multer = require("multer")
const bcrypt=require("bcrypt")
const { stringify } = require("querystring")
const jwt =require("jsonwebtoken")
const key = process.env.JWT_SECRET;
const mongoUri = process.env.MONGODB_URI
const defaultFrontendOrigins = [
    "https://velora-123.vercel.app",
    "https://velora-123-git-main-rajpreet.vercel.app",
    "http://localhost:3000",
]
const configuredFrontendOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:3000/")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
const allowedOrigins = [...new Set([...defaultFrontendOrigins, ...configuredFrontendOrigins])]

if (!mongoUri) {
    throw new Error("Missing required environment variable: MONGODB_URI")
}
if (!key) {
    throw new Error("Missing required environment variable: JWT_SECRET")
}

app.use(cors({ origin: allowedOrigins }))
app.use(express.json())
const startServer = async () => {
    try {
        await mongoose.connect(mongoUri)
        console.log("database connected")

        app.listen(process.env.PORT || 9000, () => {
            console.log("server is running")
        })
    } catch (error) {
        console.error("MongoDB connection failed. Check the MONGODB_URI credentials and Atlas database user.", error)
        process.exit(1)
    }
}

startServer()

const velora = mongoose.Schema({
    FullName: String,
    EmailAddress: String,
    Password: String,
    Confirmpassword: String,
    Usertype:String
})
const veloramodel = mongoose.model("veloradata", velora)

app.post("/api/veloralogin", async (req, res) => {
    const check= await veloramodel.findOne({
        EmailAddress:req.body.EmailAddress
    });
    if(check){
        return res.send({statuscode:2});
    }
    const hash=bcrypt.hashSync(req.body.Password,10)
    const result = new veloramodel({
        FullName: req.body.FullName,
        EmailAddress: req.body.EmailAddress,
        Password: hash,
        Confirmpassword:hash,
        Usertype:"User"
    })
    if (result) {
        const response = await result.save()
        if (response) {
            res.send({ statuscode: 1 })
        }
        else {
            res.send({ statuscode: 0 })
        }
    }
})


app.post("/api/login", async (req, res) => {
    const result = await veloramodel.findOne({ EmailAddress: req.body.EmailAddress })
    console.log(result.EmailAddress)
    const verify=bcrypt.compareSync(req.body.Password,result.Password)
    console.log (verify)
   if(verify==true){
    let token=jwt.sign({id:result._id,email:result.EmailAddress,name:result.FullName,usertype:result.Usertype},key,{
        expiresIn:"1h"})
        res.send({statuscode:1,data:result,jwtoken:token})
   }
   else{
    res.send ({statuscode:0})
   }
})







const veloracontact = mongoose.Schema({
    FullName: String,
    EmailAddress: String,
    Subject: String,
    Message: String,
})
const veloracontactmodel = mongoose.model("veloracontactdata", veloracontact)
app.post("/api/veloracontact", async (req, res) => {
    const result = new veloracontactmodel({
        FullName: req.body.FullName,
        EmailAddress: req.body.EmailAddress,
        Subject: req.body.Subject,
        Message: req.body.Message,
    })
    console.log(result)
    if (result) {
        const response = await result.save()
        if (response) {
            res.send({ statuscode: 1 })
        }
        else {
            res.send({ statuscode: 0 })
        }
    }

})

//multer
const mystorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "../public/uploads"))
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname)
    }

})

const upload = multer({ storage: mystorage })
const veloracategory = mongoose.Schema({
    CategoryName: String,
    CategoryImage: String,
})
const veloracategorymodel = mongoose.model("veloracategorydata", veloracategory)
app.post("/api/addcategory", upload.single("pic"), async (req, res) => {
    try {
        const result = new veloracategorymodel({
            CategoryName: req.body.CategoryName,
            CategoryImage: req.file?.filename,
        })
        await result.save()
        res.send({ statuscode: 1 })
    } catch (error) {
        console.error("Failed to add category:", error)
        res.status(500).send({ statuscode: 0 })
    }
})


const veloracategorybrand = mongoose.Schema({
    BrandImage: String,
    BrandName: String,
    CategoryId: String,
})
const veloracategorybrandmodel = mongoose.model("veloracategorybranddata", veloracategorybrand)
app.post("/api/addcategorybrand", upload.single("BrandImage"), async (req, res) => {
    const result = new veloracategorybrandmodel({
        BrandName: req.body.BrandName,
        BrandImage: req.file?.filename,
        CategoryId: req.body.CategoryId,
    })
    await result.save()
    if (result) {
        res.send({ statuscode: 1 })
    } else {
        res.send({ statuscode: 0 })
    }
})


app.get("/api/getcategory", async (req, res) => {
    const result = await veloracategorymodel.find();

    res.send({
        statuscode: 1,
        categorydata: result
    });
});

app.get("/api/getcategorybrand", async (req, res) => {
    const result = await veloracategorybrandmodel.find();

    res.send({
        statuscode: 1,
        branddata: result
    });
});



const veloraaddproduct = mongoose.Schema({
    ProductName: String,
    ProductDescription: String,
    Category: String,
    Categorybrand: String,
    Price: Number,
    SalePrice: Number,
    StockQuantity: Number,
    ProductImage:String,
})
const veloraaddproductmodel = mongoose.model("veloraaddproductdata", veloraaddproduct)
app.post("/api/addproduct",upload.single("ProductImage"), async (req, res) => {
    const result = new veloraaddproductmodel({
        ProductName: req.body.ProductName,
        ProductDescription: req.body.ProductDescription,
        Category: req.body.Category,
        Price: req.body.Price,
        Categorybrand: req.body.categorybrand,
        SalePrice: req.body.SalePrice,
        StockQuantity: req.body.StockQuantity,
        ProductImage:req.file?.filename,
    })
    console.log(result)
    if (result) {
        const response = await result.save()
         if (response) {
        res.send({ statuscode: 1 })
    } else {
        res.send({ statuscode: 0 })
    }
    }
   
})



app.get("/api/getproducts", async (req, res) => {

    const catid = req.query.catid;

    const result = catid
        ? await veloraaddproductmodel.find({
            Category: catid
        })
        : await veloraaddproductmodel.find();

    res.send({
        statuscode: 1,
        productdata: result
    });

});



app.get("/api/getproductbyid/:id", async (req, res) => {
    try {
        const result = await veloraaddproductmodel.findById(req.params.id);

        if (!result) {
            return res.send({
                statuscode: 0
            });
        }

        const category = await veloracategorymodel.findById(result.Category);

        const brand = await veloracategorybrandmodel.findById(result.Categorybrand);

        res.send({
            statuscode: 1,
            productdata: [{
                ...result.toObject(),
                Category: category ? category.CategoryName : "",
                Categorybrand: brand ? brand.BrandName : ""
            }]
        });

    } catch (error) {
        console.log(error);
        res.status(500).send({
            statuscode: 0
        });
    }
});


 
const  veloracart=mongoose.Schema({
    ProductImage:String,
    ProductName:String,
    Quantity:Number,
    Price:Number,
    Userid:String,
})
const veloracartmodel=mongoose.model("veloracartdata" , veloracart)
app.post("/api/addcart",upload.single("ProductImage"),async(req,res)=>{
    const result = new veloracartmodel({
        ProductImage:req.file?.filename || req.body.ProductImage,
        ProductName:req.body.ProductName,
        Quantity:req.body.Quantity,
        Price:req.body.Price,
        Userid:req.body.uid

    })
     console.log(result)
    if (result) {
        const response = await result.save()
         if (response) {
        res.send({ statuscode: 1 })
    } else {
        res.send({ statuscode: 0 })
    }
    }
})


app.get("/api/getcart",async(req,res)=>{
    const uid = req.query.uid;
    const result = uid
        ? await veloracartmodel.find({ Userid: uid })
        : await veloracartmodel.find();
    res.send({
        statuscode:1,
        cartdata:result,

    });
});



app.put("/api/updatecart/:id", async (req, res) => {

    const result = await veloracartmodel.findByIdAndUpdate(
        req.params.id,
        {
            Quantity: req.body.Quantity,
            Total: req.body.Quantity * req.body.Price
        },
        { new: true }
    );

    res.send({
        statuscode: result ? 1 : 0,
        cartdata: result
    });

});


app.delete("/api/deletecart/:id" , async(req,res)=>{
    const result=await veloracartmodel.findByIdAndDelete(
        req.params.id
    );
    if(result){
        res.send({statuscode:1});
    }else{
        res.send({statuscode:0});
    }
})




const velorawishlist=mongoose.Schema({
    ProductImage:String,
    ProductName:String,
    Price:Number,
    Userid:String,
})
const velorawishlistmodel=mongoose.model("velorawishlistdata",velorawishlist)
app.post("/api/wishlist",upload.single("ProductImage"),async(req,res)=>{
  const result=await velorawishlistmodel({
    ProductImage:req.body.ProductImage,
    ProductName:req.body.ProductName,
    Price:req.body.Price,
    Userid:req.body.uid,
  })
  if(result){
    const response=await result.save()
    if(response){
        res.send({statuscode:1})
    }
    else{
          res.send({statuscode:0})
    }
  }
})


app.get("/api/getwishlist/:id" , async(req,res)=>{
    const result=await velorawishlistmodel.find({
        Userid:req.params.id
    });
    console.log(result)
    if(result){
        res.send({statuscode:1, wishlistdata:result});

    }
    else{
        res.send({statuscode:0});
    }

});



app.delete("/api/removewishlist/:id", async (req, res) => {

    const result = await velorawishlistmodel.findByIdAndDelete(
        req.params.id
    );

    if (result) {
        res.send({ statuscode: 1 });
    }
    else {
        res.send({ statuscode: 0 });
    }

});



app.delete("/api/clearwishlist/:uid", async (req, res) => {

    const result = await velorawishlistmodel.deleteMany({
        Userid: req.params.uid
    });

    if (result) {
        res.send({ statuscode: 1 });
    }
    else {
        res.send({ statuscode: 0 });
    }

});




const veloracheckout = mongoose.Schema({
    FullName: String,
    EmailAddress: String,
    PhoneNumber: Number,
    Address: String,
    City: String,
    State: String,
    Userid:String,
    Products:[
            {
                ProductId:String,
                ProductName:String,
                ProductImage:String,
                Price:Number,
                Quantity:Number
            }
        ],

        Subtotal:Number,
        Shipping:Number,
        Total:Number,

        OrderDate:{
            type:Date,
            default:Date.now

        },
        OrderStatus:{
            type:String,
            default:"Placed"
        }
})
const checkoutmodel = mongoose.model("veloracheckoutdata", veloracheckout)
app.post("/api/addcheckout", async (req, res) => {
    try {
        const result = await checkoutmodel.create({
            FullName: req.body.FullName,
            EmailAddress: req.body.EmailAddress,
            PhoneNumber: req.body.PhoneNumber,
            Address: req.body.Address,
            City: req.body.City,
            Userid: req.body.uid,
            State: req.body.State,
            Products:req.body.Products,
            Subtotal:req.body.Subtotal,
            Shipping:0,
            OrderDate:req.body.OrderDate,
            OrderStatus:req.body.OrderStatus,    
            Total:req.body.Total,

        })

        res.send({ statuscode: 1, checkoutdata: result })
    } catch (error) {
        console.error("Failed to add checkout:", error)
        res.status(500).send({ statuscode: 0 })
    }
})


app.get("/api/getcheckout/:id", async(req,res)=>{
    const result=await checkoutmodel.find({
        Userid:req.params.id
    });
    console.log(result)
    if(result){
        res.send({statuscode:1, checkoutdata:result});
    }
    else{
        res.send({statuscode:0});
    }
})
app.get("/api/getcheckout", async(req,res)=>{
    const result =await checkoutmodel.find();
    res.send({
        statuscode:1,
        checkoutdata:result
    });

});








