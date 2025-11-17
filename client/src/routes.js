// client/src/routes.js
import React from "react";
import About from "./pages/About";
import Admin from "./pages/Admin";
import Contact from "./pages/Contact";
import Shop from "./pages/Shop";
import Commission from "./pages/Commission";
import HowToOrder from "./pages/HowToOrder";
import Auth from "./pages/Auth";
import AdminCardsEditor from "./Admin/AdminCardsEditor";
import AdminKaruselEditor from "./Admin/AdminKaruselEditor";
import AdminGaleriEditor from "./Admin/AdminGaleriEditor";
import AdminPaintingEditor from "./Admin/AdminPaintingEditor";
import PaintingDetail from "./pages/PaintingDetail";
import {
    ABOUT_ROUTER,
    ADMIN_ROUTER,
    CONTACT_ROUTER,
    SHOP_ROUTER,
    COMMISSION_ROUTER,
    HOW_TO_ORDER_ROUTER,
    LOGIN_ROUTER,
    REGISTRATION_ROUTER
} from "./utils/consts";

export const authRoutes = [
    {
        path: ADMIN_ROUTER,
        element: <Admin />
    },
    {
        path: `${ADMIN_ROUTER}/cards`,
        element: <AdminCardsEditor />
    },
    {
        path: `${ADMIN_ROUTER}/karusel`,
        element: <AdminKaruselEditor />
    },
    {
        path: `${ADMIN_ROUTER}/galeri`,
        element: <AdminGaleriEditor />
    },
    {
        path: `${ADMIN_ROUTER}/paintings/:id`,
        element: <AdminPaintingEditor />
    }
];

export const publicRoutes = [
    {
        path: "/",
        element: <About />
    },
    {
        path: ABOUT_ROUTER,
        element: <About />
    },
    {
        path: SHOP_ROUTER,
        element: <Shop />
    },
    {
        path: "/painting/:id",
        element: <PaintingDetail />
    },
    {
        path: CONTACT_ROUTER,
        element: <Contact />
    },
    {
        path: COMMISSION_ROUTER,
        element: <Commission />
    },
    {
        path: HOW_TO_ORDER_ROUTER,
        element: <HowToOrder />
    },
    {
        path: LOGIN_ROUTER,
        element: <Auth />
    },
    {
        path: REGISTRATION_ROUTER,
        element: <Auth />
    }
];
