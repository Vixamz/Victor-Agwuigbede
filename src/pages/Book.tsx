import { useState, useMemo, useEffect } from 'react';
import { format, addDays, isSameDay, parseISO, startOfToday } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar as CalendarIcon, Clock, CheckCircle2, AlertCircle, ArrowLeft, ArrowRight, Sparkles, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { SERVICES, TIME_SLOTS, URGENCY_FEE } from '@/constants';
import { ServiceType, Booking } from '@/types';

type Step = 'service' | 'datetime' | 'details' | 'confirm';

export default function Book() {
  const [step, setStep] = useState<Step>('service');
  const [selectedService, setSelectedService] = useState<ServiceType>('Basic');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(addDays(new Date(), 1));
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [isUrgent, setIsUrgent] = useState(false);
  const [details, setDetails] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    notes: ''
  });

  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);

  // Fetch real availability from Firestore
  useEffect(() => {
    if (!selectedDate) return;

    const fetchAvailability = async () => {
      setIsLoadingAvailability(true);
      try {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        const q = query(
          collection(db, 'bookings'),
          where('date', '==', dateStr),
          where('status', 'in', ['pending', 'confirmed'])
        );
        const querySnapshot = await getDocs(q);
        const booked = querySnapshot.docs.map(doc => doc.data().timeSlot);
        setBookedSlots(booked);
      } catch (error) {
        console.error("Error fetching availability:", error);
      } finally {
        setIsLoadingAvailability(false);
      }
    };

    fetchAvailability();
  }, [selectedDate]);

  const currentService = SERVICES.find(s => s.name === selectedService)!;
  const totalPrice = currentService.basePrice + (isUrgent ? URGENCY_FEE : 0);

  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const bookingData = {
        clientName: details.name,
        clientEmail: details.email,
        clientPhone: details.phone,
        address: details.address,
        serviceType: selectedService,
        date: selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '',
        timeSlot: selectedTime,
        status: 'pending',
        price: totalPrice,
        isUrgent: isUrgent,
        notes: details.notes,
        createdAt: new Date().toISOString(), // Using string for consistency with types, but rules might expect timestamp. Let's use string as per blueprint.
      };

      await addDoc(collection(db, 'bookings'), bookingData);
      toast.success('Booking submitted successfully!');
      navigate('/');
    } catch (error) {
      console.error('Error submitting booking:', error);
      toast.error('Failed to submit booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = () => {
    if (step === 'service') setStep('datetime');
    else if (step === 'datetime') setStep('details');
    else if (step === 'details') setStep('confirm');
  };

  const handleBack = () => {
    if (step === 'datetime') setStep('service');
    else if (step === 'details') setStep('datetime');
    else if (step === 'confirm') setStep('details');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Book Your Cleaning</h1>
        <p className="text-slate-500">Follow the steps below to schedule your professional cleaning service.</p>
      </div>

      {/* Progress Bar */}
      <div className="flex justify-between mb-12 relative">
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -translate-y-1/2 z-0" />
        {['service', 'datetime', 'details', 'confirm'].map((s, idx) => (
          <div key={s} className="relative z-10 flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
              step === s ? 'bg-primary border-primary text-white' : 
              idx < ['service', 'datetime', 'details', 'confirm'].indexOf(step) ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-slate-200 text-slate-400'
            }`}>
              {idx < ['service', 'datetime', 'details', 'confirm'].indexOf(step) ? <CheckCircle2 className="h-6 w-6" /> : idx + 1}
            </div>
            <span className="text-xs font-medium mt-2 capitalize text-slate-500">{s}</span>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 'service' && (
          <motion.div
            key="service"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid md:grid-cols-2 gap-6"
          >
            {SERVICES.map((service) => (
              <Card 
                key={service.id} 
                className={`cursor-pointer transition-all hover:border-primary/50 ${selectedService === service.name ? 'border-primary ring-2 ring-primary/10' : ''}`}
                onClick={() => setSelectedService(service.name)}
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle>{service.name}</CardTitle>
                    <span className="text-xl font-bold">${service.basePrice}</span>
                  </div>
                  <CardDescription>{service.description}</CardDescription>
                </CardHeader>
                <CardFooter>
                  <Button variant={selectedService === service.name ? 'default' : 'outline'} className="w-full">
                    {selectedService === service.name ? 'Selected' : 'Select'}
                  </Button>
                </CardFooter>
              </Card>
            ))}
            <div className="md:col-span-2 flex justify-end mt-6">
              <Button size="lg" onClick={handleNext}>Next Step <ArrowRight className="ml-2 h-4 w-4" /></Button>
            </div>
          </motion.div>
        )}

        {step === 'datetime' && (
          <motion.div
            key="datetime"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid md:grid-cols-2 gap-8"
          >
            <Card>
              <CardHeader>
                <CardTitle>Select Date</CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={(date) => date < startOfToday()}
                  className="rounded-md border"
                />
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Available Slots</CardTitle>
                  <CardDescription>
                    {selectedDate ? format(selectedDate, 'EEEE, MMMM do') : 'Select a date'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-3">
                  {isLoadingAvailability ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                      <p className="text-sm text-slate-500 mt-2">Checking availability...</p>
                    </div>
                  ) : (
                    TIME_SLOTS.map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      return (
                        <Button
                          key={slot}
                          variant={selectedTime === slot ? 'default' : 'outline'}
                          className={`justify-between h-12 ${isBooked && selectedTime !== slot ? 'opacity-60 bg-slate-50' : ''}`}
                          onClick={() => {
                            setSelectedTime(slot);
                            setIsUrgent(isBooked);
                          }}
                        >
                          <div className="flex items-center">
                            <Clock className="mr-2 h-4 w-4" />
                            {slot}
                          </div>
                          {isBooked && (
                            <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200 text-[10px] px-1.5 py-0">
                              <Lock className="h-3 w-3 mr-1" /> Priority Required
                            </Badge>
                          )}
                        </Button>
                      );
                    })
                  )}
                </CardContent>
              </Card>

              {/* Urgency Prompt */}
              <Card className={`border-amber-200 bg-amber-50/50 ${isUrgent ? 'ring-2 ring-amber-500' : ''}`}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-amber-800 text-lg flex items-center gap-2">
                    <Sparkles className="h-5 w-5" /> Priority Booking
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-amber-700 mb-4">
                    {isUrgent 
                      ? "This slot is currently occupied, but we can prioritize your request and squeeze you in for an extra fee."
                      : "Need a guaranteed priority booking or a slot not listed above? We can squeeze you in for an extra fee."}
                  </p>
                  <Button 
                    variant={isUrgent ? 'default' : 'outline'} 
                    className={`w-full ${isUrgent ? 'bg-amber-600 hover:bg-amber-700 border-amber-600' : 'border-amber-200 text-amber-700 hover:bg-amber-100'}`}
                    onClick={() => {
                      setIsUrgent(true);
                      setSelectedTime('Priority Squeeze-in');
                    }}
                  >
                    Book as Last-Minute Priority (+${URGENCY_FEE})
                  </Button>
                </CardContent>
              </Card>

              <div className="flex justify-between gap-4">
                <Button variant="outline" onClick={handleBack}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
                <Button disabled={!selectedTime} onClick={handleNext}>Next Step <ArrowRight className="ml-2 h-4 w-4" /></Button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'details' && (
          <motion.div
            key="details"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Your Information</CardTitle>
                <CardDescription>We'll use these details to confirm your booking and reach you on the day.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" placeholder="John Doe" value={details.name} onChange={(e) => setDetails({...details, name: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" type="email" placeholder="john@example.com" value={details.email} onChange={(e) => setDetails({...details, email: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" placeholder="+1 (555) 000-0000" value={details.phone} onChange={(e) => setDetails({...details, phone: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Service Address</Label>
                  <Input id="address" placeholder="123 Sparkle St, Clean City" value={details.address} onChange={(e) => setDetails({...details, address: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Special Instructions (Optional)</Label>
                  <Input id="notes" placeholder="e.g., key is under the mat, focus on the kitchen" value={details.notes} onChange={(e) => setDetails({...details, notes: e.target.value})} />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={handleBack}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
                <Button disabled={!details.name || !details.email || !details.address} onClick={handleNext}>Review Booking <ArrowRight className="ml-2 h-4 w-4" /></Button>
              </CardFooter>
            </Card>
          </motion.div>
        )}

        {step === 'confirm' && (
          <motion.div
            key="confirm"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-6 w-6 text-primary" /> Review & Confirm
                </CardTitle>
                <CardDescription>Please check your details before finalizing the booking.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Service Details</h4>
                      <p className="font-bold text-lg">{selectedService} Cleaning</p>
                      <p className="text-slate-600">{selectedDate ? format(selectedDate, 'EEEE, MMMM do, yyyy') : ''}</p>
                      <p className="text-slate-600 flex items-center gap-1"><Clock className="h-4 w-4" /> {selectedTime}</p>
                      {isUrgent && <Badge className="mt-2 bg-amber-500">Urgent Booking</Badge>}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Location</h4>
                      <p className="text-slate-700">{details.address}</p>
                    </div>
                  </div>
                  
                  <div className="bg-white p-6 rounded-xl border shadow-sm">
                    <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Price Summary</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>{selectedService} Base Price</span>
                        <span>${currentService.basePrice}</span>
                      </div>
                      {isUrgent && (
                        <div className="flex justify-between text-amber-600">
                          <span>Urgency Fee</span>
                          <span>+${URGENCY_FEE}</span>
                        </div>
                      )}
                      <div className="border-t pt-2 mt-4 flex justify-between font-bold text-xl">
                        <span>Total</span>
                        <span>${totalPrice}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={handleBack} disabled={isSubmitting}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
                <Button size="lg" className="px-12" onClick={handleSubmit} disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Confirm Booking'}
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
