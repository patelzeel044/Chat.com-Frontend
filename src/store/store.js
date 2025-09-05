import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./Slices/authSlice"
import chatReducer from "./Slices/chatSlice"

const store = configureStore({
    reducer:{
        auth: authReducer,
        chat: chatReducer
    }
})

export default store;