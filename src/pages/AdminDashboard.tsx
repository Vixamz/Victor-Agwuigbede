import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy, limit, updateDoc, doc } from 'firebase/firestore';
import { db, auth, signInWithGoogle, logout } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { toast } from 'sonner';
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  UserCircle, 
  Search, 
  Plus, 
  Filter, 
  MoreVertical,
  CheckCircle2,
  Clock,
  XCircle,
  TrendingUp,
  DollarSign,
  CalendarDays,
  LogIn,
  LogOut
} from 'lucide-react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const bookingsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setBookings(bookingsData);
    }, (error) => {
      console.error("Error fetching bookings:", error);
      if (error.message.includes('permission-denied')) {
        toast.error("You don't have permission to view this data. Make sure you are an admin.");
      }
    });

    return () => unsubscribe();
  }, [user]);

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'bookings', id), { status: newStatus });
      toast.success(`Booking ${newStatus}`);
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]">Loading...</div>;

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <h2 className="text-2xl font-bold">Admin Access Required</h2>
        <p className="text-slate-500">Please sign in with your admin account to continue.</p>
        <Button onClick={signInWithGoogle} size="lg">
          <LogIn className="mr-2 h-5 w-5" /> Sign in with Google
        </Button>
      </div>
    );
  }

  // Stats Calculation
  const totalRevenue = bookings.reduce((acc, b) => acc + (b.price || 0), 0);
  const activeBookingsCount = bookings.filter(b => b.status === 'confirmed' || b.status === 'pending').length;
  const stats = [
    { title: "Total Revenue", value: `$${totalRevenue.toLocaleString()}`, icon: <DollarSign className="h-4 w-4" />, trend: "+12%" },
    { title: "Total Bookings", value: bookings.length.toString(), icon: <CalendarDays className="h-4 w-4" />, trend: "+5%" },
    { title: "Active Bookings", value: activeBookingsCount.toString(), icon: <CalendarDays className="h-4 w-4" />, trend: "+18%" },
    { title: "Staff Online", value: "8/10", icon: <Users className="h-4 w-4" />, trend: "Stable" },
  ];

  const staff = [
    { id: "ST-01", name: "Sarah Miller", role: "Senior Cleaner", status: "active", rating: "4.9" },
    { id: "ST-02", name: "James Wilson", role: "Cleaner", status: "active", rating: "4.7" },
    { id: "ST-03", name: "Emily Davis", role: "Cleaner", status: "on leave", rating: "4.8" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500">Manage your cleaning business operations.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={logout}><LogOut className="mr-2 h-4 w-4" /> Logout</Button>
          <Button variant="outline"><Filter className="mr-2 h-4 w-4" /> Filter</Button>
          <Button><Plus className="mr-2 h-4 w-4" /> New Booking</Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, idx) => (
          <Card key={idx}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">{stat.title}</CardTitle>
              <div className="p-2 bg-slate-50 rounded-lg">{stat.icon}</div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                <TrendingUp className="h-3 w-3" /> {stat.trend} from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="overview" className="space-y-6" onValueChange={setActiveTab}>
        <TabsList className="bg-slate-100 p-1">
          <TabsTrigger value="overview" className="data-[state=active]:bg-white">Overview</TabsTrigger>
          <TabsTrigger value="bookings" className="data-[state=active]:bg-white">Bookings</TabsTrigger>
          <TabsTrigger value="staff" className="data-[state=active]:bg-white">Staff</TabsTrigger>
          <TabsTrigger value="clients" className="data-[state=active]:bg-white">Clients</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>Latest cleaning appointments scheduled.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookings.slice(0, 5).map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell className="font-medium">{booking.clientName}</TableCell>
                        <TableCell>{booking.serviceType}</TableCell>
                        <TableCell>{booking.date}</TableCell>
                        <TableCell className="text-xs text-slate-500">{booking.timeSlot}</TableCell>
                        <TableCell>
                          <Badge variant={
                            booking.status === 'confirmed' ? 'default' : 
                            booking.status === 'pending' ? 'outline' : 'destructive'
                          } className="capitalize">
                            {booking.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-bold">${booking.price}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Staff Availability</CardTitle>
                <CardDescription>Current status of your team.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {staff.map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">
                          {member.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold">{member.name}</p>
                          <p className="text-xs text-slate-500">{member.role}</p>
                        </div>
                      </div>
                      <Badge variant={member.status === 'active' ? 'outline' : 'secondary'}>
                        {member.status}
                      </Badge>
                    </div>
                  ))}
                </div>
                <Button variant="ghost" className="w-full mt-4 text-primary">View Full Schedule</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="bookings">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>All Bookings</CardTitle>
                  <CardDescription>View and manage all customer appointments.</CardDescription>
                </div>
                <div className="relative w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-400" />
                  <Input placeholder="Search bookings..." className="pl-8" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell className="text-xs font-mono text-slate-500">{booking.id.slice(0, 8)}</TableCell>
                      <TableCell className="font-medium">{booking.clientName}</TableCell>
                      <TableCell>{booking.serviceType}</TableCell>
                      <TableCell>
                        <div className="text-sm">{booking.date}</div>
                        <div className="text-xs text-slate-500">{booking.timeSlot}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          booking.status === 'confirmed' ? 'default' : 
                          booking.status === 'pending' ? 'outline' : 'destructive'
                        } className="capitalize">
                          {booking.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {booking.status === 'pending' && (
                            <Button size="sm" variant="outline" onClick={() => handleStatusUpdate(booking.id, 'confirmed')}>Confirm</Button>
                          )}
                          <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="staff">
          <Card>
            <CardHeader>
              <CardTitle>Staff Management</CardTitle>
              <CardDescription>Manage your team, schedules, and performance.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {staff.map((member) => (
                  <Card key={member.id} className="overflow-hidden">
                    <div className="h-2 bg-primary" />
                    <CardContent className="pt-6">
                      <div className="flex flex-col items-center text-center">
                        <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center text-2xl font-bold text-slate-400 mb-4">
                          {member.name.charAt(0)}
                        </div>
                        <h3 className="font-bold text-lg">{member.name}</h3>
                        <p className="text-sm text-slate-500 mb-4">{member.role}</p>
                        <div className="flex gap-4 mb-6">
                          <div className="text-center">
                            <p className="text-xs text-slate-400 uppercase">Rating</p>
                            <p className="font-bold">{member.rating}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-xs text-slate-400 uppercase">Status</p>
                            <p className="font-bold capitalize">{member.status}</p>
                          </div>
                        </div>
                        <div className="flex gap-2 w-full">
                          <Button variant="outline" className="flex-1">Schedule</Button>
                          <Button variant="outline" className="flex-1">Profile</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                <Card className="border-dashed flex items-center justify-center p-12 cursor-pointer hover:bg-slate-50 transition-colors">
                  <div className="text-center">
                    <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                      <Plus className="h-6 w-6 text-slate-400" />
                    </div>
                    <p className="font-medium text-slate-500">Add New Staff</p>
                  </div>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
