import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { Navbar } from '@/components/Navbar';
import Home from '@/pages/Home';
import Book from '@/pages/Book';
import AdminDashboard from '@/pages/AdminDashboard';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 font-sans antialiased">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/book" element={<Book />} />
            <Route path="/dashboard" element={<AdminDashboard />} />
            <Route path="/login" element={<div className="flex items-center justify-center min-h-[60vh]">Login Page (Coming Soon)</div>} />
          </Routes>
        </main>
        <footer className="bg-white border-t py-12 mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-slate-500 text-sm">© 2026 SparkleClean Services. All rights reserved.</p>
          </div>
        </footer>
        <Toaster />
      </div>
    </Router>
  );
}
