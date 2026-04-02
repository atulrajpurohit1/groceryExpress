import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// add to cart
export const addToCart = async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;
    
    // Check if item already exists in cart for this user
    let cartItem = await Cart.findOne({ user: userId, product: productId });
    
    if (cartItem) {
      cartItem.quantity += Number(quantity);
      await cartItem.save();
    } else {
      cartItem = new Cart({
        user: userId,
        product: productId,
        quantity: Number(quantity)
      });
      await cartItem.save();
    }

    res.status(201).json(cartItem);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// get cart
export const getToCart = async (req, res) => {
  try {
    const { userId } = req.params;
    const items = await Cart.find({ user: userId }).populate("product");
    
    // Filter out items where product no longer exists (though Mongoose usually returns null for populate)
    const validItems = items.filter(item => item.product !== null);

    res.json({ items: validItems });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// update cart quantity
export const updateToCart = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    
    const cartItem = await Cart.findByIdAndUpdate(
        id,
        { quantity: Number(quantity) },
        { new: true }
    ).populate("product");
    
    if (!cartItem) {
        return res.status(404).json({ message: "Cart item not found" });
    }

    res.json(cartItem);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// remove from cart
export const removeToCart = async (req, res) => {
  try {
    const deletedItem = await Cart.findByIdAndDelete(req.params.id);
    if (!deletedItem) {
        return res.status(404).json({ message: "Cart item not found" });
    }
    res.json({ message: "Removed from cart successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}