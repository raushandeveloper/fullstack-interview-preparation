import React from 'react'
import {useNavigate,Link} from "react-router"
import {useAuth} from "../hooks/useAuth.js"

const Register = () => {
  const {loading,handleRegister} = useAuth();
  const [error, setError] = React.useState("");
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const result = await handleRegister({
      username: formData.get("username"),
      email: formData.get("email"),
      password: formData.get("password")
    });

    if (result.success) {
      navigate("/");
    } else {
      setError(result.message);
    }
  }

    return (
        
    <main>
    <div className="form-container">
      <h1>Register</h1>
      <form onSubmit={handleSubmit}>
        {error && <p role="alert">{error}</p>}
        <div className="input-group">
          <label htmlFor="username">Username</label>
          <input type="text" id="username" name="username" placeholder='Enter username' required />
        </div>

        <div className="input-group">
          <label htmlFor="email">Email</label>
          <input type="email" id="email" name="email" placeholder='Enter email address' required />
        </div>

        <div className="input-group">
          <label htmlFor="password">Password</label>
          <input type="password" id="password" name="password" placeholder='Enter password' required />
        </div>
        <button className='button primary-button' disabled={loading}>Register</button>
      </form>
        <p>Already have an account? <Link to="/login">Login</Link></p>
    </div>
   </main>
    )
}

export default Register