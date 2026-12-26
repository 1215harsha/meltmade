import Account from '../Auth/Account'
import { GuestCheckout, GuestOrders } from '../GuestStore'
import { createBrowserRouter } from "react-router-dom";
import Layout from "../Layout";
import Home from "../Home";
import Cart from "../Pages/Cart/Cart";
import Our_Story from "../Pages/Our_Story/Our_Story";
import Gifts from "../Pages/Gifts/Gifts";
import ProductDetails from "../Pages/Product/ProductDetails";

export let routes = createBrowserRouter([

    {
        path: "/",
        element: <Layout />,
        children: [
            {path:'/login',element:<Account/>},
            {path:'/register',element:<Account register/>},
            {
                path: "/",
                element: <Home />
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
                element: <GuestCheckout /> 
            },
            {   
                path: "/orders", 
                element: <GuestOrders /> 
            },
        ]
    } ])

