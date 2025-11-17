// client/src/components/Common/AppRouter.js
import React, { useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { authRoutes, publicRoutes } from "../../routes";
import { Context } from "../../context/Context";

const AppRouter = () => {
  const { user } = useContext(Context);

  return (
    <Routes>
      {user && user.isAuth && user.user && user.user.role === 'ADMIN' && 
        authRoutes.map(({ path, element }) => (
          <Route key={path} path={path} element={element} />
        ))}
      {publicRoutes.map(({ path, element }) => (
        <Route key={path} path={path} element={element} />
      ))}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRouter;
