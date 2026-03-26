import Order from "../models/orderModel.js";
import Cart from "../models/cartModel.js";

// Place Order
export const createOrder = async (req, res) => {
  try {
    const order = new Order(req.body);
    const savedOrder = await order.save();
    
    // Clear the user's cart in the database now that they have checked out
    await Cart.deleteMany({ user: req.body.userId });

    res.status(201).json(savedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Get All Orders
export const getOrders = async (req, res) => {
  try {

    const orders = await Order.find()
      .populate("userId")
      .populate("items.productId");

    res.json(orders);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Get User Orders
export const getUserOrders = async (req, res) => {
  try {

    const orders = await Order.find({ userId: req.params.userId })
      .populate("items.productId");

    res.json(orders);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Update Order Status
export const updateOrderStatus = async (req, res) => {
  try {

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );

    res.json(order);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};