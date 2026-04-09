import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Shield, Clock, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 leading-tight mb-6">
                A Spotless Home, <br />
                <span className="text-primary">Without the Stress.</span>
              </h1>
              <p className="text-lg text-slate-600 mb-8 max-w-lg">
                Professional cleaning services tailored to your life. Book in seconds, enjoy a sparkling home today.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" asChild className="rounded-full px-8">
                  <Link to="/book">
                    Book a Cleaning <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full px-8">
                  View Services
                </Button>
              </div>
              
              <div className="mt-10 flex items-center gap-4 text-sm text-slate-500">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-8 w-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                      <img src={`https://picsum.photos/seed/user${i}/32/32`} alt="User" referrerPolicy="no-referrer" />
                    </div>
                  ))}
                </div>
                <p>Trusted by <span className="font-bold text-slate-900">500+</span> happy clients</p>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <img 
                  src="https://picsum.photos/seed/cleaning/800/600" 
                  alt="Professional Cleaning" 
                  className="w-full h-auto object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              {/* Floating Card */}
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl max-w-xs hidden md:block">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-green-100 p-2 rounded-full">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  </div>
                  <span className="font-bold text-slate-900">Verified Cleaners</span>
                </div>
                <p className="text-sm text-slate-500">All our staff undergo rigorous background checks and training.</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Why Choose SparkleClean?</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">We combine professional expertise with modern technology to give you the best cleaning experience.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Shield className="h-8 w-8 text-primary" />,
                title: "Fully Insured",
                description: "Your home is in safe hands. We are fully insured and bonded for your peace of mind."
              },
              {
                icon: <Clock className="h-8 w-8 text-primary" />,
                title: "Flexible Scheduling",
                description: "Book anytime, anywhere. Need a last-minute clean? We've got you covered."
              },
              {
                icon: <Star className="h-8 w-8 text-primary" />,
                title: "Quality Guaranteed",
                description: "Not happy with the clean? We'll come back and fix it for free, no questions asked."
              }
            ].map((feature, idx) => (
              <div key={idx} className="p-8 rounded-2xl border border-slate-100 hover:border-primary/20 hover:shadow-lg transition-all">
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
