import { GoogleLogin } from '@react-oauth/google'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

export default function GoogleLoginButton() {
  const { googleLogin } = useAuth()
  const nav = useNavigate()

  return (
    <GoogleLogin
      onSuccess={async (resp) => {
        try {
          await googleLogin(resp.credential)
          nav('/')
        } catch (e) {
          toast.error(e.response?.data?.message || 'Google login failed')
        }
      }}
      onError={() => toast.error('Google login failed')}
      useOneTap={false}
    />
  )
}
