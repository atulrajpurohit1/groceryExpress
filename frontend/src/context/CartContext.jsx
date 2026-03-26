import React, { createContext, useState, useEffect, useContext } from "react";
import { useAuth } from "./AuthContext";
import { fetchCart, addToCart as apiAddToCart, updateCartItem, deleteCartItem } from "../services/api";
import { toast } from "react-hot-toast";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadCart();
    } else {
      const savedCart = localStorage.getItem("cart");
      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      }
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem("cart", JSON.stringify(cartItems));
    }
  }, [cartItems, user]);

  const loadCart = async () => {
    try {
      setLoading(true);
      const response = await fetchCart(user.id);
      const validItems = (response.data.items || []).filter(item => item.product != null);
      setCartItems(validItems);
    } catch (error) {
      console.error("Error loading cart", error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product, quantity = 1) => {
    if (user) {
      try {
        await apiAddToCart({ userId: user.id, productId: product.id, quantity });
        await loadCart();
        toast.success("Added to cart");
      } catch (error) {
        toast.error("Failed to add to cart");
      }
    } else {
      setCartItems((prev) => {
        const existing = prev.find((item) => item.product.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [...prev, { product, quantity }];
      });
      toast.success("Added to cart");
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (user) {
      try {
        await updateCartItem(itemId, quantity);
        await loadCart();
      } catch (error) {
        toast.error("Failed to update quantity");
      }
    } else {
      setCartItems((prev) =>
        prev.map((item) =>
          item.product.id === itemId ? { ...item, quantity } : item
        )
      );
    }
  };

  const removeFromCart = async (itemId) => {
    if (user) {
      try {
        await deleteCartItem(itemId);
        await loadCart();
        toast.success("Removed from cart");
      } catch (error) {
        toast.error("Failed to remove item");
      }
    } else {
      setCartItems((prev) => prev.filter((item) => item.product.id !== itemId));
      toast.success("Removed from cart");
    }
  };

  const clearCart = () => {
    setCartItems([]);
    if (!user) localStorage.removeItem("cart");
  };

  const cartTotal = cartItems.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  const itemCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartTotal,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
