import React, {useContext} from 'react'
import { assets } from '../assets/assets'
import { AppContent  } from '../context/AppContext'

const Header = () => {
  const {userData}=useContext(AppContent)
  return (
    <div>
        <img src={assets.header_img} style={{width: '100px', height: '100px', marginLeft: 'auto', marginRight: 'auto' }} alt="Header Image" />
        <h1>Hey {userData ? userData.name : 'Developer'}!</h1>
        <h2>Welcome to our quiz website!</h2>
        <button>Get Started</button>
    </div>
  )
}

export default Header