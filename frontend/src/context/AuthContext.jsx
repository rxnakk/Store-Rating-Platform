import {createContext,useContext,useEffect,useState} from 'react'; import client from '../api/client';
const AuthContext=createContext(null);
export function AuthProvider({children}){const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('user'))}catch{return null}});const [loading,setLoading]=useState(!!localStorage.getItem('accessToken'));
useEffect(()=>{if(!loading)return; client.get('/auth/profile').then(r=>{setUser(r.data);localStorage.setItem('user',JSON.stringify(r.data))}).catch(()=>{localStorage.removeItem('accessToken');localStorage.removeItem('user');setUser(null)}).finally(()=>setLoading(false))},[]);
const login=async data=>{const {data:r}=await client.post('/auth/login',data);localStorage.setItem('accessToken',r.accessToken);localStorage.setItem('user',JSON.stringify(r.user));setUser(r.user);return r.user}; const logout=()=>{localStorage.removeItem('accessToken');localStorage.removeItem('user');setUser(null)}; return <AuthContext.Provider value={{user,loading,login,logout}}>{children}</AuthContext.Provider>}
export const useAuth=()=>useContext(AuthContext);
