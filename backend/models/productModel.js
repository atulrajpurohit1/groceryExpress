import mongoose from 'mongoose';

export const productSchema = mongoose.Schema({

    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    oldPrice: {
        type: Number
    },
    category: {
        type: String,
        required: true
    },
     image:{
        type:String,
    },
     description:{
        type:String,
    },
     stock:{
        type:String,
        default:0
    }
},{timestamps:true});


const Product = mongoose.model('product',productSchema);

export default Product;