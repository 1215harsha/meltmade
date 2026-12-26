import { createBrowserRouter } from "react-router-dom";
import Layout from "../Layout";
import Navbar from "../Components/Navbar/Navbar";
import Home from "../Home";
import Register from "../Auth/Register";
import Login from "../Auth/Login";
import Add_Products from "../Pages/Add_Products/Add_Products";
import Cart from "../Pages/Cart/Cart";
import Our_Story from "../Pages/Our_Story/Our_Story";
import Gifts from "../Pages/Gifts/Gifts";
import ProductDetails from "../Pages/Product/ProductDetails";
import Checkout from "../Pages/Checkout/Checkout";
import Orders from "../Pages/Orders/Orders";

export let routes = createBrowserRouter([

    {
        path: "/",
        element: <Layout />,
        children: [
            {
                path: "/",
                element: <Home />
            },
            {
                path: "register",
                element: <Register />
            },
            {
                path: "login",
                element: <Login />
            },
            {
                path: "/cart",
                element: <Cart />
            },
            {
                path: "/our-story",
                element: <Our_Story />
            },
            {
                path: "/gifts",
                element: <Gifts />
            },
            { 
                path: "/product/:id", 
                element: <ProductDetails /> 
            },
            {   
                path: "/checkout", 
                element: <Checkout /> 
            },
            {   
                path: "/orders", 
                element: <Orders /> 
            },
        ]
    },
    {
        path: "/add-product",
        element: <Add_Products />
    }
])