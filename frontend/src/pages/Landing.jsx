import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import {
  FaVideo,
  FaComments,
  FaShieldAlt,
  FaPalette,
  FaShareSquare,
  FaArrowRight,
  FaUsers,
  FaAward,
  FaCheck,
  FaPlus,
  FaMinus,
  FaEnvelope,
  FaGithub,
  FaTwitter,
  FaLinkedin,
} from 'react-icons/fa';

export const Landing = () => {
  const { isDark, toggleTheme } = useTheme();
  const [activeFaq, setActiveFaq] = useState(null);
  const [emailInput, setEmailInput] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const features = [
    {
      icon: FaVideo,
      title: 'HD Multi-party Video Calling',
      desc: 'Connect with your team in ultra high-definition. Supports low-latency WebRTC streaming, screen sharing, and recording.',
      color: 'bg-blue-500/10 text-blue-500',
    },
    {
      icon: FaComments,
      title: 'Instant Sockets Messaging',
      desc: 'Real-time chatting with status indicators, typing alerts, emoji pickers, read checkmarks, and secure file attachments.',
      color: 'bg-purple-500/10 text-purple-500',
    },
    {
      icon: FaPalette,
      title: 'Collaborative Whiteboard',
      desc: 'Brainstorm ideas together in real-time. Draw shapes, arrows, lines, type text, and export final drawings to PNG.',
      color: 'bg-emerald-500/10 text-emerald-500',
    },
    {
      icon: FaShareSquare,
      title: 'Secure File Sharing',
      desc: 'Upload images, PDFs, word sheets, zip logs directly to chats and meetings. Fast preview and download workflows.',
      color: 'bg-amber-500/10 text-amber-500',
    },
    {
      icon: FaShieldAlt,
      title: 'End-to-End Encryption',
      desc: 'Your calls, messages, and drawings are fully protected. Backed by bcrypt password hashing and JWT authentication.',
      color: 'bg-rose-500/10 text-rose-500',
    },
    {
      icon: FaUsers,
      title: 'Professional Admin Control',
      desc: 'Manage call sessions, user directories, check data volumes, and monitor user statuses from a centralized dashboard.',
      color: 'bg-indigo-500/10 text-indigo-500',
    },
  ];

  const pricing = [
    {
      name: 'Starter',
      price: '$0',
      period: 'Forever Free',
      desc: 'Great for personal projects and quick video calls.',
      features: ['Up to 5 participants', '40-minute call limit', 'Standard chat messaging', 'Basic Whiteboard tools', '100MB file storage limit'],
      cta: 'Get Started',
      popular: false,
    },
    {
      name: 'Professional',
      price: '$12',
      period: 'per user / month',
      desc: 'Best for small teams and fast collaboration.',
      features: ['Up to 50 participants', 'Unlimited call duration', 'Unlimited chat & typing alerts', 'Full Whiteboard with Undo/Redo', '10GB storage + encryption', 'Host admin controls (Mute/Remove)'],
      cta: 'Start Free Trial',
      popular: true,
    },
    {
      name: 'Enterprise',
      price: '$29',
      period: 'per user / month',
      desc: 'Tailored for large firms and agency teams.',
      features: ['Unlimited participants', 'Custom sub-domain options', 'Advanced Admin dashboard charts', 'Dedicated support channels', 'Unlimited storage space', 'SLA uptime guarantee'],
      cta: 'Contact Sales',
      popular: false,
    },
  ];

  const faqs = [
    {
      q: 'Is the collaborative whiteboard synced in real-time?',
      a: 'Yes! ConnectSphere uses Socket.io to synchronize every brush stroke, text block, and rectangle in real-time across all call participants. Anyone can edit or export the drawings.',
    },
    {
      q: 'How does the WebRTC video connection work?',
      a: 'Video and audio connections use a low-latency WebRTC mesh network structure. Each client establishes a direct peer-to-peer connection with other participants, avoiding server processing bottlenecks.',
    },
    {
      q: 'Can I upload files to my meetings?',
      a: 'Absolutely. ConnectSphere integrates Multer and a secure Cloudinary service to let you upload documents, PDFs, zip logs, and media files directly. Uploaded files are immediately accessible to participants.',
    },
    {
      q: 'Is there an admin dashboard?',
      a: 'Yes, ConnectSphere features a dedicated Admin Panel that lets platform administrators view real-time site stats, monitor file uploads, manage user directory databases, and review completed meetings.',
    },
  ];

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (emailInput) {
      setSubscribed(true);
      setEmailInput('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Dynamic Grid Overlay */}
      <div className="absolute inset-0 grid-bg pointer-events-none opacity-50 z-0" />

      {/* Hero Header Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 max-w-7xl mx-auto border-b border-slate-200/30 dark:border-slate-800/30">
        <span className="text-2xl font-extrabold bg-gradient-to-r from-primary-500 to-indigo-500 bg-clip-text text-transparent">
          ConnectSphere
        </span>
        <div className="flex items-center gap-4">
          <Link
            to="/login"
            className="text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-primary-500 dark:hover:text-primary-400 transition-colors"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary-500/20 hover:bg-primary-600 transition-all duration-200"
          >
            Sign Up
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative z-10 pt-20 pb-24 text-center px-6 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-500/10 text-primary-600 dark:text-primary-400 border border-primary-500/20 mb-6">
            <FaAward className="h-3 w-3" /> ConnectSphere 1.0 is officially live!
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-[1.1] mb-6">
            Collaboration, Reimagined in{' '}
            <span className="bg-gradient-to-r from-primary-500 to-indigo-500 bg-clip-text text-transparent">
              Real-Time
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed">
            A premium full-stack platform combining secure WebRTC video calls, socket-driven instant chat, file sharing, and a collaborative whiteboard in one seamless workspace.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="group rounded-2xl bg-gradient-to-r from-primary-500 to-indigo-500 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-primary-500/25 hover:shadow-indigo-500/30 hover:scale-[1.02] active:scale-95 transition-all duration-200 flex items-center gap-2"
            >
              Get Started Free <FaArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#features"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md px-8 py-4 text-base font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 transition-all duration-200"
            >
              Explore Features
            </a>
          </div>
        </motion.div>
      </header>

      {/* Statistics Section */}
      <section className="relative z-10 border-y border-slate-200/50 dark:border-slate-800/50 bg-slate-100/20 dark:bg-slate-900/10 py-16">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { stat: '99.9%', label: 'Uptime SLA' },
            { stat: '100ms', label: 'WebRTC Latency' },
            { stat: '5M+', label: 'Minutes Streamed' },
            { stat: '256-bit', label: 'E2E Encryption' },
          ].map((item, idx) => (
            <div key={idx}>
              <p className="text-3xl md:text-4xl font-extrabold text-slate-950 dark:text-white mb-2">{item.stat}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="relative z-10 py-24 max-w-7xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-950 dark:text-white mb-4">
            Everything You Need to Connect
          </h2>
          <p className="text-slate-600 dark:text-slate-400 font-medium">
            ConnectSphere brings all your favorite tools—calls, chats, whiteboards, files—under a single, premium glassmorphic dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feat, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -6 }}
              className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md p-6 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <div className={`inline-flex rounded-xl p-3.5 mb-5 ${feat.color}`}>
                <feat.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-3">{feat.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className="relative z-10 py-24 border-t border-slate-200/50 dark:border-slate-800/50 bg-slate-100/10 dark:bg-slate-900/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold text-slate-950 dark:text-white mb-4">
              Sleek Plans for Teams of All Sizes
            </h2>
            <p className="text-slate-600 dark:text-slate-400 font-medium">
              Start completely free, and upgrade as your team scales. No hidden fees.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricing.map((tier, idx) => (
              <div
                key={idx}
                className={`relative rounded-3xl border p-8 flex flex-col justify-between ${
                  tier.popular
                    ? 'border-primary-500 bg-white dark:bg-slate-900 shadow-xl shadow-primary-500/5 scale-[1.03] z-10'
                    : 'border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md'
                }`}
              >
                {tier.popular && (
                  <span className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-500 px-4 py-1 text-xs font-semibold text-white">
                    Most Popular
                  </span>
                )}
                <div>
                  <h3 className="text-xl font-bold text-slate-950 dark:text-white mb-2">{tier.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">{tier.desc}</p>
                  <div className="flex items-baseline mb-6">
                    <span className="text-4xl font-extrabold text-slate-950 dark:text-white">{tier.price}</span>
                    <span className="text-sm text-slate-500 dark:text-slate-400 ml-2">{tier.period}</span>
                  </div>

                  <ul className="space-y-3.5 mb-8 text-sm text-slate-600 dark:text-slate-300">
                    {tier.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <FaCheck className="h-3.5 w-3.5 text-primary-500 flex-shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to="/register"
                  className={`block text-center rounded-2xl py-3.5 font-bold text-sm transition-all duration-200 ${
                    tier.popular
                      ? 'bg-primary-500 text-white shadow-md shadow-primary-500/25 hover:bg-primary-600'
                      : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs Section */}
      <section className="relative z-10 py-24 max-w-4xl mx-auto px-6 border-t border-slate-200/50 dark:border-slate-800/50">
        <h2 className="text-3xl font-extrabold text-center text-slate-950 dark:text-white mb-12">
          Frequently Asked Questions
        </h2>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md overflow-hidden transition-all duration-350"
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between px-6 py-5 text-left text-base font-bold text-slate-950 dark:text-white"
                >
                  <span>{faq.q}</span>
                  {isOpen ? <FaMinus className="text-primary-500 h-4 w-4" /> : <FaPlus className="text-slate-400 h-4 w-4" />}
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6 text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100/50 dark:border-slate-800/30 pt-4">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Call to Action Section with Newsletter */}
      <section className="relative z-10 py-24 px-6 max-w-5xl mx-auto">
        <div className="rounded-3xl bg-gradient-to-r from-primary-500 to-indigo-500 p-10 md:p-16 text-center text-white shadow-xl shadow-primary-500/10">
          <h2 className="text-3xl md:text-5xl font-extrabold mb-6 leading-tight">
            Ready to Unleash Live Collaboration?
          </h2>
          <p className="text-base md:text-lg text-primary-100 max-w-2xl mx-auto mb-10">
            Sign up now and experience high-fidelity WebRTC call channels and collaborative whiteboard sessions in seconds.
          </p>

          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row items-center gap-3.5 max-w-md mx-auto">
            <div className="relative w-full">
              <FaEnvelope className="absolute top-1/2 left-4 -translate-y-1/2 text-primary-300" />
              <input
                type="email"
                placeholder="Enter email to get updates"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                required
                className="w-full rounded-2xl bg-white/10 border border-white/20 pl-11 pr-4 py-4 text-sm text-white placeholder-primary-200 outline-none focus:border-white focus:bg-white/15 transition-all"
              />
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto rounded-2xl bg-white text-primary-600 px-6 py-4 font-bold text-sm hover:bg-primary-50 active:scale-95 transition-all duration-200 whitespace-nowrap"
            >
              Join Beta
            </button>
          </form>

          {subscribed && (
            <p className="text-xs text-primary-100 mt-4 animate-pulse">
              🎉 Thanks for joining our newsletter list! We will send updates shortly.
            </p>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200/50 dark:border-slate-800/50 bg-white/45 dark:bg-slate-900/45 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <span className="text-xl font-extrabold bg-gradient-to-r from-primary-500 to-indigo-500 bg-clip-text text-transparent">
              ConnectSphere
            </span>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">
              CodeAlpha Internship Full Stack Application Submission &copy; {new Date().getFullYear()}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <a href="#" className="rounded-xl border border-slate-200/50 dark:border-slate-800/50 p-2.5 text-slate-500 dark:text-slate-400 hover:text-primary-500 dark:hover:text-primary-400 transition-colors">
              <FaGithub className="h-4 w-4" />
            </a>
            <a href="#" className="rounded-xl border border-slate-200/50 dark:border-slate-800/50 p-2.5 text-slate-500 dark:text-slate-400 hover:text-primary-500 dark:hover:text-primary-400 transition-colors">
              <FaTwitter className="h-4 w-4" />
            </a>
            <a href="#" className="rounded-xl border border-slate-200/50 dark:border-slate-800/50 p-2.5 text-slate-500 dark:text-slate-400 hover:text-primary-500 dark:hover:text-primary-400 transition-colors">
              <FaLinkedin className="h-4 w-4" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
