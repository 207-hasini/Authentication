import React, { useContext } from 'react'
import { assets } from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import { AppContent } from '../context/AppContext'

const Navbar = () => {
  const navigate=useNavigate()
  const {userData, backendUrl,setUserData, setIsLoggedin}= useContext(AppContent)

  

  return (
    <div>
      <img  onClick={()=>navigate('/')} 
      src={assets.logo} alt='Logo' /><br></br>
      {userData ?
      <div>
        {userData.name[0].toUpperCase()}
        <div>
          <ul>
            {!userData.isAccountVerified && <li>Verify email</li>}
            <li>Logout</li>
          </ul>
        </div>
      </div> 
      :
      <button onClick={()=>navigate('/login')}>Login</button>
      }
    </div>
  )
}

export default Navbar