import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Scanner } from './Scanner';
import { toast } from 'sonner';
import { LogIn, LogOut, QrCode, Users, CheckCircle, XCircle, ShieldCheck, Search, LayoutDashboard } from 'lucide-react';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Registration {
  id: string;
  full_name: string;
  email: string;
  school: string;
  pass_number: number;
  status: 'pending' | 'verified';
  created_at: string;
  verified_at?: string;
}

export function AdminDashboard() {
  const [session, setSession] = useState<any>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [scanning, setScanning] = useState(false);
  const [authForm, setAuthForm] = useState({ email: '', password: '' });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;

    fetchRegistrations();

    // Real-time subscription
    const channel = supabase
      .channel('registrations-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'registrations' }, () => {
        fetchRegistrations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session]);

  const fetchRegistrations = async () => {
    const { data, error } = await supabase
      .from('registrations')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error(error);
      toast.error('Failed to fetch registrations');
    } else {
      setRegistrations(data || []);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: authForm.email,
        password: authForm.password,
      });
      if (error) throw error;
      toast.success('Logged in successfully');
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => supabase.auth.signOut();

  const verifyRegistration = async (id: string) => {
    try {
      // 1. Check current status
      const { data: reg, error: fetchError } = await supabase
        .from('registrations')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchError || !reg) {
        toast.error('Invalid QR Code: Registration not found');
        return;
      }

      if (reg.status === 'verified') {
        toast.error(`ALREADY SCANNED: This pass was verified at ${format(new Date(reg.verified_at), 'HH:mm:ss')}`, {
          duration: 5000,
          style: { background: '#ef4444', color: '#fff' }
        });
        return;
      }

      // 2. Update status
      const { error: updateError } = await supabase
        .from('registrations')
        .update({
          status: 'verified',
          verified_at: new Date().toISOString(),
          verified_by: session.user.id
        })
        .eq('id', id);

      if (updateError) throw updateError;

      toast.success(`VERIFIED: ${reg.full_name}`, {
        duration: 4000,
        style: { background: '#22c55e', color: '#fff' }
      });
      setScanning(false);
    } catch (error: any) {
      toast.error(error.message || 'Verification failed');
    }
  };

  const filteredRegistrations = registrations.filter(reg => 
    reg.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    reg.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    reg.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading && !session) return <div className="flex items-center justify-center min-h-screen bg-[#0a0a0a] text-white">Loading...</div>;

  if (!session) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center py-20 px-4 bg-[#0a0a0a]">
        <Card className="w-full max-w-md bg-slate-900 border-slate-800 shadow-2xl">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-500/20">
              <ShieldCheck className="w-10 h-10 text-blue-500" />
            </div>
            <CardTitle className="text-2xl font-bold text-white">Admin Portal</CardTitle>
            <CardDescription className="text-slate-400">Sign in to manage event registrations.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-slate-300">Email</Label>
                <Input 
                  type="email" 
                  required 
                  className="bg-slate-950 border-slate-800 text-white"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300">Password</Label>
                <Input 
                  type="password" 
                  required 
                  className="bg-slate-950 border-slate-800 text-white"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                />
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-lg font-bold" disabled={loading}>
                {loading ? 'Signing in...' : 'Login to Dashboard'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#0a0a0a] py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20">
              <LayoutDashboard className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tighter text-white">DASHBOARD</h1>
              <p className="text-slate-500 text-sm font-medium">Event Management & Verification</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-slate-900/50 p-2 rounded-xl border border-slate-800">
            <div className="text-right hidden sm:block px-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">ADMIN</p>
              <p className="text-sm font-bold text-white">{session.user.email}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout} className="text-slate-400 hover:text-red-400 hover:bg-red-400/10">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <Tabs defaultValue="list" className="space-y-6">
          <TabsList className="bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <TabsTrigger value="list" className="gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg">
              <Users className="w-4 h-4" />
              Attendees
            </TabsTrigger>
            <TabsTrigger value="scan" className="gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg">
              <QrCode className="w-4 h-4" />
              Scan Pass
            </TabsTrigger>
          </TabsList>

          <TabsContent value="list" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Card className="bg-slate-900 border-slate-800 shadow-2xl overflow-hidden">
              <CardHeader className="border-b border-slate-800 pb-6">
                <div className="flex flex-col sm:flex-row justify-between gap-4">
                  <CardTitle className="text-white">Registration List</CardTitle>
                  <div className="relative w-full sm:w-80">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <Input
                      placeholder="Search name, email or ID..."
                      className="pl-10 bg-slate-950 border-slate-800 text-white"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-slate-950/50">
                      <TableRow className="border-slate-800 hover:bg-transparent">
                        <TableHead className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Pass No.</TableHead>
                        <TableHead className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Attendee</TableHead>
                        <TableHead className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">School</TableHead>
                        <TableHead className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Status</TableHead>
                        <TableHead className="text-right text-slate-500 font-bold uppercase text-[10px] tracking-widest">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRegistrations.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-20 text-slate-600 font-medium">
                            No registrations found.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredRegistrations.map((reg) => (
                          <TableRow key={reg.id} className="border-slate-800 hover:bg-slate-800/30 transition-colors">
                            <TableCell className="font-mono text-blue-500 font-bold">
                              #{String(reg.pass_number).padStart(4, '0')}
                            </TableCell>
                            <TableCell>
                              <div className="font-bold text-white">{reg.full_name}</div>
                              <div className="text-xs text-slate-500">{reg.email}</div>
                            </TableCell>
                            <TableCell className="text-slate-400 text-sm font-medium">
                              {reg.school}
                            </TableCell>
                            <TableCell>
                              {reg.status === 'verified' ? (
                                <Badge className="bg-green-500/10 text-green-500 border-green-500/20 gap-1 px-2 py-1">
                                  <CheckCircle className="w-3 h-3" />
                                  Verified
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-slate-500 border-slate-800 px-2 py-1">
                                  Pending
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              {reg.status === 'pending' && (
                                <Button 
                                  size="sm" 
                                  className="bg-blue-600 hover:bg-blue-700 h-8 font-bold text-xs"
                                  onClick={() => verifyRegistration(reg.id)}
                                >
                                  Verify
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="scan" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Card className="bg-slate-900 border-slate-800 shadow-2xl max-w-2xl mx-auto overflow-hidden">
              <div className="h-1 bg-blue-600" />
              <CardHeader className="text-center">
                <CardTitle className="text-white text-2xl font-bold">Scanner Mode</CardTitle>
                <CardDescription className="text-slate-400">Scan attendee QR codes to verify entry.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center space-y-8 pb-12">
                {!scanning ? (
                  <div className="py-12 flex flex-col items-center space-y-6">
                    <div className="w-32 h-32 bg-blue-500/5 rounded-[2rem] flex items-center justify-center border border-blue-500/10 relative">
                      <QrCode className="w-16 h-16 text-blue-500" />
                      <div className="absolute inset-0 border-2 border-blue-500/30 rounded-[2rem] animate-ping opacity-20" />
                    </div>
                    <Button onClick={() => setScanning(true)} size="lg" className="px-12 h-14 text-lg font-bold bg-blue-600 hover:bg-blue-700">
                      Open Camera
                    </Button>
                  </div>
                ) : (
                  <div className="w-full space-y-6">
                    <div className="relative rounded-3xl overflow-hidden border-4 border-slate-800 shadow-inner">
                      <Scanner onScan={(id) => verifyRegistration(id)} />
                      <div className="absolute inset-0 pointer-events-none border-[40px] border-black/40" />
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-blue-500/50 rounded-2xl" />
                    </div>
                    <Button variant="ghost" onClick={() => setScanning(false)} className="w-full text-slate-400 hover:text-white hover:bg-white/5 h-12 font-bold">
                      Close Scanner
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
