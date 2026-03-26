import Cart from '../models/cartModel.js';

// add to cart
export const addToCart = async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    let cartItem = await Cart.findOne({ user: userId, product: productId });
    
    if (cartItem) {
      cartItem.quantity += quantity;
      await cartItem.save();
    } else {
      cartItem = await Cart.create({
        user: userId,
        product: productId,
        quantity
      });
    }

    res.status(201).json(cartItem);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// get to cart
export const getToCart = async (req, res) => {
  try {
    const cart = await Cart.find({ user: req.params.userId }).populate("product");
    
    const uniqueItems = {};
    for (const item of cart) {
      if (!item.product) {
        await Cart.findByIdAndDelete(item._id);
        continue;
      }
      const prodId = item.product._id.toString();
      if (uniqueItems[prodId]) {
        uniqueItems[prodId].quantity += item.quantity;
        await uniqueItems[prodId].save();
        await Cart.findByIdAndDelete(item._id);
      } else {
        uniqueItems[prodId] = item;
      }
    }

    const finalCart = await Cart.find({ user: req.params.userId }).populate("product");
    res.json({ items: finalCart });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// update cart quantity
export const updateToCart = async (req, res) => {
  try {
    const updatedCart = await Cart.findByIdAndUpdate(
      req.params.id,
      { quantity: req.body.quantity },
      { new: true }
    ).populate("product");
    res.json(updatedCart);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// remove from cart
export const removeToCart = async (req, res) => {
  try {
    await Cart.findByIdAndDelete(req.params.id);
    res.json({ message: "Removed from cart successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}