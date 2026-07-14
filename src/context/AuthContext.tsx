import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { auth } from '../firebase/config'
import { watchUser } from '../services/userService'
import type { UserProfile } from '../types'

interface AuthState {
  firebaseUser: User | null
  profile: UserProfile | null
  loading: boolean
}

const AuthContext = createContext<AuthState>({ firebaseUser: null, profile: null, loading: true })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let unsubProfile: (() => void) | undefined
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      unsubProfile?.()
      setFirebaseUser(user)
      if (!user) {
        setProfile(null)
        setLoading(false)
        return
      }
      setLoading(true)
      unsubProfile = watchUser(user.uid, (p) => {
        setProfile(p)
        setLoading(false)
      })
    })
    return () => {
      unsubAuth()
      unsubProfile?.()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ firebaseUser, profile, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
