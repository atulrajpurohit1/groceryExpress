import express from 'express';
import Product from '../models/productModel.js';

// add product 

export const addProduct = async (req, res) => {
  try {

    const { name, price, oldPrice, category, description, stock } = req.body;

    const product = await Product.create({
      name,
      price,
      oldPrice,
      category,
      description,
      stock,
      image: req.file ? req.file.path : ""
    });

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

    // Search by product name
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    const products = await Product.find(query)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const totalProducts = await Product.countDocuments(query);

    res.json({
      totalProducts,
      currentPage: Number(page),
      totalPages: Math.ceil(totalProducts / limit),
      products
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};




//get products by id 




export const getProductById = async(req,res)=>{
    try{
        const products = await Product.findById(req.params.id);

        if(!products){
            return res.json("product not found");
        }

        res.status(200).json(products);
    }catch(err){
        return res.status(500).json({message:err.message});
    }
};



//update product 


export const updateProduct = async(req,res)=>{
    try{
        const updateData = { ...req.body };
        if (req.file) {
            updateData.image = req.file.path;
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            updateData,
            {new:true}
        );

        res.json({updatedProduct});

    }catch(err){
        return res.status(500).json({message:err.message});
    }
};

//delete products


export const deleteProduct = async(req,res)=>{
    try{
        const products = await Product.findByIdAndDelete(req.params.id);

        res.status(201).json({message:"deleted successfully"}) ;
    }catch(err){
        return res.status(500).json({message:err.message});
    }
};