import Product from "../models/Product.js";

// add product 
export const addProduct = async (req, res) => {
  try {
    const { name, price, oldPrice, category, description, stock } = req.body;

    const productData = {
      name,
      price: Number(price),
      oldPrice: oldPrice ? Number(oldPrice) : null,
      category,
      description,
      stock: Number(stock),
      image: req.file ? req.file.path : ""
    };

    const product = new Product(productData);
    await product.save();
    
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// get products
export const getProducts = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 10 } = req.query;
    let query = {};

    if (category) {
      query.category = category;
    }

    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    const totalProducts = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({
      totalProducts,
      currentPage: Number(page),
      totalPages: Math.ceil(totalProducts / Number(limit)),
      products
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// get products by id 
export const getProductById = async(req,res)=>{
    try{
        const product = await Product.findById(req.params.id);

        if(!product){
            return res.status(404).json({ message: "product not found" });
        }

        res.status(200).json(product);
    }catch(err){
        return res.status(500).json({message:err.message});
    }
};

// update product 
export const updateProduct = async(req,res)=>{
    try{
        const updateData = { ...req.body };
        if (req.file) {
            updateData.image = req.file.path;
        }
        
        // Convert numbers
        if (updateData.price) updateData.price = Number(updateData.price);
        if (updateData.oldPrice) updateData.oldPrice = Number(updateData.oldPrice);
        if (updateData.stock) updateData.stock = Number(updateData.stock);

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json({ updatedProduct });
    }catch(err){
        return res.status(500).json({message:err.message});
    }
};

// delete products
export const deleteProduct = async(req,res)=>{
    try{
        const deletedProduct = await Product.findByIdAndDelete(req.params.id);
        if (!deletedProduct) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.status(200).json({message:"deleted successfully"}) ;
    }catch(err){
        return res.status(500).json({message:err.message});
    }
};