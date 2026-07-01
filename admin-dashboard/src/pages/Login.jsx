import { useState } from "react";
import { Shield, Eye, EyeOff, Lock, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("nextdefence123");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    if (!username || !password) {
      toast.error("Enter Username & Password");
      return;
    }
    setLoading(true);
    try {
      await login(username, password);
      toast.success("Welcome Commander");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.error || "Login failed");
    }
    setLoading(false);
  }

    return (

        <div className="min-h-screen bg-slate-950 flex justify-center items-center p-3 sm:p-4">

            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#0f172a_0%,#020617_80%)]"/>

            <div className="relative z-10 w-full max-w-[420px] rounded-2xl border border-emerald-700 bg-slate-900/80 backdrop-blur-xl shadow-2xl">

                <div className="p-6 sm:p-10">

                    <div className="flex justify-center">

                        <div className="h-16 sm:h-24 w-16 sm:w-24 rounded-full bg-emerald-500/10 flex justify-center items-center border border-emerald-500">

                            <img src="https://cdn.corenexis.com/f/1uPxGyYtNCA.webp" alt="Logo" className="h-8 sm:h-12 w-8 sm:w-12" />

                        </div>

                    </div>

                

                    <p className="text-center mt-2 text-slate-400 tracking-wider text-sm sm:text-base">

                        GNS Tracking System

                    </p>

                    <div className="mt-6 sm:mt-8 space-y-4 sm:space-y-5">

                        <div>

                            <label className="text-sm text-slate-300">

                                User ID

                            </label>

                            <div className="mt-2 flex items-center rounded-lg border border-slate-700 bg-slate-800">

                                <User className="ml-3 text-emerald-400"/>

                                <input

                                    type="text"

                                    placeholder="admin"

                                    className="w-full bg-transparent outline-none px-3 py-3 text-white"

                                    value={username}

                                    onChange={(e)=>setUsername(e.target.value)}

                                />

                            </div>

                        </div>

                        <div>

                            <label className="text-sm text-slate-300">

                                Password

                            </label>

                            <div className="mt-2 flex items-center rounded-lg border border-slate-700 bg-slate-800">

                                <Lock className="ml-3 text-emerald-400"/>

                                <input

                                    type={showPassword ? "text":"password"}

                                    placeholder="********"

                                    className="w-full bg-transparent outline-none px-3 py-3 text-white"

                                    value={password}

                                    onChange={(e)=>setPassword(e.target.value)}

                                />

                                <button

                                    type="button"

                                    className="mr-3"

                                    onClick={()=>setShowPassword(!showPassword)}

                                >

                                    {

                                        showPassword ?

                                        <EyeOff className="text-slate-400"/>

                                        :

                                        <Eye className="text-slate-400"/>

                                    }

                                </button>

                            </div>

                        </div>

                        <button

                            onClick={handleLogin}

                            disabled={loading}

                            className="w-full rounded-lg bg-emerald-500 hover:bg-emerald-600 transition py-3 font-bold text-black"

                        >

                            {

                                loading ?

                                "AUTHENTICATING..."

                                :

                                "LOGIN"

                            }

                        </button>

                    </div>

                    <div className="mt-6 sm:mt-8 border-t border-slate-700 pt-4 sm:pt-5 space-y-2 text-xs sm:text-sm">

                        <div className="flex justify-between">

                            <span className="text-slate-400">

                                GNSS Tracker

                            </span>

                            <span className="text-green-400">

                                ONLINE

                            </span>

                        </div>

                        <div className="flex justify-between">

                            <span className="text-slate-400">

                                VERSION

                            </span>

                            <span className="text-white">

                                1.0

                            </span>

                        </div>

                    </div>

                </div>

            </div>

        </div>

    );

}