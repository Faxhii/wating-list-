import React, { useState, useEffect } from 'react';
import {
  Play,
  BarChart2,
  CheckCircle2,
  Users,
  TrendingUp,
  Zap,
  HelpCircle,
  ArrowRight,
  Menu,
  X,
  Instagram,
  Youtube,
  Smartphone,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  signInWithCustomToken
} from 'firebase/auth';

// --- Configuration ---

// 1. PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL HERE
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwIG2Iv3pSYqFNF-uFu1V9cedPrnj6ZPRuMzip2hhjsYrVWhzWgMwa4ZMz_6wXYlGYZ/exec";

// --- Firebase Configuration ---
// If you have a real Firebase project, paste your config object here.
// If you ONLY want to use Google Sheets, you can leave this empty, 
// but the "Auth" parts of the code might throw errors.

// For now, let's mock it so the app doesn't crash:
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "viralradar.firebaseapp.com",
  projectId: "viralradar",
  storageBucket: "viralradar.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:123456"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// --- Components ---

const Button = ({ children, onClick, className = "", type = "button", disabled = false }) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`px-6 py-3 rounded-full font-bold text-sm transition-all duration-200 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
  >
    {children}
  </button>
);

const Section = ({ children, className = "", id = "" }) => (
  <section id={id} className={`py-16 md:py-24 px-6 md:px-12 max-w-7xl mx-auto ${className}`}>
    {children}
  </section>
);

const Badge = ({ children }) => (
  <span className="inline-block px-3 py-1 mb-4 text-xs font-semibold tracking-wider text-emerald-400 uppercase bg-emerald-400/10 rounded-full border border-emerald-400/20">
    {children}
  </span>
);

const WaitlistForm = ({ location = "hero" }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email) return;

    // Check if the user configured the URL
    if (GOOGLE_SCRIPT_URL === "YOUR_WEB_APP_URL_HERE") {
      alert("Please configure the GOOGLE_SCRIPT_URL in the code to enable Google Sheets submission.");
      return;
    }

    setStatus('loading');

    try {
      // Create FormData to send to Google Apps Script
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('source', location);

      // We use 'no-cors' mode because Google Scripts redirects, which browser fetch blocks by default for security.
      // 'no-cors' allows the request to go through, but we won't get a readable response back.
      // We assume success if no network error is thrown.
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        body: formData,
        mode: 'no-cors'
      });

      setStatus('success');
      setName('');
      setEmail('');
    } catch (error) {
      console.error("Error submitting form: ", error);
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-6 text-center animate-in fade-in zoom-in duration-300">
        <div className="flex justify-center mb-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">You're on the list!</h3>
        <p className="text-slate-400">Keep an eye on your inbox. We'll be in touch soon.</p>
        <button
          onClick={() => setStatus('idle')}
          className="mt-4 text-sm text-emerald-400 hover:text-emerald-300 font-medium"
        >
          Add another email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto">
      <div className="flex flex-col gap-3">
        <label className="text-sm font-medium text-slate-300 ml-1">
          {location === 'hero' ? 'Get early access to ViralRadar' : 'Secure your spot:'}
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Your First Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none text-white placeholder-slate-500 transition-all"
            required
          />
          <input
            type="email"
            placeholder="your@bestemail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-[1.5] px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none text-white placeholder-slate-500 transition-all"
            required
          />
        </div>
        <Button
          type="submit"
          disabled={status === 'loading'}
          className="w-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20"
        >
          {status === 'loading' ? 'Joining...' : 'Join the waitlist'}
        </Button>
        <p className="text-xs text-slate-500 text-center flex items-center justify-center gap-1 mt-1">
          <ShieldCheck className="w-3 h-3" /> No spam. We’ll only email you when it matters.
        </p>
        {status === 'error' && (
          <p className="text-xs text-red-400 text-center mt-2">Something went wrong. Please try again.</p>
        )}
      </div>
    </form>
  );
};

// --- Main App Component ---

export default function App() {
  const [user, setUser] = useState(null);

  // Auth Initialization (Kept for future features, though simple Sheet post doesn't strictly need it)
  useEffect(() => {
    const initAuth = async () => {
      if (typeof window.__initial_auth_token !== 'undefined' && window.__initial_auth_token) {
        await signInWithCustomToken(auth, window.__initial_auth_token);
      } else {
        await signInAnonymously(auth);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-emerald-500/30">

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-emerald-400 to-cyan-500 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white fill-current" />
            </div>
            <span className="font-bold text-xl text-white tracking-tight">ViralRadar</span>
          </div>
          <a href="#join" className="hidden sm:block text-sm font-medium text-slate-300 hover:text-white transition-colors">
            Get Early Access
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-32 pb-20 overflow-hidden">
        {/* Abstract Background Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-emerald-500/10 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

        <Section className="text-center relative z-10">
          <Badge>Waitlist Open</Badge>
          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-6 leading-tight">
            Stop guessing if your <br className="hidden md:block" />
            video will go <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">viral.</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-8 leading-relaxed">
            Get a clear viral score and simple fixes for your Shorts, Reels, and videos up to 25 mins.
          </p>

          <div className="flex flex-wrap justify-center gap-4 md:gap-8 mb-10 text-slate-300 text-sm md:text-base">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Know your hook strength instantly</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Fix script with plain English</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Stop posting flops</span>
            </div>
          </div>

          <WaitlistForm user={user} location="hero" />
        </Section>
      </div>

      {/* Visual Explanation (How it works) */}
      <div className="bg-slate-900/50 border-y border-slate-800">
        <Section>
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">How ViralRadar works in 3 steps</h2>
            <p className="text-slate-400">It's faster than your current editing workflow.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            {/* Step 1 */}
            <div className="relative p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all group">
              <div className="absolute -top-6 left-6 w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center border border-slate-700 text-xl font-bold text-white group-hover:scale-110 transition-transform">1</div>
              <div className="mt-8 mb-4 h-40 bg-slate-950/50 rounded-lg flex items-center justify-center border border-slate-800/50">
                <div className="text-center">
                  <Smartphone className="w-12 h-12 mx-auto text-slate-600 mb-2" />
                  <span className="text-xs text-slate-500">Paste Link / Upload</span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Upload or Paste</h3>
              <p className="text-slate-400 leading-relaxed">Drop your video file or paste a link to your draft.</p>
            </div>

            {/* Step 2 */}
            <div className="relative p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all group">
              <div className="absolute -top-6 left-6 w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center border border-slate-700 text-xl font-bold text-white group-hover:scale-110 transition-transform">2</div>
              <div className="mt-8 mb-4 h-40 bg-slate-950/50 rounded-lg flex flex-col items-center justify-center border border-slate-800/50 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/10 to-transparent"></div>
                <div className="text-center z-10">
                  <span className="text-4xl font-black text-emerald-400">88<span className="text-lg text-emerald-600">%</span></span>
                  <span className="block text-xs font-bold text-emerald-500 mt-1 uppercase tracking-wide">Viral Potential</span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Get Your Score</h3>
              <p className="text-slate-400 leading-relaxed">ViralRadar analyzes your hook, pacing, and edit to give you a viral potential score.</p>
            </div>

            {/* Step 3 */}
            <div className="relative p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all group">
              <div className="absolute -top-6 left-6 w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center border border-slate-700 text-xl font-bold text-white group-hover:scale-110 transition-transform">3</div>
              <div className="mt-8 mb-4 h-40 bg-slate-950/50 rounded-lg flex flex-col items-center justify-center border border-slate-800/50 px-6">
                <div className="w-full space-y-2">
                  <div className="h-2 w-full bg-slate-800 rounded flex items-center px-1">
                    <div className="h-1 w-3/4 bg-emerald-500 rounded"></div>
                  </div>
                  <div className="h-2 w-2/3 bg-slate-800 rounded flex items-center px-1">
                    <div className="h-1 w-1/2 bg-slate-700 rounded"></div>
                  </div>
                  <div className="flex gap-2 items-center mt-2 text-xs text-emerald-400">
                    <Sparkles className="w-3 h-3" />
                    <span>Hook boosted!</span>
                  </div>
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Fix and Publish</h3>
              <p className="text-slate-400 leading-relaxed">See exactly what to change to boost your views, then post with confidence.</p>
            </div>
          </div>
        </Section>
      </div>

      {/* Made for Creators */}
      <Section className="grid md:grid-cols-2 gap-16 items-center">
        <div>
          <Badge>Made for you</Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Finally, a tool that speaks "Creator"</h2>
          <p className="text-lg text-slate-400 mb-8">
            Most analytics tools are built for enterprise CMOs. ViralRadar is built for the person holding the camera.
          </p>

          <div className="space-y-6">
            <h3 className="text-white font-semibold flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-400" />
              Who is this for?
            </h3>
            <ul className="space-y-3">
              {[
                "Creators making Shorts, Reels, or long-form videos (up to 25 mins).",
                "YouTubers and Shorts channels aimed at mass reach.",
                "Social Media Managers who need data to back up creative choices."
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-300 text-sm">
                  <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 md:p-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-32 bg-red-500/10 blur-[80px] rounded-full pointer-events-none"></div>

          <h3 className="text-white font-bold text-xl mb-6 relative z-10">Sound familiar?</h3>
          <ul className="space-y-4 relative z-10">
            {[
              "You spend hours editing, but the video gets stuck at 200 views.",
              "You post daily, but you have no idea what actually works.",
              "Some videos blow up, some die, and you have no idea why."
            ].map((pain, i) => (
              <li key={i} className="flex items-start gap-3 bg-slate-950/50 p-4 rounded-lg border border-slate-800">
                <X className="w-5 h-5 text-red-400 flex-shrink-0" />
                <span className="text-slate-300 text-sm">{pain}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Waitlist Benefits */}
      <div className="bg-gradient-to-b from-slate-950 to-slate-900">
        <Section className="text-center">
          <h2 className="text-3xl font-bold text-white mb-12">Why join the waitlist today?</h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Play, title: "Be the first inside", desc: "Get access before the public launch." },
              { icon: Menu, title: "Shape the tool", desc: "Direct access to the team to request features." },
              { icon: TrendingUp, title: "Lock in launch pricing", desc: "Early members get special rates forever." },
              { icon: Youtube, title: "Get featured", desc: "A chance to have your channel used as a case study." },
            ].map((item, i) => (
              <div key={i} className="p-6 rounded-xl bg-slate-950 border border-slate-800 text-left hover:bg-slate-900 transition-colors">
                <item.icon className="w-8 h-8 text-emerald-400 mb-4" />
                <h4 className="font-bold text-white mb-2">{item.title}</h4>
                <p className="text-sm text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* FAQ */}
      <Section className="max-w-3xl">
        <h2 className="text-3xl font-bold text-white text-center mb-12">Common Questions</h2>
        <div className="space-y-4">
          {[
            { q: "Is ViralRadar free?", a: "We will have a generous free tier at launch so you can test it out without paying a rupee." },
            { q: "Which platforms does it work for?", a: "It works for both vertical short-form (Reels, TikTok) and long-form videos (YouTube) up to 25 minutes." },
            { q: "Do you need access to my social accounts?", a: "No. We analyze the video content itself. We don’t need your passwords or account access." },
            { q: "When will you launch?", a: "We are opening access in waves very soon. Join the list to secure your spot in the first wave." },
            { q: "How will you use my email?", a: "We will only use it to notify you when your spot opens up and share major product updates. No selling your data." }
          ].map((item, i) => (
            <div key={i} className="border border-slate-800 rounded-lg overflow-hidden bg-slate-900/30">
              <div className="p-5">
                <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-slate-500" />
                  {item.q}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed pl-6">{item.a}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Final CTA */}
      <div id="join" className="relative py-24 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-emerald-900/10"></div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent"></div>

        <div className="relative z-10 max-w-xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">Be the first to know when ViralRadar drops.</h2>
          <p className="text-slate-400 mb-10">Stop posting into the void. Start posting with confidence.</p>
          <WaitlistForm user={user} location="footer" />
        </div>
      </div>

      {/* Footer */}
      <footer className="py-8 text-center text-slate-600 text-sm">
        <p>&copy; {new Date().getFullYear()} ViralRadar. All rights reserved.</p>
      </footer>
    </div>
  );
}