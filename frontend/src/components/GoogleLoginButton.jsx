import { GoogleLogin } from '@react-oauth/google'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { defaultHomePath } from '../utils/accountType'

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || ''

export default function GoogleLoginButton() {
  const { googleLogin } = useAuth()
  const nav = useNavigate()

  if (!clientId) {
    return (
      <p className="text-center text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
        Google Sign-In needs a Client ID. Add{' '}
        <code className="font-mono bg-amber-100 px-1 rounded">VITE_GOOGLE_CLIENT_ID</code> to{' '}
        <code className="font-mono bg-amber-100 px-1 rounded">frontend/.env</code>, set the same value as{' '}
        <code className="font-mono bg-amber-100 px-1 rounded">GOOGLE_CLIENT_ID</code> on the backend, then restart both servers. See SETUP.md section 2.
      </p>
    )
  }

  return (
    <div className="flex justify-center">
      <GoogleLogin
        onSuccess={async (resp) => {
          if (!resp.credential) {
            toast.error('Google did not return a sign-in token')
            return
          }
          try {
            const loggedInUser = await googleLogin(resp.credential)
            nav(defaultHomePath(loggedInUser))
          } catch (e) {
            toast.error(e.response?.data?.message || 'Google login failed')
          }
        }}
        onError={() =>
          toast.error(
            'Google sign-in failed. Add http://localhost:5173 under Authorized JavaScript origins in Google Cloud Console.'
          )
        }
        useOneTap={false}
        auto_select={false}
        select_account
        theme="outline"
        size="large"
        text="signin_with"
        width="320"
      />
    </div>
  )
}
