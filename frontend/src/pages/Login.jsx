import { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import FadeIn from '../components/FadeIn';

const Login = () => {

  const [currentState, setCurrentState] = useState('Login');
  const { token, setToken, navigate, backendUrl } = useContext(ShopContext)

  const [name,setName] = useState('')
  const [password,setPasword] = useState('')
  const [email,setEmail] = useState('')

  const resetForm = () => {
    setName('');
    setEmail('');
    setPasword('');
  };

  const onSubmitHandler = async (event) => {
      event.preventDefault();
      try {
        if (currentState === 'Sign Up') {
          const response = await axios.post(backendUrl + '/api/user/register', {name, email, password})
          if (response.data.success) {
            setToken(response.data.token)
            localStorage.setItem('token', response.data.token)
            toast.success('Account created')
          } else {
            toast.error(response.data.message)
          }
        } else {
          const response = await axios.post(backendUrl + '/api/user/login', {email,password})
          if (response.data.success) {
            setToken(response.data.token)
            localStorage.setItem('token',response.data.token)
          } else {
            toast.error(response.data.message)
          }
        }
      } catch (error) {
        console.log(error)
        const message = error.response?.data?.message || error.message || 'Something went wrong'
        toast.error(message)
      }
  }

  useEffect(()=>{
    if (token) {
      navigate('/')
    }
  },[token, navigate])

  return (
    <div className='min-h-screen bg-brand-cream flex items-center justify-center py-20 px-4'>
        <FadeIn className='w-full max-w-md'>
            <div className='bg-white p-8 sm:p-12 rounded-3xl shadow-soft border border-neutral-100'>
                <div className='text-center mb-10'>
                    <h1 className='font-display text-3xl font-semibold text-brand-black mb-2'>{currentState === 'Login' ? 'Welcome Back' : 'Create Account'}</h1>
                    <p className='text-neutral-500 text-sm'>
                        {currentState === 'Login' ? 'Sign in to access your orders and saved items.' : 'Join us for an exclusive shopping experience.'}
                    </p>
                </div>

                <form onSubmit={onSubmitHandler} className='flex flex-col gap-5'>
                    {currentState === 'Sign Up' && (
                        <div className='space-y-1.5'>
                            <label className='text-sm font-medium text-neutral-700 ml-1'>Full Name</label>
                            <input onChange={(e)=>setName(e.target.value)} value={name} type="text" className='w-full px-4 py-3 border border-neutral-200 rounded-xl bg-neutral-50 focus:bg-white focus-ring transition-colors outline-none' placeholder='John Doe' required/>
                        </div>
                    )}
                    <div className='space-y-1.5'>
                        <label className='text-sm font-medium text-neutral-700 ml-1'>Email</label>
                        <input onChange={(e)=>setEmail(e.target.value)} value={email} type="email" className='w-full px-4 py-3 border border-neutral-200 rounded-xl bg-neutral-50 focus:bg-white focus-ring transition-colors outline-none' placeholder='name@example.com' required/>
                    </div>
                    <div className='space-y-1.5'>
                        <label className='text-sm font-medium text-neutral-700 ml-1'>Password</label>
                        <input onChange={(e)=>setPasword(e.target.value)} value={password} type="password" className='w-full px-4 py-3 border border-neutral-200 rounded-xl bg-neutral-50 focus:bg-white focus-ring transition-colors outline-none' placeholder={currentState === 'Login' ? 'Enter your password' : 'Create a strong password'} required/>
                    </div>

                    <button type="submit" className='btn-primary w-full py-4 mt-2 rounded-xl text-base'>
                        {currentState === 'Login' ? 'Sign In' : 'Create Account'}
                    </button>
                </form>

                <div className='mt-8 pt-8 border-t border-neutral-100 text-center text-sm'>
                    <p className='text-neutral-500'>
                        {currentState === 'Login' ? "Don't have an account? " : "Already have an account? "}
                        <button 
                            type="button"
                            onClick={()=>{
                                resetForm(); 
                                setCurrentState(currentState === 'Login' ? 'Sign Up' : 'Login')
                            }} 
                            className='font-semibold text-brand-black hover:text-brand-gold transition-colors'
                        >
                            {currentState === 'Login' ? 'Sign up' : 'Log in'}
                        </button>
                    </p>
                </div>
            </div>
        </FadeIn>
    </div>
  )
}

export default Login
