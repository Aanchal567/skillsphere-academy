import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

/**
 * Handles the whole "Enroll Now" flow:
 *   login check -> server creates order -> Razorpay Checkout -> server verifies signature -> enrolled.
 * The student is never enrolled from the browser; only the backend can do that after verification.
 */
export default function useEnroll() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [busyId, setBusyId] = useState(null);

  const enroll = async (course, { onEnrolled } = {}) => {
    if (!user) {
      toast.info('Please log in to enroll in a course.');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    if (user.role === 'admin') {
      toast.info('Admins cannot enroll. Use a student account to test purchases.');
      return;
    }

    setBusyId(course._id);
    try {
      const res = await api.createOrder(course._id);

      // free course: backend already enrolled the student
      if (res.free) {
        toast.success('You are enrolled! Happy learning.');
        onEnrolled?.();
        navigate(`/dashboard/learn/${course._id}`, { state: { justEnrolled: true, courseTitle: course.title } });
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error('Could not load the payment window. Check your internet connection.');

      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: res.keyId, // PUBLIC key id only
          order_id: res.order.id,
          amount: res.order.amount,
          currency: res.order.currency,
          name: 'SkillSphere Academy',
          description: res.course.title,
          prefill: { name: res.user.name, email: res.user.email, contact: res.user.phone },
          theme: { color: '#6d33e6' },
          modal: { ondismiss: () => reject(new Error('Payment cancelled')) },
          handler: async (response) => {
            try {
              await api.verifyPayment(response); // backend checks the signature
              resolve();
            } catch (e) {
              reject(e);
            }
          },
        });
        rzp.on('payment.failed', (r) => reject(new Error(r.error?.description || 'Payment failed')));
        rzp.open();
      });

      toast.success('Payment verified. You are enrolled!');
      onEnrolled?.();
      navigate(`/dashboard/learn/${course._id}`, { state: { justEnrolled: true, courseTitle: course.title } });
    } catch (e) {
      if (e.message !== 'Payment cancelled') toast.error(e.message || 'Something went wrong');
      else toast.info('Payment cancelled. You have not been charged.');
      if (e.status === 409) onEnrolled?.(); // already enrolled -> refresh state
    } finally {
      setBusyId(null);
    }
  };

  return { enroll, busyId };
}
