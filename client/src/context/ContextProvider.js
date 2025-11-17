// client/src/context/ContextProvider.js
import React from 'react';
import { Context } from './Context';
import UserStore from '../store/UserStore';

const ContextProvider = ({ children }) => {
    const user = new UserStore();
    
    return (
        <Context.Provider value={{ user }}>
            {children}
        </Context.Provider>
    );
};

export default ContextProvider;
