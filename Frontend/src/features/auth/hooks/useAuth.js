import {useContext,useEffect} from "react";
import {AuthContext} from "../auth.context.jsx";
import {register, login, logout, getme} from "../services/auth.api.js";


export function useAuth() {
    const context = useContext(AuthContext);
    const {user, setUser, loading, setLoading} = context;


const handleLogin = async ({email, password}) => {
    setLoading(true);
    try{
        const response = await login({email, password});
        setUser(response.user);
        return {success: true};
    }catch(err){
        return {
            success: false,
            message: err.response?.data?.message || "Login failed. Please try again."
        };
    }finally{
    setLoading(false);
    }
}

const handleRegister = async ({username, email, password}) => {
    setLoading(true);
    try{
        const response = await register({username, email, password});
        setUser(response.user);
        return {success: true};
    }catch(err){
        return {
            success: false,
            message: err.response?.data?.message || "Registration failed. Please try again."
        };
    }finally{
    setLoading(false);
    }
}
const handleLogout = async () => {
    setLoading(true);
    try{
        const response = await logout();
        setUser(null);
    }catch(err){
        
    }finally{
        setLoading(false);
    }
}

useEffect(() => {
    let isActive = true;

    const getAndSetUser = async () => {
        try {
            const data = await getme();
            if (isActive) {
                setUser(data?.user ?? null);
            }
        } finally {
            if (isActive) {
                setLoading(false);
            }
        }
    };

    getAndSetUser();
    return () => {
        isActive = false;
    };
}, [setLoading, setUser]);

return {user, loading, handleLogin, handleRegister, handleLogout};
}