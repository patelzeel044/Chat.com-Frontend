import apiClient from "../../utils/Api"
import { createSlice,createAsyncThunk } from "@reduxjs/toolkit"
import toast from "react-hot-toast"
import LocalStorage from '../../utils';

const initialState={
    loading:false,
    status:false,
    userData:null,
}

export const createAccount = createAsyncThunk('register', async(data)=>{
   
    try {

    const formData= new FormData();

    formData.append('avatar', data.avatar[0]);
    formData.append('username', data.username);
    formData.append('fullName', data.fullName);
    formData.append('password', data.password);
    formData.append('email', data.email);
        

        const response= await apiClient.post('/users/register', formData);
        //console.log(response,'RES')
        toast.success("User Registered Successfully")
        return response.data
    } catch (error) {
        console.log(error, 'er')
        toast.error(error?.response?.data?.error, 'errr')
        throw error
    }
})


export const userLogin = createAsyncThunk('login', async(data)=>{
    try {
        const response= await apiClient.post('/users/login', data)
        //console.log(response,'login')
        return response.data.data
    } catch (error) {
        console.log(error,'loginerr')
        toast.error(error?.response?.data?.error)
        throw error
    }
})

export const userLogout = createAsyncThunk('logout', async()=>{
    try {

        const response= await apiClient.post('/users/logout')
        //console.log(response)
        return response.data
    } catch (error) {
        console.log(error)
        toast.error(error?.response?.data?.error)
        throw error
    }
})

export const getCurrentUser = createAsyncThunk('getCurrentUser', async()=>{
    try {

        const response = await apiClient.get('/users/current-user')
        //console.log(response,'gcu')
        return response.data.data
    } catch (error) {
        console.log(error,'gcu')
        //toast.error(error?.response?.data?.error)
        throw error
    }
})

export const updateAvatar = createAsyncThunk("updateAvatar", async (avatar) => {
    try {
        const response = await apiClient.patch(
            "/users/avatar",
            avatar
        );
        toast.success("Updated avatar successfully!!!");
        return response.data.data;
    } catch (error) {
        toast.error(error?.response?.data?.error);
        throw error;
    }
});


export const updateUserDetails = createAsyncThunk(
    "updateUserDetails",
    async (data) => {
        try {
            const response = await apiClient.patch(
                "/users/update-account",
                data
            );
            toast.success("Updated details successfully!!!");
            return response.data;
        } catch (error) {
            toast.error(error?.response?.data?.error);
            throw error;
        }
    }
);


const authSlice = createSlice({
    name:'auth',
    initialState,
    reducers:{},
    extraReducers: (builder)=>{
        builder
        .addCase(createAccount.pending, (state)=>{
            state.loading= true;
        })
        .addCase(createAccount.fulfilled, (state)=>{
            state.loading= false;
        })
        .addCase(userLogin.pending, (state)=>{
            state.loading= true;
        })
        .addCase(userLogin.fulfilled, (state, action)=>{
            state.loading= false;
            state.status=true;
            state.userData= action.payload.user;
        LocalStorage.set('user', action.payload.user);
        LocalStorage.set('token', action.payload.accessToken);
        })
        .addCase(userLogout.pending, (state)=>{
            state.loading= true;
        })
        .addCase(userLogout.fulfilled, (state)=>{
            state.loading= false;
            state.status= false;
            state.userData=null;
        })
        .addCase(getCurrentUser.pending, (state)=>{
            state.loading= true;
        })
        .addCase(getCurrentUser.fulfilled, (state,action)=>{
            state.loading= false;
            state.status=true;
            state.userData=action.payload;
        })
        .addCase(getCurrentUser.rejected, (state)=>{
            state.loading = false;
            state.status =  false;
            state.userData = null;
        })
        .addCase(updateAvatar.pending, (state) => {
            state.loading = true;
        })
        .addCase(updateAvatar.fulfilled, (state, action) => {
            state.loading = false;
            state.userData = action.payload;
        })
        .addCase(updateAvatar.rejected, (state) => {
            state.loading = false;
        })
        .addCase(updateUserDetails.pending, (state) => {
            state.loading = true;
        })
        .addCase(updateUserDetails.fulfilled, (state, action) => {
            state.loading = false;
            state.userData = action.payload;
        })
    }
    
})

export default authSlice.reducer;





/* import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { loginUser, logoutUser, registerUser } from '../../api';
import LocalStorage from '../../utils/LocalStorage';

export const login = createAsyncThunk(
  'auth/login',
  async (data, { rejectWithValue }) => {
    try {
      const res = await loginUser(data);
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const register = createAsyncThunk(
  'auth/register',
  async (data, { rejectWithValue }) => {
    try {
      await registerUser(data);
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await logoutUser();
      return true;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: LocalStorage.get('user'),
    token: LocalStorage.get('token'),
    isLoading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.accessToken;
        LocalStorage.set('user', action.payload.user);
        LocalStorage.set('token', action.payload.accessToken);
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        LocalStorage.clear();
      })
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  }
});

export default authSlice.reducer; */