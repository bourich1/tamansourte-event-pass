import React, { useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Download, Sparkles, School, Compass, Users, Network, ArrowRight, Ticket } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toPng } from 'html-to-image';
import { format } from 'date-fns';

const SCHOOL_OPTIONS = [
  "Lycée Qualifiant Tamansourte",
  "Lycée Ibn Abbad",
  "Lycée Youssef Ben Tachfine",
  "Lycée Hassan II"
];

const SCHOOL_THEMES: Record<string, { bg: string, border: string, text: string, gradient: string, shadow: string }> = {
  "Lycée Qualifiant Tamansourte": { bg: "bg-blue-500/10", border: "border-blue-500/30", text: "text-blue-400", gradient: "from-blue-600 to-cyan-500", shadow: "shadow-blue-500/20" },
  "Lycée Ibn Abbad": { bg: "bg-purple-500/10", border: "border-purple-500/30", text: "text-purple-400", gradient: "from-purple-600 to-pink-500", shadow: "shadow-purple-500/20" },
  "Lycée Youssef Ben Tachfine": { bg: "bg-emerald-500/10", border: "border-emerald-500/30", text: "text-emerald-400", gradient: "from-emerald-600 to-teal-500", shadow: "shadow-emerald-500/20" },
  "Lycée Hassan II": { bg: "bg-orange-500/10", border: "border-orange-500/30", text: "text-orange-400", gradient: "from-orange-600 to-red-500", shadow: "shadow-orange-500/20" }
};

export function RegistrationForm() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', school: SCHOOL_OPTIONS[0] });
  const [loading, setLoading] = useState(false);
  const [passData, setPassData] = useState<{ id: string; name: string; number: number; school: string; created_at: string } | null>(null);
  const passRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const handleGetPassClick = () => {
    setShowForm(true);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('registrations')
        .insert([
          { 
            full_name: formData.name, 
            email: formData.email, 
            school: formData.school,
            status: 'pending'
          }
        ])
        .select()
        .single();

      if (error) throw error;

      setPassData({
        id: data.id,
        name: data.full_name,
        number: data.pass_number,
        school: data.school,
        created_at: data.created_at
      });
      toast.success('Registration successful!');
      
      // Scroll to top to see pass
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to register. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const downloadPass = async () => {
    if (passRef.current === null) return;
    
    try {
      const dataUrl = await toPng(passRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `event-pass-${passData?.number}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('oops, something went wrong!', err);
      toast.error('Failed to download pass');
    }
  };

  const activeTheme = SCHOOL_THEMES[formData.school] || SCHOOL_THEMES[SCHOOL_OPTIONS[0]];

  return (
    <div className="relative w-full overflow-hidden min-h-screen">
      {/* Antigravity Background */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <motion.div animate={{ y: [0, -40, 0], x: [0, 20, 0] }} transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }} className="absolute top-[10%] left-[10%] w-[30vw] h-[30vw] bg-blue-600/10 blur-[120px] rounded-full" />
        <motion.div animate={{ y: [0, 30, 0], x: [0, -30, 0] }} transition={{ repeat: Infinity, duration: 10, ease: "easeInOut", delay: 1 }} className="absolute bottom-[10%] right-[10%] w-[40vw] h-[40vw] bg-purple-600/10 blur-[150px] rounded-full" />
        <motion.div animate={{ y: [0, -20, 0], scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 6, ease: "easeInOut", delay: 2 }} className="absolute top-[40%] left-[50%] w-[20vw] h-[20vw] bg-emerald-600/10 blur-[100px] rounded-full" />
      </div>

      <AnimatePresence mode="wait">
        {!passData ? (
          <motion.div key="landing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }} className="w-full">
            {/* Hero Section */}
            <section className="min-h-[90vh] flex flex-col items-center justify-center text-center px-4 py-20">
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="max-w-4xl mx-auto flex flex-col items-center">
                <Badge className="mb-6 bg-white/5 text-blue-400 border-blue-500/20 px-4 py-1.5 text-sm rounded-full backdrop-blur-md">
                  <Sparkles className="w-4 h-4 mr-2" /> Free Entry for Students
                </Badge>
                <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-black text-white tracking-tighter leading-[1.1]">
                  TAMANSOURTE <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500">
                    ORIENTATION
                  </span>
                </h1>
                <p className="mt-8 text-lg md:text-xl text-slate-400 max-w-2xl font-medium leading-relaxed">
                  Join the biggest educational event organized by Lycée Qualifiant Tamansourte. Discover your future, meet experts, and expand your network.
                </p>
                
                {!showForm && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                    <Button 
                      onClick={handleGetPassClick}
                      className="mt-10 h-16 px-10 text-xl font-display font-bold rounded-full bg-white text-black hover:bg-slate-200 hover:scale-105 transition-all shadow-[0_0_40px_rgba(255,255,255,0.2)] gap-3"
                    >
                      Get Your Pass <ArrowRight className="w-6 h-6" />
                    </Button>
                  </motion.div>
                )}
              </motion.div>
            </section>

            {/* Info Section */}
            <section className="py-24 px-4 bg-black/40 backdrop-blur-sm border-y border-white/5">
              <div className="max-w-6xl mx-auto">
                <div className="text-center mb-16">
                  <h2 className="text-3xl md:text-5xl font-display font-black text-white mb-4">What to Expect</h2>
                  <p className="text-slate-400 max-w-2xl mx-auto text-lg">A full day dedicated to your academic and professional future.</p>
                </div>
                <div className="grid md:grid-cols-3 gap-8">
                  <InfoCard 
                    icon={<Compass className="w-8 h-8 text-blue-400" />}
                    title="Orientation (Twjih)"
                    desc="Comprehensive guidance to help you choose the right academic path and future career."
                    delay={0.1}
                  />
                  <InfoCard 
                    icon={<Users className="w-8 h-8 text-purple-400" />}
                    title="Expert Authorities"
                    desc="Listen to representatives from various schools explaining their programs and fields of study."
                    delay={0.2}
                  />
                  <InfoCard 
                    icon={<Network className="w-8 h-8 text-emerald-400" />}
                    title="Networking"
                    desc="Connect with peers, teachers, and professionals to build your educational network."
                    delay={0.3}
                  />
                </div>
              </div>
            </section>

            {/* Form Section */}
            <AnimatePresence>
              {showForm && (
                <motion.section 
                  ref={formRef}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="py-24 px-4 scroll-mt-20"
                >
                  <div className="max-w-xl mx-auto">
                    <div className="text-center mb-10">
                       <h2 className="text-4xl font-display font-black text-white mb-4">Claim Your Pass</h2>
                       <p className="text-slate-400 text-lg">Fill in your details to generate your unique QR entry pass.</p>
                    </div>
                    <Card className="bg-slate-900/60 border-slate-800 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden">
                      <CardContent className="p-8">
                        <form onSubmit={handleSubmit} className="space-y-6">
                          <div className="space-y-2">
                            <Label htmlFor="name" className="text-slate-300">Full Name</Label>
                            <Input
                              id="name"
                              placeholder="Enter your full name"
                              required
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                              className="bg-slate-950/50 border-slate-800 text-white focus:ring-blue-500 focus:border-blue-500 h-14 text-lg rounded-xl"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="email" className="text-slate-300">Email Address</Label>
                            <Input
                              id="email"
                              type="email"
                              placeholder="your@email.com"
                              required
                              value={formData.email}
                              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                              className="bg-slate-950/50 border-slate-800 text-white focus:ring-blue-500 focus:border-blue-500 h-14 text-lg rounded-xl"
                            />
                          </div>
                          <div className="space-y-3 pt-2">
                            <Label className="text-slate-300">Select Your School</Label>
                            <div className="grid grid-cols-1 gap-3">
                              {SCHOOL_OPTIONS.map((school) => {
                                const isSelected = formData.school === school;
                                const theme = SCHOOL_THEMES[school];
                                return (
                                  <div 
                                    key={school}
                                    onClick={() => setFormData({ ...formData, school })}
                                    className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                                      isSelected 
                                      ? `${theme.bg} ${theme.border} ${theme.text} ${theme.shadow} shadow-lg scale-[1.02]` 
                                      : 'bg-slate-950/30 border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-800/50'
                                    }`}
                                  >
                                    <School className={`w-6 h-6 ${isSelected ? theme.text : 'text-slate-500'}`} />
                                    <span className="text-base font-bold">{school}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                          <Button 
                            type="submit" 
                            className={`w-full h-16 text-xl font-display font-bold text-white shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] rounded-2xl mt-4 bg-gradient-to-r ${activeTheme.gradient} ${activeTheme.shadow}`} 
                            disabled={loading}
                          >
                            {loading ? 'Processing...' : 'Generate My Pass'}
                          </Button>
                        </form>
                      </CardContent>
                    </Card>
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.section
            key="pass"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="min-h-[90vh] flex flex-col items-center justify-center py-20 px-4 w-full"
          >
            <div className="text-center mb-10">
              <h2 className="text-4xl md:text-5xl font-display font-black text-white">You're All Set!</h2>
              <p className="text-slate-400 mt-3 text-lg">Download your pass and present it at the entrance.</p>
            </div>

            <div className="w-full max-w-md mx-auto">
              <div 
                ref={passRef}
                className={`w-full aspect-[3/4] bg-slate-950 rounded-[3rem] p-8 relative overflow-hidden border-2 ${SCHOOL_THEMES[passData.school].border} ${SCHOOL_THEMES[passData.school].shadow} shadow-2xl flex flex-col`}
              >
                {/* Dynamic Background Gradients */}
                <div className={`absolute top-0 right-0 w-[150%] h-[150%] -translate-y-1/2 translate-x-1/4 bg-gradient-to-bl ${SCHOOL_THEMES[passData.school].gradient} opacity-20 blur-3xl rounded-full`} />
                
                {/* Header */}
                <div className="relative z-10 flex justify-between items-start mb-auto">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">Event Pass</p>
                    <h3 className="text-2xl font-display font-black text-white leading-none">TAMANSOURTE<br/>2024</h3>
                  </div>
                  <div className={`p-3 rounded-2xl bg-slate-900 border ${SCHOOL_THEMES[passData.school].border}`}>
                    <Ticket className={`w-6 h-6 ${SCHOOL_THEMES[passData.school].text}`} />
                  </div>
                </div>

                {/* Body (Name & QR) */}
                <div className="relative z-10 flex flex-col items-center justify-center my-8">
                  <h2 className="text-4xl sm:text-5xl font-display font-black text-white text-center uppercase tracking-tight leading-none mb-8 w-full truncate px-2">
                    {passData.name}
                  </h2>
                  
                  <div className="bg-white p-4 rounded-3xl shadow-xl">
                    <QRCodeSVG value={passData.id} size={180} level="H" />
                  </div>
                  
                  <div className="mt-6 text-center">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-1">Unique ID</p>
                    <p className={`font-mono text-3xl font-bold tracking-wider ${SCHOOL_THEMES[passData.school].text}`}>
                      {String(passData.number).padStart(4, '0')}
                    </p>
                  </div>
                </div>

                {/* Footer */}
                <div className="relative z-10 mt-auto pt-6 border-t border-white/10 flex justify-between items-end">
                  <div className="max-w-[60%]">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-1">School</p>
                    <p className="text-sm font-bold text-slate-200 leading-tight">{passData.school}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-1">Date</p>
                    <p className="text-sm font-bold text-slate-200">
                      {format(new Date(passData.created_at), 'dd MMM yyyy')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4 mt-8">
                <Button 
                  onClick={downloadPass}
                  className={`w-full h-16 text-xl font-display font-bold text-white shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] rounded-2xl gap-3 bg-gradient-to-r ${SCHOOL_THEMES[passData.school].gradient}`}
                >
                  <Download className="w-6 h-6" />
                  Download Pass
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => setPassData(null)}
                  className="text-slate-400 hover:text-white h-12 text-lg"
                >
                  Register Another Person
                </Button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

function InfoCard({ icon, title, desc, delay }: { icon: React.ReactNode, title: string, desc: string, delay: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ delay, duration: 0.6, ease: "easeOut" }}
      className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl hover:bg-slate-800/50 transition-colors"
    >
      <div className="w-16 h-16 bg-slate-950 rounded-2xl flex items-center justify-center mb-6 border border-slate-800 shadow-inner">
        {icon}
      </div>
      <h3 className="text-2xl font-display font-bold text-white mb-3">{title}</h3>
      <p className="text-slate-400 leading-relaxed text-lg">{desc}</p>
    </motion.div>
  );
}
