import { createContext, useContext, useReducer } from "react";

export const CartContext = createContext(null);

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD":
      const exists = state.find((i) => i.id === action.item.id);
      if (exists) return state.map((i) => i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i);
      return [...state, { ...action.item, qty: 1 }];
    case "REMOVE":
      return state.filter((i) => i.id !== action.id);
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, []);
  return (
    <CartContext.Provider value={{ cart, dispatch }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}