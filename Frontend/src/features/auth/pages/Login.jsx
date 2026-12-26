import React,{useState} from 'react'
import "../auth.form.scss"
import {useNavigate,Link} from "react-router"
import {useAuth} from "../hooks/useAuth.js"


const Login = () => {

  const {loading,handleLogin} = useAuth();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const result = await handleLogin({email, password});
    if (result.success) {
      navigate("/");
    } else {
      setError(result.message);
    }
  }
  if(loading){
    return <main><div>Loading...</div></main>
  }

  return (
   <main>
    <div className="form-container">
      <h1>Login</h1>
      <form onSubmit={handleSubmit}>
        {error && <p role="alert">{error}</p>}
        <div className="input-group">
          <label htmlFor="email">Email</label>
          <input
          onChange={(e) => setEmail(e.target.value)}
          type="email" id="email" name="email" placeholder='Enter email address' required />
        </div>
        <div className="input-group">
          <label htmlFor="password">Password</label>
          <input 
          onChange={(e) => setPassword(e.target.value)}
          type="password" id="password" name="password" placeholder='Enter password' required />
        </div>
        <button className='button primary-button'>Login</button> 
      </form>
      <p>Don't have an account? <Link to="/register">Register</Link></p>
    </div>
   </main>
  )
}
export default Login