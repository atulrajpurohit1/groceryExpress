import express from 'express';
import { addToCart,getToCart,updateToCart,removeToCart } from '../controllers/cartController.js';

const router=express.Router();

router.post("/",addToCart);
router.get("/:userId",getToCart);
router.put("/:id",updateToCart);
router.delete("/:id",removeToCart);

export default router;