import { Routes, Route } from "react-router-dom";
import { Navbar } from "./navbar";
import { Hero } from "./hero";
import { Login } from "./login";
import { Register } from "./register";
import { Shop } from "./shop";
import { AddProduct } from "./addproduct";
import { Category } from "./categories";
import {Contact }from "./contact";
import { ProductDetails } from "./productdetails";
import { Cart } from "./cart";
import { Checkout } from "./checkout";
import { Wishlist } from "./wishlist";
import { MyOrders } from "./myorders";
import { OrderDetails } from "./orderdetail";
import { About } from "./about";
import { Dashboard } from "./dashboard";
import { DashboardHeader } from "./dashboardheader";

export const Rout = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <>
        
            <Hero />
          </>
        }
      />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register></Register>}></Route>
      <Route path="/Shop" element={<Shop></Shop>}></Route>
      <Route path="/AddProduct" element={<AddProduct></AddProduct>}></Route>
      <Route path="/Category" element={<Category></Category>}></Route>
      <Route path="/Contact" element={<Contact></Contact>}></Route>
      <Route path="/about" element={<About />} />
      <Route path="/productdetails" element={<ProductDetails></ProductDetails>}></Route>
      <Route path="/cart" element={<Cart></Cart>}></Route>
      <Route path="/checkout" element={<Checkout></Checkout>}></Route>
      <Route path="/wishlist" element={<Wishlist></Wishlist>}></Route>
      <Route path="/myorders" element={<MyOrders></MyOrders>}></Route>
      <Route path="/orderdetail" element={<OrderDetails></OrderDetails>}></Route>
      <Route path="/dashboard" element={<Dashboard></Dashboard>}></Route>
      <Route path="/dashboardheader" element={<DashboardHeader></DashboardHeader>}></Route>
    </Routes>
  );
};

export default Rout;