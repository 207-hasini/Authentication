import React, {useContext, useState} from 'react'
import { assets } from '../assets/assets'; 
import { useNavigate } from 'react-router-dom';
import { AppContent } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const Login = () => {
  console.log("Login component is attempting to render!");
  const [state, setState]=useState('Sign Up')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate= useNavigate()
  const {backendUrl, setIsLoggedIn, getUserData} = useContext(AppContent)

  const onSubmitHandler = async (e) => {
  let data = { success: false, message: 'An error occurred' }; // Define data with default values
  try {
    e.preventDefault();

    axios.defaults.withCredentials = true;

    if (state === 'Sign Up') {
      const response = await axios.post(backendUrl + '/api/auth/register', { name, email, password });
      data = response.data; // Assign the response data
    } else {
      const response = await axios.post(backendUrl + '/api/auth/login', { email, password });
      data = response.data; // Assign the response data
    }

    if (data.success) {
      setIsLoggedIn(true);
      getUserData();
      navigate('/');
    } else {
      toast.error(error.message);
    }
  } catch (error) {
    // If there's an error, use the default data or error information
    data.message = error.response?.data?.message || error.message || data.message;
    toast.error(data.message);
  }
};

    

  return (
    <div style={{alignContent: 'center'}}>
        <img style={{cursor:'pointer'}} src={assets.logo} onClick={()=>navigate('/')} alt="Logo" />
        <div>
          <h2>{state === 'Sign Up' ? 'Create your account' : 'Login to your account'}</h2>
          <form onSubmit={onSubmitHandler} style={{alignContent: 'center', alignItems:'center'}}>
            {state === 'Sign Up' && (
            <div>
              <img src={assets.mail_icon} style={{marginRight: '10px'}} alt="Google Icon" />
              <input onChange={e=>setName(e.target.value)} type='text' placeholder='Full Name' value={name} required /> <br /><br/>
            </div>
            )}
            
            <div>
              <img src={assets.person_icon} style={{marginRight: '10px'}} alt="Google Icon" />
              <input onChange={e=>setEmail(e.target.value)} value={email} type='email' placeholder='Email Id' required /><br /><br/>
            </div>
            <div>
              <img src={assets.lock_icon} style={{marginRight: '10px'}} alt="Google Icon" />
              <input onChange={e=>setPassword(e.target.value)} value={password} type='password' placeholder='Set password' required /><br /><br/>
            </div>
            {state === 'Login' && (
              <p style={{cursor:'pointer'}} onClick={()=>navigate('/reset-password')}><u>Forgot Password</u></p>
            )}
            <button >{state}</button>
          </form>
          {state === 'Sign Up' ? (
            <p>Already have an account?{' '}
            <span style={{cursor:'pointer'}} onClick={()=>setState('Login')}><u>Login here</u></span>
          </p> 
          ) : (
            <p>Don't have an account?{' '}
            <span style={{cursor:'pointer'}} onClick={()=>setState('Sign Up')} ><u>Sign Up</u></span>
          </p>
          )}
          
          
        </div>
    </div>
  )
}

export default Login